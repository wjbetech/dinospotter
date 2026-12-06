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

  const ammoniteCallout = page.getByRole("button", { name: "Phyllopachyceras infundibulum" });
  await expect(ammoniteCallout.locator(".callout-name")).toHaveText(
    "Phyllopachyceras infundibulum",
  );
  await expect(ammoniteCallout.locator(".callout-scientific-name")).toHaveCount(0);

  await rexCallout.click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "T. rex" })).toBeVisible();
  await expect(page.locator(".taxon-scientific-name")).toHaveText("Tyrannosaurus rex");
});
