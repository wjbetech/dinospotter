import { expect, test } from "@playwright/test";

test("featured map taxa stay separate from the lazy broader record list", async ({ page }) => {
  const records = Array.from({ length: 65 }, (_, index) => {
    const tid = `txn:${index + 1}`;
    return {
      tid,
      tna: `Test taxon ${index + 1}`,
      eag: 100,
      lag: 90,
      sfm: "Test formation",
      oei: index < 40 ? "Cretaceous" : "Jurassic",
      taxonClass: index % 2 === 0 ? "Mammalia" : "Dinosauria",
      occurrenceCount: index === 64 ? 7 : 1,
      sites: [
        {
          oid: `occ:${index + 1}`,
          tid,
          tna: `Test taxon ${index + 1}`,
          oei: "Cretaceous",
          eag: 100,
          lag: 90,
          lng: 128 + index / 100,
          lat: 35,
          sfm: "Test formation",
        },
      ],
    };
  });
  await page.route("**/api/occs?*", (route) =>
    route.fulfill({
      json: {
        cc: "KR",
        era: "Mesozoic",
        cards: records.slice(0, 12),
        records,
        recordsTotal: records.length,
        recordsCapped: false,
      },
    }),
  );
  await page.route("**/api/taxon?*", (route) =>
    route.fulfill({ json: { rank: "species", authority: "Test" } }),
  );

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/?cc=KR&era=Mesozoic");
  await expect(page.locator(".callout")).toHaveCount(8);
  await expect(page.locator(".card")).toHaveCount(48);
  await expect(page.locator(".results-summary")).toContainText(
    "65 fossil groups in this PBDB sample",
  );
  await expect(page.locator(".results-summary")).toContainText("12 featured on map");
  await expect(page.getByText(/Map picks use PBDB occurrence records/)).toBeVisible();

  const guide = page.locator(".field-guide");
  await guide.scrollIntoViewIfNeeded();
  await expect(
    guide.getByRole("heading", { name: "A short guide to the fossil record" }),
  ).toBeVisible();
  await expect(guide.locator(".guide-era")).toHaveCount(3);
  await expect(guide.getByRole("heading", { name: "Fossil groups" })).toBeVisible();
  await expect(guide.getByRole("heading", { name: "What a record count means" })).toBeVisible();
  await expect(guide.getByRole("heading", { name: "Reading the map" })).toBeVisible();
  await expect(guide.getByRole("link", { name: "Paleobiology Database" })).toHaveAttribute(
    "href",
    "https://paleobiodb.org/",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(guide.locator(".guide-era")).toHaveCount(3);
  expect(await guide.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(
    true,
  );

  await page.locator(".sentinel").scrollIntoViewIfNeeded();
  const broaderRecord = page.locator('.card[data-tid="txn:65"]');
  await expect(broaderRecord).toBeVisible();
  await broaderRecord.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator(".specimen-facts")).toContainText("Occurrence records");
  await expect(page.locator(".specimen-facts")).toContainText("7");
});
