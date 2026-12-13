import { expect, test } from "@playwright/test";

test("shared filters absent from the current sample remain visible and can be cleared", async ({
  page,
}) => {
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
  await page.goto("/explore?cc=KR&era=Mesozoic&category=plant&formation=Lost+Formation");
  await expect(page.getByText("No matching fossil records")).toBeVisible();
  await expect(page.getByLabel("Fossil group")).toHaveValue("plant");
  await expect(page.getByLabel("Geological formation")).toHaveValue("Lost Formation");
  await expect(page.getByLabel("Fossil group").locator("option:checked")).toContainText(
    "not in this sample",
  );
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page).not.toHaveURL(/category=|formation=/);
  await expect(page.locator('.card[data-tid="txn:1"]')).toBeVisible();
});

test("switching countries preserves the previous search when navigating back", async ({ page }) => {
  await page.route("**/api/occs?*", (route) => {
    const cc = new URL(route.request().url()).searchParams.get("cc");
    return route.fulfill({
      json: {
        cc,
        era: "Mesozoic",
        cards: [
          { tid: "txn:1", tna: "Theropoda", eag: 100, lag: 90, sites: [{ lat: 35, lng: 128 }] },
        ],
      },
    });
  });
  await page.goto("/explore?cc=KR&era=Mesozoic");
  const search = page.getByRole("searchbox", { name: "Search records" });
  await page.locator('.card[data-tid="txn:1"]').waitFor();
  await search.fill("Theropoda");
  await expect(page).toHaveURL(/q=Theropoda/);
  await page.getByLabel("Country").selectOption("US");
  await expect(page).toHaveURL(/cc=US/);
  await expect(search).toHaveValue("");
  await expect(page.locator("#globe")).toHaveAttribute("data-country", "US");
  await page.goBack();
  await expect(page).toHaveURL(/cc=KR.*q=Theropoda/);
  await expect(search).toHaveValue("Theropoda");
  await expect(page.getByLabel("Country")).toHaveValue("KR");
  await expect(page.locator("#globe")).toHaveAttribute("data-country", "KR");
  await page.goForward();
  await expect(page.getByLabel("Country")).toHaveValue("US");
  await expect(search).toHaveValue("");
  await expect(page.locator("#globe")).toHaveAttribute("data-country", "US");
});

test("returning to the globe ignores a late country response", async ({ page }) => {
  let release!: () => void;
  let started!: () => void;
  const waiting = new Promise<void>((resolve) => {
    release = resolve;
  });
  const requested = new Promise<void>((resolve) => {
    started = resolve;
  });
  await page.route("**/api/occs?*", async (route) => {
    started();
    await waiting;
    await route.fulfill({
      json: {
        cc: "KR",
        era: "Mesozoic",
        cards: [
          { tid: "txn:1", tna: "Theropoda", eag: 100, lag: 90, sites: [{ lat: 35, lng: 128 }] },
        ],
      },
    });
  });
  await page.goto("/explore?cc=KR&era=Mesozoic", { waitUntil: "domcontentloaded" });
  await requested;
  const back = page.locator("#back-to-globe");
  await expect(back).toBeVisible();
  await back.click();
  const response = page.waitForResponse((result) => result.url().includes("/api/occs?"));
  release();
  await response;
  await expect(page.getByLabel("Country")).toHaveValue("");
  await expect(page).not.toHaveURL(/cc=/);
  await expect(page.locator('.card[data-tid="txn:1"]')).toHaveCount(0);
});

test("a saved record absent from the current sample has a clear recovery path", async ({
  page,
}) => {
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
  await page.goto("/explore?cc=KR&era=Mesozoic&txn=txn%3A999");
  const notice = page.locator(".missing-saved-record");
  await expect(notice).toContainText("Saved record not in this sample");
  await notice.getByRole("button", { name: "Show available records" }).click();
  await expect(page).not.toHaveURL(/txn=/);
  await expect(page.locator('.card[data-tid="txn:1"]')).toBeVisible();
});

test("back and forward restore country and era without an open specimen overwriting the URL", async ({
  page,
}) => {
  await page.route("**/api/occs?*", (route) => {
    const params = new URL(route.request().url()).searchParams;
    return route.fulfill({
      json: {
        cc: params.get("cc"),
        era: params.get("era"),
        cards: [
          { tid: "txn:1", tna: "Theropoda", eag: 100, lag: 90, sites: [{ lat: 35, lng: 128 }] },
        ],
      },
    });
  });
  await page.route("**/api/taxon?*", (route) =>
    route.fulfill({ json: { tid: "txn:1", tna: "Theropoda" } }),
  );
  await page.goto("/explore?cc=KR&era=Mesozoic");
  await page.getByRole("radio", { name: "Cenozoic" }).click();
  await expect(page.locator('.card[data-tid="txn:1"]')).toBeVisible();
  await page.locator('.card[data-tid="txn:1"]').click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/cc=KR.*era=Mesozoic/);
  await expect(page.getByRole("radio", { name: "Mesozoic" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goForward();
  await expect(page).toHaveURL(/cc=KR.*era=Cenozoic.*txn=/);
  await expect(page.getByRole("radio", { name: "Cenozoic" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("late fossil responses cannot replace the country and era selected afterwards", async ({
  page,
}) => {
  let release!: () => void;
  const delayed = new Promise<void>((resolve) => {
    release = resolve;
  });
  let requested!: () => void;
  const started = new Promise<void>((resolve) => {
    requested = resolve;
  });
  await page.route("**/api/occs?*", async (route) => {
    const params = new URL(route.request().url()).searchParams;
    if (params.get("era") === "Mesozoic") {
      requested();
      await delayed;
    }
    const name = params.get("era") === "Mesozoic" ? "Theropoda" : "Mammalia";
    await route.fulfill({
      json: {
        cc: "KR",
        era: params.get("era"),
        cards: [
          {
            tid: name === "Theropoda" ? "txn:1" : "txn:2",
            tna: name,
            eag: 100,
            lag: 90,
            sites: [{ lat: 35, lng: 128 }],
          },
        ],
      },
    });
  });
  await page.goto("/explore?cc=KR&era=Mesozoic", { waitUntil: "domcontentloaded" });
  await started;
  await page.getByRole("radio", { name: "Cenozoic" }).click();
  await expect(page.locator('.card[data-tid="txn:2"]')).toBeVisible();
  const completed = page.waitForResponse(
    (response) => response.url().includes("/api/occs?") && response.url().includes("era=Mesozoic"),
  );
  release();
  await completed;
  await expect(page).toHaveURL(/era=Cenozoic/);
  await expect(page.locator('.card[data-tid="txn:2"]')).toBeVisible();
  await expect(page.locator('.card[data-tid="txn:1"]')).toHaveCount(0);
});
