import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("browse prehistoric life, inspect mapped finds, and return with filters preserved", async ({
  page,
}) => {
  await page.route("**/api/life-occurrences?**", async (route) => {
    const url = new URL(route.request().url());
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        tid: url.searchParams.get("tid"),
        taxonName: "Tyrannosaurus rex",
        capped: false,
        recordsReturned: 2,
        updatedAt: new Date().toISOString(),
        records: [
          {
            id: "occ:1",
            lat: 45.5,
            lng: -110.25,
            countryCode: "US",
            region: "Montana",
            locality: "Hell Creek locality",
            formation: "Hell Creek",
            interval: "Late Maastrichtian",
            ageOlderMa: 72.2,
            ageYoungerMa: 66,
            sourceUrl: "https://paleobiodb.org/",
          },
          {
            id: "occ:2",
            lat: 46.1,
            lng: -104.2,
            countryCode: "US",
            region: "North Dakota",
            formation: "Hell Creek",
            interval: "Late Maastrichtian",
            ageOlderMa: 72.2,
            ageYoungerMa: 66,
          },
        ],
      }),
    });
  });

  await page.goto("/prehistoric-life");
  await expect(
    page.getByRole("heading", { name: "Meet the lives behind the fossils" }),
  ).toBeVisible();
  await expect(page.locator(".life-animal")).toHaveCount(31);
  await page.getByRole("button", { name: "Mesozoic", exact: true }).click();
  await expect(page.locator(".life-animal")).toHaveCount(11);
  await page.getByRole("searchbox", { name: "Search animals" }).fill("Tyrannosaurus rex");
  await expect(page.locator(".life-animal")).toHaveCount(1);
  await page.locator('.life-animal[data-species="tyrannosaurus-rex"]').click();

  await expect(page).toHaveURL(/species=tyrannosaurus-rex/);
  await expect(page.locator(".life-detail")).toContainText("T. rex");
  await expect(
    page.getByRole("link", { name: "Open Tyrannosaurus rex PBDB taxon data (text)" }),
  ).toHaveAttribute("href", /taxa\/single\.txt\?id=txn:54833/);
  await expect(page.locator(".life-detail")).toContainText("2 mapped finds");
  await expect(page.locator(".life-map canvas")).toBeVisible();
  await expect(page.locator(".life-site-row")).toHaveCount(2);

  await page.goBack();
  await expect(page).toHaveURL(/era=Mesozoic/);
  await expect(page).toHaveURL(/q=Tyrannosaurus\+rex/);
  await expect(page.locator(".life-animal")).toHaveCount(1);
  await expect(page.locator(".life-detail")).toBeHidden();
  await expect(page.locator(".life-animal")).toBeFocused();
});

test("selected locality synchronizes with the URL and restores on browser navigation", async ({
  page,
}) => {
  await page.route("**/api/life-occurrences?**", (route) =>
    route.fulfill({
      json: {
        records: [
          { id: "occ:first", lat: 45.5, lng: -110.25, locality: "Hell Creek" },
          { id: "occ:second", lat: 46.1, lng: -104.2, locality: "Lance Creek" },
        ],
        recordsReturned: 2,
        capped: false,
      },
    }),
  );
  await page.goto("/prehistoric-life?era=Mesozoic&q=rex");
  await page.locator('.life-animal[data-species="tyrannosaurus-rex"]').click();
  await page.getByRole("button", { name: /Lance Creek/ }).click();
  await expect(page).toHaveURL(/species=tyrannosaurus-rex.*occ=occ%3Asecond/);
  await expect(page.locator('.life-site-row[data-site-id="occ:second"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.goBack();
  await expect(page).toHaveURL(/era=Mesozoic.*q=rex/);
  await page.goForward();
  await expect(page).toHaveURL(/occ=occ%3Asecond/);
  await expect(page.locator('.life-site-row[data-site-id="occ:second"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".life-selected-site")).toContainText("Lance Creek");
});

test("search empty state offers a clear recovery action", async ({ page }) => {
  await page.goto("/prehistoric-life");
  await page.getByRole("searchbox", { name: "Search animals" }).fill("not an animal");
  await expect(page.locator(".life-list-empty")).toContainText("No animals match");
  await page.locator(".life-list-empty").getByRole("button", { name: "Clear search" }).click();
  await expect(page.locator(".life-animal")).toHaveCount(31);
});

test("occurrence failures can retry and recover to the no-mapped-finds state", async ({ page }) => {
  let requests = 0;
  await page.route("**/api/life-occurrences?**", async (route) => {
    requests += 1;
    if (requests === 1) {
      await route.fulfill({ status: 503, body: "temporarily unavailable" });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ records: [], recordsReturned: 0, capped: false }),
    });
  });

  await page.goto("/prehistoric-life");
  await page.locator('.life-animal[data-species="tyrannosaurus-rex"]').click();
  await expect(page.locator(".life-map-error")).toContainText("could not be loaded");
  await page.locator(".life-retry-button").click();
  await expect(page.locator(".life-map-empty")).toContainText("No mapped fossil finds");
  expect(requests).toBe(2);
});

test("keeps locality selection available when map outlines fail", async ({ page }) => {
  await page.route("**/geo/countries.geojson", (route) => route.fulfill({ status: 503 }));
  await page.route("**/api/life-occurrences?**", (route) =>
    route.fulfill({
      json: {
        records: [
          {
            id: "occ:1",
            lat: 45,
            lng: -110,
            locality: "First locality",
            sourceUrl: "https://paleobiodb.org/data1.2/colls/single.txt?id=col:11917&show=full",
          },
          { id: "occ:2", lat: 46, lng: -104, locality: "Second locality" },
        ],
        recordsReturned: 2,
        capped: false,
      },
    }),
  );
  await page.goto("/prehistoric-life");
  await page.locator('.life-animal[data-species="tyrannosaurus-rex"]').click();
  await expect(page.locator(".life-map-error")).toContainText("Map unavailable");
  await page.getByRole("button", { name: /First locality/ }).click();
  await expect(page.locator(".life-selected-site")).toContainText("First locality");
  const source = page.locator(".life-selected-site a");
  await expect(source).toHaveAttribute("href", /colls\/single\.txt\?id=col:11917/);
  await page.getByRole("button", { name: /Second locality/ }).click();
  await expect(page.locator(".life-selected-site")).toContainText("Second locality");
  await expect(source).toHaveCount(0);
});

test("keeps localities selectable after the species map loses its WebGL context", async ({
  page,
}) => {
  await page.route("**/api/life-occurrences?**", (route) =>
    route.fulfill({
      json: {
        records: [{ id: "occ:1", lat: 45, lng: -110, locality: "Hell Creek" }],
        recordsReturned: 1,
        capped: false,
      },
    }),
  );
  await page.goto("/prehistoric-life");
  await page.locator('.life-animal[data-species="tyrannosaurus-rex"]').click();
  await expect(page.locator(".life-map")).toHaveAttribute("data-ready", "true");
  await page.getByRole("button", { name: /Hell Creek/ }).click();
  await expect(page.getByRole("button", { name: /Hell Creek/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.locator(".life-map canvas").evaluate((canvas) => {
    canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
  });
  await expect(page.locator(".life-map-error")).toContainText("Map unavailable");
  await expect(page.getByRole("button", { name: /Hell Creek/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.locator(".life-map-error").getByRole("button", { name: "Try again" }).click();
  await expect(page.locator(".life-map")).toHaveAttribute("data-ready", "true");
  await expect(page.getByRole("button", { name: /Hell Creek/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".life-selected-site")).toContainText("Hell Creek");
});

test("every returned locality remains selectable when the map is unavailable", async ({ page }) => {
  await page.route("**/geo/countries.geojson", (route) => route.fulfill({ status: 503 }));
  await page.route("**/api/life-occurrences?**", (route) =>
    route.fulfill({
      json: {
        records: Array.from({ length: 12 }, (_, index) => ({
          id: `occ:${index}`,
          lat: 40 + index,
          lng: -100,
          locality: `Locality ${index + 1}`,
        })),
        recordsReturned: 12,
        capped: false,
      },
    }),
  );
  await page.goto("/prehistoric-life?species=tyrannosaurus-rex");
  await expect(page.locator(".life-map-error")).toContainText("Map unavailable");
  await expect(page.locator(".life-site-row")).toHaveCount(12);
  await page.getByRole("button", { name: "Locality 12 Recorded fossil occurrence" }).click();
  await expect(page.locator(".life-selected-site")).toContainText("Locality 12");
  await expect(page.locator('.life-site-row[data-site-id="occ:11"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("selected species map remains usable on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/life-occurrences?**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        records: [
          { id: "occ:mobile", lat: 45.5, lng: -110.25, region: "Montana", locality: "Hell Creek" },
        ],
        recordsReturned: 1,
        capped: false,
      }),
    });
  });

  await page.goto("/prehistoric-life");
  await page.locator('.life-animal[data-species="tyrannosaurus-rex"]').click();
  await expect(page.locator(".life-map canvas")).toBeVisible();
  await expect(page.locator(".life-site-row")).toHaveCount(1);
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth,
    map: Math.round(document.querySelector(".life-map")!.getBoundingClientRect().width),
  }));
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport);
  expect(dimensions.map).toBeLessThanOrEqual(dimensions.viewport);

  await page.setViewportSize({ width: 820, height: 1024 });
  await expect(page.locator(".life-map canvas")).toBeVisible();
  const tabletWidth = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth,
  }));
  expect(tabletWidth.page).toBeLessThanOrEqual(tabletWidth.viewport);
});

test("a focused collection entry opens with the keyboard", async ({ page }) => {
  await page.route("**/api/life-occurrences?**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ records: [], recordsReturned: 0, capped: false }),
    });
  });
  await page.goto("/prehistoric-life");
  const entry = page.locator('.life-animal[data-species="triceratops"]');
  await entry.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/species=triceratops/);
  await expect(page.locator(".life-map-empty")).toBeVisible();
});

test("mobile discovery recovery states remain accessible and keyboard operable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let requests = 0;
  await page.route("**/api/life-occurrences?**", (route) => {
    requests += 1;
    if (requests === 1) return route.fulfill({ status: 503, body: "temporarily unavailable" });
    return route.fulfill({
      json: {
        records: [{ id: "occ:mobile", lat: 45, lng: -110, locality: "Hell Creek" }],
        recordsReturned: 1,
        capped: false,
      },
    });
  });
  await page.route("**/geo/countries.geojson", (route) => route.fulfill({ status: 503 }));
  await page.goto("/prehistoric-life");
  const collectionViolations = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(collectionViolations.violations).toEqual([]);

  await page.locator('.life-animal[data-species="tyrannosaurus-rex"]').focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".life-map-error")).toContainText("could not be loaded");
  const errorViolations = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(errorViolations.violations).toEqual([]);

  await page.locator(".life-retry-button").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".life-map-error")).toContainText("Map unavailable");
  const locality = page.getByRole("button", { name: /Hell Creek/ });
  await locality.focus();
  await page.keyboard.press("Enter");
  await expect(locality).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/occ=occ%3Amobile/);
  await expect(page.locator(".life-selected-site")).toContainText("Hell Creek");
  const fallbackViolations = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(fallbackViolations.violations).toEqual([]);
});

test("Cambrian field trip links map stops and resumes saved progress", async ({ page }) => {
  const occurrenceByTaxon: Record<
    string,
    { id: string; locality: string; lat: number; lng: number }
  > = {
    "txn:358348": {
      id: "occ:801004",
      locality: "Walcott Quarry",
      lat: 51.438499,
      lng: -116.472198,
    },
    "txn:490825": {
      id: "occ:1199798",
      locality: "Fossil Ridge",
      lat: 51.433334,
      lng: -116.466667,
    },
    "txn:490826": {
      id: "occ:800178",
      locality: "Walcott Quarry",
      lat: 51.438499,
      lng: -116.472198,
    },
    "txn:311125": {
      id: "occ:539167",
      locality: "Wheeler Shale",
      lat: 39.2,
      lng: -113.3,
    },
  };
  await page.route("**/api/life-occurrences?**", (route) => {
    const tid = new URL(route.request().url()).searchParams.get("tid") ?? "";
    const occurrence = occurrenceByTaxon[tid];
    return route.fulfill({
      json: {
        records: occurrence ? [occurrence] : [],
        recordsReturned: occurrence ? 1 : 0,
        capped: false,
      },
    });
  });
  await page.goto("/prehistoric-life");
  await expect(page.getByRole("heading", { name: "Follow a fossil story" })).toBeVisible();
  await expect(page.locator(".life-expedition-card h3").first()).toHaveText(
    "A field trip through Cambrian seas",
  );

  const initialAxe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(initialAxe.violations).toEqual([]);

  await page.getByRole("button", { name: "Start field trip" }).first().click();
  await expect(page).toHaveURL(/trip=cambrian-seas.*stop=0/);
  await expect(page.locator(".life-expedition-stop")).toContainText("Hallucigenia");
  const journeyAxe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(journeyAxe.violations).toEqual([]);
  await page.getByRole("button", { name: "See mapped fossil finds" }).click();
  await expect(page).toHaveURL(/species=hallucigenia.*occ=occ%3A801004.*trip=cambrian-seas/);
  await expect(page.locator(".life-map canvas")).toBeVisible();
  await page.locator(".life-detail__expedition-next").click();
  await expect(page).toHaveURL(/species=anomalocaris.*occ=occ%3A1199798/);
  await expect(page.locator(".life-detail h2")).toHaveText("Anomalocaris");
  await page.getByRole("button", { name: "Back to field trip" }).click();
  await expect(page).toHaveURL(/trip=cambrian-seas.*stop=1/);
  await expect(page.locator(".life-expedition-stop")).toContainText("Anomalocaris");
  await page.getByRole("button", { name: "Stop 3 · Opabinia" }).click();
  await expect(page).toHaveURL(/trip=cambrian-seas.*stop=2/);
  await page.reload();
  await expect(page.locator(".life-expedition-stop")).toContainText("Opabinia");

  await page.getByRole("button", { name: "Back to animals" }).click();
  await expect(page.locator(".life-animal")).toHaveCount(10);
  await expect(page.getByRole("button", { name: "Resume field trip" })).toBeVisible();
  await expect(page.locator(".life-expedition-card__progress")).toContainText("stop 3 of 4");
  await page.getByRole("button", { name: "Resume field trip" }).click();
  await expect(page.locator(".life-expedition-stop")).toContainText("Opabinia");
  await page.getByRole("button", { name: "Next stop" }).click();
  await expect(page.locator(".life-expedition-stop")).toContainText("Elrathia trilobite");
  await page.getByRole("button", { name: "Finish field trip" }).click();
  await expect(page.getByRole("status")).toContainText("Field trip complete");
  await expect(page.getByRole("button", { name: "Take this trip again" })).toBeVisible();
});

test("Mesozoic field trip covers six sourced dinosaurs and reaches their fossil maps", async ({
  page,
}) => {
  const occurrenceByTaxon: Record<
    string,
    { id: string; locality: string; lat: number; lng: number }
  > = {
    "txn:52962": {
      id: "occ:149592",
      locality: "Como Bluff",
      lat: 41.893101,
      lng: -106.041,
    },
    "txn:56491": {
      id: "occ:219973",
      locality: "Medicine Bow River",
      lat: 42.017776,
      lng: -106.048615,
    },
    "txn:65917": {
      id: "occ:150350",
      locality: "Sheep Creek",
      lat: 42.152302,
      lng: -105.916199,
    },
    "txn:54554": {
      id: "occ:220090",
      locality: "Toogreeg Shire",
      lat: 44.25,
      lng: 103.333336,
    },
    "txn:63766": {
      id: "occ:457968",
      locality: "Little Missouri National Grassland",
      lat: 46.305,
      lng: -103.981499,
    },
    "txn:54833": {
      id: "occ:457806",
      locality: "Hell Creek",
      lat: 45.948799,
      lng: -103.9617,
    },
  };
  await page.route("**/api/life-occurrences?**", (route) => {
    const tid = new URL(route.request().url()).searchParams.get("tid") ?? "";
    const occurrence = occurrenceByTaxon[tid];
    return route.fulfill({
      json: {
        records: occurrence ? [occurrence] : [],
        recordsReturned: occurrence ? 1 : 0,
        capped: false,
      },
    });
  });
  await page.goto("/prehistoric-life?era=Mesozoic");
  const tripCard = page.locator(
    '.life-expedition-card:has-text("Six stops in the age of dinosaurs")',
  );
  await expect(tripCard).toBeVisible();
  await tripCard.getByRole("button", { name: "Start field trip" }).click();
  await expect(page.locator(".life-expedition-stop")).toContainText("Allosaurus");
  await page.getByRole("button", { name: "See mapped fossil finds" }).click();
  await expect(page).toHaveURL(/species=allosaurus.*occ=occ%3A149592.*trip=mesozoic-worlds/);
  await expect(page.locator(".life-map canvas")).toBeVisible();
  await page.getByRole("button", { name: "Back to field trip" }).click();

  const expectedStops = [
    ["Stegosaurus", "stop=1"],
    ["Diplodocus", "stop=2"],
    ["Velociraptor", "stop=3"],
    ["Triceratops", "stop=4"],
    ["T. rex", "stop=5"],
  ];
  for (const [name, stop] of expectedStops) {
    await page.getByRole("button", { name: "Next stop" }).click();
    await expect(page.locator(".life-expedition-stop")).toContainText(name);
    await expect(page).toHaveURL(new RegExp("trip=mesozoic-worlds.*" + stop));
  }
  await page.getByRole("button", { name: "See mapped fossil finds" }).click();
  await expect(page).toHaveURL(/species=tyrannosaurus-rex.*occ=occ%3A457806.*trip=mesozoic-worlds/);
  await page.getByRole("button", { name: "Back to field trip" }).click();
  await page.getByRole("button", { name: "Finish field trip" }).click();
  await expect(page.getByRole("status")).toContainText("Field trip complete");
  await expect(page.getByRole("button", { name: "Take this trip again" })).toBeVisible();
});

test("Cenozoic field trip covers six sourced mammals and reaches their fossil maps", async ({
  page,
}) => {
  const occurrenceByTaxon: Record<
    string,
    { id: string; locality: string; lat: number; lng: number }
  > = {
    "txn:46027": {
      id: "occ:199325",
      locality: "Limestone River",
      lat: 56.5,
      lng: -94.2,
    },
    "txn:46515": {
      id: "occ:197049",
      locality: "Cumberland Bone Cave",
      lat: 39.691666,
      lng: -78.787498,
    },
    "txn:83805": {
      id: "occ:598077",
      locality: "Sauce Grande River",
      lat: -38.5,
      lng: -61.766666,
    },
    "txn:83804": {
      id: "occ:662142",
      locality: "Garrincho",
      lat: -8.930833,
      lng: -42.614445,
    },
    "txn:54846": {
      id: "occ:379917",
      locality: "Houshuigou",
      lat: 40.66,
      lng: 110,
    },
    "txn:166623": {
      id: "occ:866451",
      locality: "Henschke’s Quarry Cave",
      lat: -36.965279,
      lng: 140.766663,
    },
  };
  await page.route("**/api/life-occurrences?**", (route) => {
    const tid = new URL(route.request().url()).searchParams.get("tid") ?? "";
    const occurrence = occurrenceByTaxon[tid];
    return route.fulfill({
      json: {
        records: occurrence ? [occurrence] : [],
        recordsReturned: occurrence ? 1 : 0,
        capped: false,
      },
    });
  });
  await page.goto("/prehistoric-life?era=Cenozoic");
  const tripCard = page.locator('.life-expedition-card:has-text("Meet the giants of the Ice Age")');
  await expect(tripCard).toBeVisible();
  await tripCard.getByRole("button", { name: "Start field trip" }).click();
  await expect(page.locator(".life-expedition-stop")).toContainText("Woolly mammoth");
  await page.getByRole("button", { name: "See mapped fossil finds" }).click();
  await expect(page).toHaveURL(/species=woolly-mammoth.*occ=occ%3A199325.*trip=cenozoic-ice-age/);
  await expect(page.locator(".life-map canvas")).toBeVisible();
  await page.getByRole("button", { name: "Back to field trip" }).click();

  const expectedStops = [
    ["Saber-toothed cat", "stop=1"],
    ["Giant ground sloth", "stop=2"],
    ["Glyptodon", "stop=3"],
    ["Woolly rhinoceros", "stop=4"],
    ["Marsupial lion", "stop=5"],
  ];
  for (const [name, stop] of expectedStops) {
    await page.getByRole("button", { name: "Next stop" }).click();
    await expect(page.locator(".life-expedition-stop")).toContainText(name);
    await expect(page).toHaveURL(new RegExp("trip=cenozoic-ice-age.*" + stop));
  }
  await page.getByRole("button", { name: "See mapped fossil finds" }).click();
  await expect(page).toHaveURL(/species=thylacoleo.*occ=occ%3A866451.*trip=cenozoic-ice-age/);
  await page.getByRole("button", { name: "Back to field trip" }).click();
  await page.getByRole("button", { name: "Finish field trip" }).click();
  await expect(page.getByRole("status")).toContainText("Field trip complete");
  await expect(page.getByRole("button", { name: "Take this trip again" })).toBeVisible();
});

test("field trip explains when browser storage cannot save progress", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage disabled", "QuotaExceededError");
    };
  });
  await page.goto("/prehistoric-life");
  await page.getByRole("button", { name: "Start field trip" }).first().click();
  await expect(page.locator(".life-expedition-route__storage")).toContainText(
    "Progress saving is unavailable",
  );
});

test("field trip remains readable and usable on a phone viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/prehistoric-life");
  await page.getByRole("button", { name: "Start field trip" }).first().click();
  await expect(page.locator(".life-expedition-stop")).toBeVisible();
  await expect(page.getByRole("button", { name: "See mapped fossil finds" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Next stop" })).toBeVisible();
  await expect(page.locator(".life-expedition-route")).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1);
  const mobileAxe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(mobileAxe.violations).toEqual([]);

  await page.getByRole("button", { name: "Back to animals" }).click();
  const mesoTrip = page.locator(
    '.life-expedition-card:has-text("Six stops in the age of dinosaurs")',
  );
  await mesoTrip.getByRole("button", { name: "Start field trip" }).click();
  await expect(page.locator(".life-expedition-route__list li")).toHaveCount(6);
  const mesoDimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(mesoDimensions.content).toBeLessThanOrEqual(mesoDimensions.viewport + 1);
  const mesoAxe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(mesoAxe.violations).toEqual([]);

  await page.getByRole("button", { name: "Back to animals" }).click();
  const cenoTrip = page.locator('.life-expedition-card:has-text("Meet the giants of the Ice Age")');
  await cenoTrip.getByRole("button", { name: "Start field trip" }).click();
  await expect(page.locator(".life-expedition-route__list li")).toHaveCount(6);
  const cenoDimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(cenoDimensions.content).toBeLessThanOrEqual(cenoDimensions.viewport + 1);
  const cenoAxe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(cenoAxe.violations).toEqual([]);
});

test("Surprise me respects filtered results and returns to the matching card", async ({ page }) => {
  await page.route("**/api/life-occurrences?**", (route) =>
    route.fulfill({ json: { records: [], recordsReturned: 0, capped: false } }),
  );
  await page.goto("/prehistoric-life?era=Cenozoic&q=mammoth");
  await page.getByRole("button", { name: "Surprise me" }).click();
  await expect(page.locator(".life-detail h2")).toHaveText("Woolly mammoth");
  await page.getByRole("button", { name: "Back to collection" }).click();
  await expect(page.locator(".life-animal")).toBeFocused();
  await expect(page.getByRole("searchbox")).toHaveValue("mammoth");
  await expect(page.getByRole("button", { name: "Cenozoic", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
