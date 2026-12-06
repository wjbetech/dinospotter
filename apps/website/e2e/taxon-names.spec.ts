import { expect, test } from "@playwright/test";

test("shows a familiar label beside the accepted species name", async ({ page }) => {
  await page.route("**/api/occs?*", (route) =>
    route.fulfill({
      json: {
        cc: "US",
        era: "Mesozoic",
        cards: [
          {
            tid: "txn:54833",
            tna: "Tyrannosaurus rex",
            commonName: "tyrant lizard king",
            eag: 70,
            lag: 66,
            sfm: "Hell Creek",
            sites: [{ lng: -104, lat: 47 }],
          },
          {
            tid: "txn:130478",
            tna: "Phyllopachyceras infundibulum",
            eag: 130,
            lag: 125,
            sfm: "Example Formation",
            sites: [{ lng: -103.8, lat: 47.1 }],
          },
          {
            tid: "txn:1",
            tna: "Allosaurus fragilis",
            commonName: "allosaur",
            eag: 155,
            lag: 145,
            sfm: "Morrison Formation",
            sites: [{ lng: -105, lat: 39 }],
          },
        ],
      },
    }),
  );
  await page.route("**/api/taxon?*", (route) =>
    route.fulfill({ json: { rank: "species", authority: "(Osborn 1905)" } }),
  );

  await page.goto("/?cc=US&era=Mesozoic");
  await expect(page.locator("#globe")).toHaveAttribute("data-country", "US");
  const rexCallout = page.locator('.callout[aria-label="T. rex, Tyrannosaurus rex"]');
  await expect(rexCallout.locator(".callout-name")).toContainText("T. rex");
  await expect(rexCallout.locator(".callout-scientific-name")).toHaveText("Tyrannosaurus rex");
  await expect(page.locator(".card").filter({ hasText: "T. rex" })).toContainText(
    "Tyrannosaurus rex",
  );
  const allosaurusCallout = page.locator('.callout[aria-label="Allosaurus, Allosaurus fragilis"]');
  await expect(allosaurusCallout.locator(".callout-name")).toContainText("Allosaurus");
  await expect(allosaurusCallout.locator(".callout-scientific-name")).toHaveText(
    "Allosaurus fragilis",
  );
  await expect(page.locator(".card").filter({ hasText: "Allosaurus" })).toContainText(
    "Allosaurus fragilis",
  );
  const search = page.getByRole("searchbox", { name: "Find ancient life" });
  await search.fill("tyrant lizard king");
  await expect(page.locator(".card")).toHaveCount(1);
  await expect(page.locator(".card")).toContainText("T. rex");
  await search.fill("Tyrannosaurus rex");
  await expect(page.locator(".card")).toHaveCount(1);
  await expect(page.locator(".card")).toContainText("T. rex");
  await search.fill("");
  await expect(page.locator(".card")).toHaveCount(3);

  const ammoniteCallout = page.getByRole("button", { name: "Phyllopachyceras infundibulum" });
  await expect(ammoniteCallout.locator(".callout-name")).toHaveText(
    "Phyllopachyceras infundibulum",
  );
  await expect(ammoniteCallout.locator(".callout-scientific-name")).toHaveCount(0);

  await rexCallout.click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "T. rex" })).toBeVisible();
  await expect(page.locator(".taxon-scientific-name")).toHaveText("Tyrannosaurus rex");
  await page.getByRole("button", { name: "Close" }).click();
  await page.locator(".card").filter({ hasText: "Allosaurus" }).click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "Allosaurus" })).toBeVisible();
  await expect(page.locator(".taxon-scientific-name")).toHaveText("Allosaurus fragilis");
});
