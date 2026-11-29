import { expect, test } from "@playwright/test";

const response = (overrides: Record<string, unknown> = {}) => ({
  cc: "KR",
  era: "Mesozoic",
  updatedAt: "2026-11-29T00:00:00Z",
  stale: false,
  dropped: 0,
  total: 1,
  cards: [
    {
      tid: "txn:state-test",
      tna: "Test fossil",
      eag: 100,
      lag: 90,
      oei: "Cretaceous",
      sfm: "Test formation",
      sites: [{ lng: 128, lat: 35 }],
    },
  ],
  ...overrides,
});

test("keeps session records visible while refreshing and refreshes the snapshot", async ({
  page,
}) => {
  let requests = 0;
  let releaseRefresh!: () => void;
  const refresh = new Promise<void>((resolve) => (releaseRefresh = resolve));
  await page.route("**/api/occs?*", async (route) => {
    requests++;
    if (requests === 1) return route.fulfill({ json: response() });
    await refresh;
    return route.fulfill({ json: response({ updatedAt: "2026-11-29T00:01:00Z" }) });
  });

  await page.goto("/?cc=KR&era=Mesozoic");
  await expect(page.locator(".card")).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.badge[data-state="cached"]')).toContainText(
    "last saved record snapshot",
  );
  await expect(page.locator(".card")).toHaveCount(1);
  releaseRefresh();
  await expect(page.locator('.badge[data-state="cached"]')).toHaveCount(0);
  await expect(page.locator(".card")).toHaveCount(1);
  expect(requests).toBe(2);
});

test("explains rate limiting separately and offers retry", async ({ page }) => {
  await page.route("**/api/occs?*", (route) =>
    route.fulfill({
      status: 429,
      json: { error: "rate_limited", message: "rate limited!", retryAfterSeconds: 2 },
      headers: { "Retry-After": "2" },
    }),
  );
  await page.goto("/?cc=KR&era=Mesozoic");
  await expect(page.locator('.badge[data-state="rate-limited"]')).toContainText(
    "rate-limiting requests",
  );
  const retry = page.locator('.badge[data-state="rate-limited"] button');
  await expect(retry).toHaveText("Retry in 2s");
  await expect(retry).toBeDisabled();
  await expect(retry).toBeEnabled({ timeout: 4000 });
});

test("labels stale responses and keeps their fossil records available", async ({ page }) => {
  await page.route("**/api/occs?*", (route) => route.fulfill({ json: response({ stale: true }) }));
  await page.goto("/?cc=KR&era=Mesozoic");
  await expect(page.locator('.badge[data-state="stale"]')).toContainText("older cached snapshot");
  await expect(page.locator(".card")).toHaveCount(1);
});
