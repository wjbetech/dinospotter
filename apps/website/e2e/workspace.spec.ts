import { expect, test } from "@playwright/test";

test("Lithuania era categories follow PBDB taxonomy and filter the matching rows", async ({
  page,
}) => {
  const record = (tid: string, tna: string, taxonomy: Record<string, string> = {}) => ({
    tid,
    tna,
    eag: 100,
    lag: 90,
    sfm: "Test formation",
    oei: "Cretaceous",
    sites: [{ lng: 24, lat: 55 }],
    ...taxonomy,
  });
  const samples = {
    Cenozoic: [
      record("txn:insect", "Sample insect", { phylum: "Arthropoda", taxonClass: "Insecta" }),
      record("txn:arachnid", "Sample arachnid", { phylum: "Arthropoda", taxonClass: "Arachnida" }),
    ],
    Mesozoic: [
      record("txn:shark-a", "Sample shark A", { phylum: "Chordata", taxonClass: "Chondrichthyes" }),
      record("txn:shark-b", "Sample shark B", { phylum: "Chordata", taxonClass: "Chondrichthyes" }),
      record("txn:fern", "Sample fern", { phylum: "Tracheophyta", taxonClass: "Polypodiopsida" }),
      record("txn:crustacean", "Sample crustacean", {
        phylum: "Arthropoda",
        taxonClass: "Malacostraca",
      }),
      record("txn:unclassified", "Sample reptile", { taxonClass: "Reptilia" }),
    ],
    Paleozoic: [
      record("txn:brachiopod", "Sample brachiopod", { phylum: "Brachiopoda" }),
      record("txn:unknown", "Sample unknown", { taxonClass: "NO_CLASS_SPECIFIED" }),
    ],
  };

  await page.route("**/api/occs?*", (route) => {
    const era = new URL(route.request().url()).searchParams.get("era") as keyof typeof samples;
    const cards = samples[era] ?? [];
    return route.fulfill({
      json: { cc: "LT", era, cards, records: cards, recordsTotal: cards.length },
    });
  });
  await page.goto("/?cc=LT&era=Cenozoic");
  const category = page.getByLabel("Fossil group");
  await expect(category.locator('option[value="invertebrate"]')).toHaveText("Invertebrates (2)");
  await expect(category.locator('option[value="plant"]')).toHaveCount(0);

  await page.getByRole("radio", { name: /Mesozoic/ }).click();
  await expect(category.locator('option[value="marine"]')).toHaveText("Marine life (2)");
  await expect(category.locator('option[value="plant"]')).toHaveText("Plants (1)");
  await category.selectOption("marine");
  await expect(page.locator(".card")).toHaveCount(2);
  await expect(page.locator(".callout")).toHaveCount(2);
  await expect(page.locator(".callout")).toContainText(["Sample shark A", "Sample shark B"]);
  await expect(page.locator('.callout[aria-label="Sample fern"]')).toHaveCount(0);
  await expect(page.locator(".results-summary")).toContainText("2 of 5 groups");
  await expect(page).toHaveURL(/category=marine/);

  await category.selectOption("plant");
  await expect(page.locator(".card")).toHaveCount(1);
  await expect(page.locator('.callout[aria-label="Sample fern"]')).toHaveCount(1);
  await expect(page.locator(".results-summary")).toContainText("1 of 5 groups");

  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.locator(".card")).toHaveCount(5);
  await expect(page.locator(".callout")).toHaveCount(5);
  await expect(page).not.toHaveURL(/category=/);

  await page.getByRole("radio", { name: /Paleozoic/ }).click();
  await expect(category.locator('option[value="invertebrate"]')).toHaveText("Invertebrates (1)");
  await expect(category.locator('option[value="other"]')).toHaveText("Other / unclassified (1)");
});

test("dinosaur-rich and plant-rich countries keep map picks aligned with filters", async ({
  page,
}) => {
  const record = (tid: string, tna: string, taxonomy: Record<string, string>) => ({
    tid,
    tna,
    eag: 100,
    lag: 90,
    sfm: "Sample formation",
    oei: "Cretaceous",
    sites: [{ lng: -100 + Number(tid.slice(-1)) / 10, lat: 40 }],
    ...taxonomy,
  });
  const samples = {
    US: [
      record("txn:1", "Tyrannosaurus rex", { taxonClass: "Dinosauria" }),
      record("txn:2", "Triceratops horridus", { taxonClass: "Ornithischia" }),
      record("txn:3", "Allosaurus fragilis", {
        taxonClass: "Saurischia",
        verifiedGroup: "theropod",
      }),
      record("txn:4", "Sample fern", { phylum: "Tracheophyta", taxonClass: "Polypodiopsida" }),
    ],
    BR: [
      record("txn:5", "Sample fern A", { phylum: "Tracheophyta", taxonClass: "Polypodiopsida" }),
      record("txn:6", "Sample fern B", { phylum: "Tracheophyta", taxonClass: "Polypodiopsida" }),
      record("txn:7", "Sample cycad", { phylum: "Spermatophyta", taxonClass: "Cycadopsida" }),
      record("txn:8", "Sample bivalve", { phylum: "Mollusca", taxonClass: "Bivalvia" }),
    ],
  };

  await page.route("**/api/occs?*", (route) => {
    const params = new URL(route.request().url()).searchParams;
    const cc = params.get("cc") as keyof typeof samples;
    const cards = samples[cc] ?? [];
    return route.fulfill({
      json: { cc, era: params.get("era"), cards, records: cards, recordsTotal: cards.length },
    });
  });

  await page.goto("/?cc=US&era=Mesozoic");
  const category = page.getByLabel("Fossil group");
  await expect(category.locator('option[value="dinosaur"]')).toHaveText("Dinosaurs (3)");
  await category.selectOption("dinosaur");
  await expect(page.locator(".card")).toHaveCount(3);
  await expect(page.locator(".callout")).toHaveCount(3);
  await expect(page.locator('.callout[aria-label="Sample fern"]')).toHaveCount(0);

  await page.goto("/?cc=BR&era=Paleozoic");
  await expect(category.locator('option[value="plant"]')).toHaveText("Plants (3)");
  await category.selectOption("plant");
  await expect(page.locator(".card")).toHaveCount(3);
  await expect(page.locator(".callout")).toHaveCount(3);
  await expect(page.locator('.callout[aria-label="Sample bivalve"]')).toHaveCount(0);
});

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
  const category = page.getByLabel("Fossil group");
  await expect(category).toHaveAttribute("aria-describedby", "category-help");
  await expect(page.locator("#category-help")).toContainText("PBDB taxonomy where available");
  const search = page.getByRole("searchbox", { name: "Search records" });
  await search.fill("ammon");
  await expect(page.locator(".card")).toHaveCount(1);
  await expect(page).toHaveURL(/q=ammon/);
  await search.fill("");
  await page.getByText("Formation and interval", { exact: true }).click();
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
  await page.getByLabel("Fossil group").selectOption("dinosaur");
  await expect(page.locator(".card")).toHaveCount(1);
  await expect(page).toHaveURL(/category=dinosaur/);
  await page.locator('.card[data-tid="txn:1"]').hover();
  await expect(page.locator('.callout[data-tid="txn:1"]')).toHaveAttribute("aria-current", "true");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.locator(".card")).toHaveCount(2);
  const rowSave = page.locator('.record-row:has(.card[data-tid="txn:1"]) .record-save');
  await rowSave.click();
  await expect(rowSave).toHaveAttribute("aria-pressed", "true");
  await rowSave.click();
  await expect(rowSave).toHaveAttribute("aria-pressed", "false");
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
