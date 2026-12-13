import { expect, test } from "@playwright/test";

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
