import { expect, test } from "@playwright/test";

test("save across both pages, filter and reopen an Explore record", async ({ page }) => {
  await page.route("**/api/occs?*", (route) =>
    route.fulfill({
      json: {
        cc: "KR",
        era: "Mesozoic",
        cards: [
          { tid: "txn:1", tna: "Theropoda", eag: 100, lag: 90, sites: [{ lat: 35, lng: 128 }] },
        ],
      },
    }),
  );
  await page.route("**/api/taxon?*", (route) =>
    route.fulfill({ json: { tid: "txn:1", tna: "Theropoda" } }),
  );
  await page.route("**/api/life-occurrences?**", (route) =>
    route.fulfill({ json: { records: [], recordsReturned: 0, capped: false } }),
  );
  await page.goto("/explore?cc=KR&era=Mesozoic");
  const row = page.locator('.record-row:has(.card[data-tid="txn:1"])');
  await row.locator(".record-save").click();
  await expect(row.locator(".record-save")).toHaveAttribute("aria-pressed", "true");
  await page.goto("/prehistoric-life?species=hallucigenia");
  await page.getByRole("button", { name: "Save to notebook" }).click();
  await page.goto("/explore#saved-finds");
  const notebook = page.locator("#saved-finds");
  await expect(notebook).toContainText("2 saved finds");
  await notebook.getByLabel("Find type").selectOption("explore");
  await expect(notebook).not.toContainText("Hallucigenia");
  await notebook.getByRole("link", { name: /Theropod/ }).click();
  await expect(page).toHaveURL(/cc=KR.*era=Mesozoic.*txn=/);
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("button", { name: "Remove saved find" })).toBeVisible();
});

test("animal detail reflects saves and removals made in another tab", async ({ page, context }) => {
  await context.route("**/api/life-occurrences?**", (route) =>
    route.fulfill({ json: { records: [], recordsReturned: 0, capped: false } }),
  );
  await page.goto("/prehistoric-life?species=hallucigenia");
  await expect(page.getByRole("button", { name: "Save to notebook" })).toBeVisible();
  const other = await context.newPage();
  await other.goto("/prehistoric-life?species=hallucigenia");
  await other.getByRole("button", { name: "Save to notebook" }).click();
  await expect(page.getByRole("button", { name: "Remove from notebook" })).toBeVisible();
  await other.getByRole("button", { name: "Remove from notebook" }).click();
  await expect(page.getByRole("button", { name: "Save to notebook" })).toBeVisible();
  await other.close();
});

test("animal save explains an unreadable notebook without overwriting it", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("dinospotter:notebook:life:v1", "invalid"));
  await page.route("**/api/life-occurrences?**", (route) =>
    route.fulfill({ json: { records: [], recordsReturned: 0, capped: false } }),
  );
  await page.goto("/prehistoric-life?species=hallucigenia");
  await expect(page.getByRole("button", { name: "Saving unavailable" })).toBeDisabled();
  await expect(
    page.getByRole("status").filter({ hasText: "Browser storage is unavailable" }),
  ).toBeVisible();
  await page.goto("/explore#saved-finds");
  await expect(page.locator("#saved-finds")).toContainText("Saved finds unavailable");
  expect(await page.evaluate(() => localStorage.getItem("dinospotter:notebook:life:v1"))).toBe(
    "invalid",
  );
});

test("save an animal, reopen it from the notebook and remove it", async ({ page }) => {
  await page.route("**/api/life-occurrences?**", (route) =>
    route.fulfill({ json: { records: [], recordsReturned: 0, capped: false } }),
  );
  await page.goto("/prehistoric-life?species=tyrannosaurus-rex");
  await page.getByRole("button", { name: "Save to notebook" }).click();
  await expect(page.getByRole("button", { name: "Remove from notebook" })).toBeVisible();
  await page.goto("/explore#saved-finds");
  const notebook = page.locator("#saved-finds");
  await expect(notebook).toContainText("Tyrannosaurus");
  await notebook.getByRole("link", { name: /Tyrannosaurus/ }).click();
  await expect(page).toHaveURL(/prehistoric-life\?species=tyrannosaurus-rex/);
  await expect(page.getByRole("button", { name: "Remove from notebook" })).toBeVisible();
  await page.getByRole("button", { name: "Remove from notebook" }).click();
  await page.goto("/explore#saved-finds");
  await expect(page.locator("#saved-finds")).toContainText("No finds saved yet");
});

test("turn notebook pages and retain older saved finds", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "dinospotter:saved:v1",
      JSON.stringify([
        { card: { tid: "txn:1", tna: "Theropoda", sites: [] }, country: "US", era: "Mesozoic" },
      ]),
    );
    localStorage.setItem(
      "dinospotter:notebook:life:v1",
      JSON.stringify([
        "hallucigenia",
        "dunkleosteus",
        "tiktaalik",
        "dimetrodon",
        "tyrannosaurus-rex",
      ]),
    );
  });
  await page.goto("/explore#saved-finds");
  const notebook = page.locator("#saved-finds");
  await expect(notebook).toContainText("Page 1 of 2");
  await expect(notebook).toContainText("Theropod");
  await notebook.getByRole("button", { name: "Next page" }).click();
  await expect(notebook).toContainText("Page 2 of 2");
  await expect(notebook).toContainText("Tyrannosaurus");
  await notebook.getByRole("button", { name: "Previous page" }).click();
  await expect(notebook).toContainText("Theropod");
  await expect(notebook.getByLabel("Page sounds")).not.toBeChecked();
  await notebook.getByLabel("Era", { exact: true }).selectOption("Mesozoic");
  await notebook.getByLabel("Find type").selectOption("prehistoric-life");
  await expect(notebook).toContainText("Tyrannosaurus");
  await expect(notebook).not.toContainText("Theropod");
  await notebook.getByLabel("Era", { exact: true }).selectOption("Cenozoic");
  await expect(notebook).toContainText("No finds match these filters");
  await notebook.getByRole("button", { name: "Clear filters" }).click();
  await expect(notebook.getByLabel("Era", { exact: true })).toBeFocused();
  await notebook.getByRole("button", { name: /Remove Hallucigenia/ }).click();
  const undo = notebook.getByRole("button", { name: "Restore Hallucigenia to notebook" });
  await expect(undo).toBeFocused();
  await undo.click();
  await expect(notebook).toContainText("Hallucigenia restored");
});

test("undo restores the final saved animal", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("dinospotter:notebook:life:v1", JSON.stringify(["hallucigenia"])),
  );
  await page.goto("/explore#saved-finds");
  const notebook = page.locator("#saved-finds");
  await notebook.getByRole("button", { name: /Remove Hallucigenia/ }).click();
  await expect(notebook).toContainText("No finds saved yet");
  await notebook.getByRole("button", { name: "Restore Hallucigenia to notebook" }).click();
  await expect(notebook.getByRole("link", { name: /Hallucigenia/ })).toBeVisible();
});

test("undo does not remove an animal already restored in another tab", async ({
  page,
  context,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("dinospotter:notebook:life:v1", JSON.stringify(["hallucigenia"])),
  );
  await page.goto("/explore#saved-finds");
  const notebook = page.locator("#saved-finds");
  await notebook.getByRole("button", { name: /Remove Hallucigenia/ }).click();
  const other = await context.newPage();
  await other.goto("/prehistoric-life?species=hallucigenia");
  await other.evaluate(() =>
    localStorage.setItem("dinospotter:notebook:life:v1", JSON.stringify(["hallucigenia"])),
  );
  await notebook.getByRole("button", { name: "Restore Hallucigenia to notebook" }).click();
  await expect(notebook.getByRole("link", { name: /Hallucigenia/ })).toHaveCount(1);
  await other.close();
});

test("notebook controls fit a narrow screen and respect reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() =>
    localStorage.setItem(
      "dinospotter:notebook:life:v1",
      JSON.stringify([
        "hallucigenia",
        "dunkleosteus",
        "tiktaalik",
        "dimetrodon",
        "tyrannosaurus-rex",
      ]),
    ),
  );
  await page.goto("/explore#saved-finds");
  const notebook = page.locator("#saved-finds");
  await notebook.getByRole("button", { name: "Next page" }).click();
  await expect(notebook.locator(".saved-list")).toHaveCSS("animation-name", "none");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const previous = await notebook.getByRole("button", { name: "Previous page" }).boundingBox();
  const next = await notebook.getByRole("button", { name: "Next page" }).boundingBox();
  expect(previous?.y).toBe(next?.y);
});
