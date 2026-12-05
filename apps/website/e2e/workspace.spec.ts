import { expect, test } from "@playwright/test";

test("search, linked selection and persistent saved collection", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/occs?*", (route) =>
    route.fulfill({
      json: {
        cc: "KR",
        era: "Mesozoic",
        cards: [
          {
            tid: "txn:1",
            tna: "Theropoda",
            eag: 100,
            lag: 90,
            sfm: "Gyeongsang",
            oei: "Cretaceous",
            taxonClass: "Dinosauria",
            sites: [{ lng: 128, lat: 35.5 }],
          },
          {
            tid: "txn:2",
            tna: "Ammonoidea",
            eag: 100,
            lag: 90,
            sfm: "Other formation",
            oei: "Cretaceous",
            phylum: "Mollusca",
            sites: [{ lng: 128.1, lat: 35.6 }],
          },
        ],
      },
    }),
  );
  await page.route("**/api/taxon?*", (route) =>
    route.fulfill({ json: { rank: "group", authority: "" } }),
  );
  await page.goto("/?cc=KR&era=Mesozoic");
  await expect(page.locator(".callout")).toHaveCount(2);
  const category = page.getByLabel("Fossil category");
  await expect(category).toHaveAttribute("aria-describedby", "category-help");
  await expect(page.locator("#category-help")).toContainText("PBDB classification where available");
  const search = page.getByRole("searchbox", { name: "Find ancient life" });
  await search.fill("ammon");
  await expect(page.locator(".card")).toHaveCount(1);
  await expect(page).toHaveURL(/q=ammon/);
  await search.fill("");
  await page.getByLabel("Geological formation").selectOption({ label: "Gyeongsang (1)" });
  await expect(page.locator(".card")).toHaveCount(1);
  await page.getByLabel("Geological interval").selectOption({ label: "Cretaceous (2)" });
  await expect(page.locator(".card")).toHaveCount(1);
  await page.reload();
  await expect(page.getByLabel("Geological formation")).toHaveValue("Gyeongsang");
  await expect(page.getByLabel("Geological interval")).toHaveValue("Cretaceous");
  await expect(page.locator(".card")).toHaveCount(1);
  await page.locator(".card").hover();
  await expect(page.locator('.callout[data-tid="txn:1"]')).toHaveClass(/is-selected/);
  await expect(page.locator('.card[data-tid="txn:1"]')).toHaveAttribute("aria-current", "true");
  await search.fill("no match");
  await expect(
    page.getByText("No fossil groups in this sample match.", { exact: false }),
  ).toBeVisible();
  await expect(page.locator(".state-panel--no-results")).toContainText("Clear filters");
  await expect(page.locator(".is-selected")).toHaveCount(0);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator(".card")).toHaveCount(2);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await page.getByLabel("Fossil category").selectOption("dinosaur");
  await expect(page.locator(".card")).toHaveCount(1);
  await expect(page).toHaveURL(/category=dinosaur/);
  await page.locator('.card[data-tid="txn:1"]').hover();
  await expect(page.locator('.callout[data-tid="txn:1"]')).toHaveAttribute("aria-current", "true");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.locator(".card")).toHaveCount(2);
  await expect(page.locator('.card[data-tid="txn:1"]')).toHaveAttribute("aria-current", "true");
  await page.locator('.card[data-tid="txn:1"]').click();
  await expect(page.locator('.callout[data-tid="txn:1"]')).toHaveAttribute("aria-current", "true");
  await expect(page.locator('.card[data-tid="txn:1"]')).toHaveAttribute("aria-current", "true");
  await page.getByRole("button", { name: "Save find", exact: true }).click();
  await page.getByRole("dialog").press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).not.toHaveURL(/txn=/);
  await page.reload();
  const saved = page.locator(".saved-list a");
  await expect(saved).toHaveCount(1);
  await expect(page.locator("#saved-finds")).toContainText(
    "Clearing its site data will remove them",
  );
  await page.locator(".saved-list-remove").click();
  await expect(saved).toHaveCount(0);
  await page.locator('.card[data-tid="txn:1"]').click();
  await page.getByRole("button", { name: "Save find" }).click();
  await page.getByRole("dialog").press("Escape");
  await expect(saved).toHaveCount(1);
  await saved.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Remove saved find" }).click();
  await expect(saved).toHaveCount(0);
  await page.getByRole("dialog").press("Escape");
  await expect(page.locator(".state-panel--saved-empty")).toContainText("No finds saved yet");
  await page
    .locator(".state-panel--saved-empty")
    .getByRole("button", { name: "Choose a country" })
    .click();
  await expect(page.getByLabel("Country")).toBeFocused();
  expect(pageErrors).toEqual([]);
});

test("saved finds explain when browser storage is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new DOMException("Storage is blocked", "SecurityError");
      },
    });
  });
  await page.route("**/api/occs?*", (route) =>
    route.fulfill({
      json: {
        cc: "KR",
        era: "Mesozoic",
        cards: [
          {
            tid: "txn:1",
            tna: "Theropoda",
            eag: 100,
            lag: 90,
            sites: [{ lng: 128, lat: 35.5 }],
          },
        ],
      },
    }),
  );
  await page.goto("/?cc=KR&era=Mesozoic");
  await page.locator('.card[data-tid="txn:1"]').click();
  await expect(page.getByRole("button", { name: "Saving unavailable" })).toBeDisabled();
  await expect(page.locator(".specimen-save-status")).toContainText(
    "Browser storage is unavailable",
  );
  await page.getByRole("dialog").press("Escape");
  await page.locator("#saved-finds").scrollIntoViewIfNeeded();
  await expect(page.locator(".state-panel--error")).toContainText("Saved finds unavailable");
});

test("saved finds report browser storage write failures without changing state", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage is full", "QuotaExceededError");
    };
  });
  await page.route("**/api/occs?*", (route) =>
    route.fulfill({
      json: {
        cc: "KR",
        era: "Mesozoic",
        cards: [
          {
            tid: "txn:1",
            tna: "Theropoda",
            eag: 100,
            lag: 90,
            sites: [{ lng: 128, lat: 35.5 }],
          },
        ],
      },
    }),
  );
  await page.goto("/?cc=KR&era=Mesozoic");
  await page.locator('.card[data-tid="txn:1"]').click();
  await page.getByRole("button", { name: "Save find" }).click();
  await expect(page.locator(".specimen-save-status")).toContainText("This find could not be saved");
  await expect(page.locator(".specimen-save-status")).toContainText("storage is unavailable");
  await expect(page.getByRole("button", { name: "Save find" })).toBeEnabled();
});
