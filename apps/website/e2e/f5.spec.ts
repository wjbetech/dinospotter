import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("F5 empty era shows copy", async ({ page }) => {
  await page.route("**/api/occs?*", async (r) =>
    r.fulfill({
      json: {
        cc: "MG",
        era: "Paleozoic",
        cards: [],
      },
    }),
  );

  await page.goto("/?cc=MG&era=Paleozoic");
  const emptyState = page.locator(".workspace-results .state-panel--empty");
  await expect(
    emptyState.getByRole("heading", { name: "No fossil records in this era" }),
  ).toBeVisible();
  await expect(page.locator("#find-search")).toBeVisible();
  await expect(
    page.getByText(
      "No fossil records found for Madagascar in the Paleozoic. Choose another era to explore more records.",
    ),
  ).toBeVisible();
  await emptyState.getByRole("button", { name: "Choose another country" }).click();
  await expect(page.getByLabel("Country")).toBeFocused();
  await emptyState.getByRole("button", { name: "Change era" }).click();
  await expect(page.getByRole("radio", { name: "Paleozoic" })).toBeFocused();
  expect(
    (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze())
      .violations,
  ).toEqual([]);
});

test("F5 empty MG Paleozoic shows copy", async ({ page }) => {
  await page.route("**/api/occs?*", async (r) =>
    r.fulfill({
      json: {
        cc: "MG",
        era: "Paleozoic",
        cards: [],
      },
    }),
  );
  await page.goto("/?cc=MG&era=Paleozoic");
  await expect(
    page.getByText(
      "No fossil records found for Madagascar in the Paleozoic. Choose another era to explore more records.",
    ),
  ).toBeVisible();
});
