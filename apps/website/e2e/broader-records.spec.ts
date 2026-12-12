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

  await page.setViewportSize({ width: 1280, height: 1200 });
  await page.goto("/?cc=KR&era=Mesozoic");
  await expect(page.locator(".callout")).toHaveCount(8);
  await expect(page.locator(".card")).toHaveCount(48);
  await expect(page.locator(".results-summary")).toContainText("65 of 65 groups");
  await expect(page.locator(".results-summary")).not.toContainText("on map");
  const results = page.locator(".workspace-results");
  const scrollMetrics = await results.evaluate((element) => ({
    clientHeight: element.clientHeight,
    scrollHeight: element.scrollHeight,
    overflowY: getComputedStyle(element).overflowY,
  }));
  expect(scrollMetrics.overflowY).toBe("auto");
  expect(scrollMetrics.scrollHeight).toBeGreaterThan(scrollMetrics.clientHeight);
  await expect(page.locator("#find-search")).toBeVisible();
  await expect(page.locator('select[aria-label="Country"]')).toBeVisible();

  // Focus may initiate a smooth viewport scroll; finish it before measuring End.
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
  await results.focus();
  const initialViewportY = await page.evaluate(() => window.scrollY);
  await page.keyboard.press("End");
  expect(await page.evaluate(() => window.scrollY)).toBe(initialViewportY);
  const broaderRecord = page.locator('.card[data-tid="txn:65"]');
  await expect(broaderRecord).toHaveCount(1);
  await broaderRecord.scrollIntoViewIfNeeded();
  await expect(broaderRecord).toBeVisible();
  await broaderRecord.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator(".specimen-facts")).toContainText("Occurrence records");
  await expect(page.locator(".specimen-facts")).toContainText("7");
  await page.getByRole("button", { name: "Close" }).click();

  for (const viewport of [
    { width: 768, height: 1024, maxHeight: 480 },
    { width: 390, height: 844, maxHeight: 384 },
  ]) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.locator("#drawer").scrollIntoViewIfNeeded();
    const responsiveMetrics = await results.evaluate((element) => ({
      clientHeight: element.clientHeight,
      scrollHeight: element.scrollHeight,
      maxHeight: Number.parseFloat(getComputedStyle(element).maxHeight),
      overflowY: getComputedStyle(element).overflowY,
    }));
    expect(responsiveMetrics.overflowY).toBe("auto");
    expect(responsiveMetrics.maxHeight).toBeLessThanOrEqual(viewport.maxHeight);
    expect(responsiveMetrics.scrollHeight).toBeGreaterThan(responsiveMetrics.clientHeight);
  }
});

test("Field guide lets visitors switch eras and open one tip at a time", async ({ page }) => {
  await page.goto("/explore?era=Mesozoic#field-guide");
  const guide = page.locator(".field-guide");
  await expect(guide.getByRole("radio")).toHaveCount(3);
  await expect(guide.getByRole("link", { name: "Find Ankylosaurus" })).toBeVisible();
  await guide.getByRole("radio", { name: "Mesozoic" }).press("ArrowRight");
  await expect(guide.getByRole("link", { name: "Find the woolly mammoth" })).toHaveAttribute(
    "href",
    /species=woolly-mammoth/,
  );
  await guide.getByText("What counts as a fossil?").click();
  await expect(guide.getByText(/Bones, shells/)).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await guide.getByRole("radio", { name: "Paleozoic" }).click();
  await expect(guide.getByRole("link", { name: "Find Opabinia" })).toBeVisible();
  await expect(guide.getByRole("link", { name: "Paleobiology Database" })).toBeVisible();
  expect(await guide.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});
