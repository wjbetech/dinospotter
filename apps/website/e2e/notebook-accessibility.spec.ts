import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("keyboard paging, filtering and undo remain usable and named", async ({ page }) => {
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
  const next = notebook.getByRole("button", { name: "Next page" });
  const previous = notebook.getByRole("button", { name: "Previous page" });
  await next.focus();
  await page.keyboard.press("Enter");
  await expect(notebook).toContainText("Page 2 of 2");
  await expect(previous).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(next).toBeFocused();
  const era = notebook.getByLabel("Era", { exact: true });
  await era.selectOption("Cenozoic");
  await expect(notebook).toContainText("No finds match these filters");
  await notebook.getByRole("button", { name: "Clear filters" }).focus();
  await page.keyboard.press("Enter");
  await expect(era).toBeFocused();
  const violations = await new AxeBuilder({ page })
    .include("#saved-finds")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(violations.violations).toEqual([]);
});

test("animal save and source controls have accessible names", async ({ page }) => {
  await page.route("**/api/life-occurrences?**", (route) =>
    route.fulfill({ json: { records: [], recordsReturned: 0, capped: false } }),
  );
  await page.goto("/prehistoric-life?species=tyrannosaurus-rex");
  const save = page.getByRole("button", { name: "Save to notebook" });
  await save.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Remove from notebook" })).toBeFocused();
  await expect(
    page.getByRole("status").filter({ hasText: "Saved to your notebook" }),
  ).toBeVisible();
  const violations = await new AxeBuilder({ page })
    .include(".life-detail__heading")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(violations.violations).toEqual([]);
});

test("Explore remains keyboard usable with map unavailable on a phone viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/geo/countries.geojson", (route) => route.fulfill({ status: 503 }));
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
  await page.goto("/explore?cc=KR&era=Mesozoic");
  await expect(page.getByText("Map unavailable", { exact: true })).toBeVisible();
  const row = page.locator('.record-row:has(.card[data-tid="txn:1"])');
  const save = row.locator(".record-save");
  await save.focus();
  await page.keyboard.press("Enter");
  await expect(save).toHaveAttribute("aria-pressed", "true");
  const card = row.locator(".card");
  await card.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(card).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const violations = await new AxeBuilder({ page })
    .include("#saved-finds")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(violations.violations).toEqual([]);
});
