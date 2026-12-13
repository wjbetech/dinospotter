import { expect, test } from "@playwright/test";

test("malformed fossil responses show recovery instead of breaking the workspace", async ({
  page,
}) => {
  let requests = 0;
  await page.route("**/api/occs?*", (route) => {
    requests++;
    return route.fulfill({ json: requests === 1 ? { cards: [], records: "invalid" } : response() });
  });
  await page.goto("/explore?cc=KR&era=Mesozoic");
  const error = page.locator(".workspace-results .state-panel--error");
  await expect(error).toContainText("Could not load fossil records");
  await error.getByRole("button", { name: "Retry" }).click();
  await expect(page.locator(".card")).toHaveCount(1);
});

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

test("keeps fossil records usable when the map cannot initialize", async ({ page }) => {
  await page.route("**/src/components/globe/index.ts*", (route) => route.abort());
  await page.route("**/api/occs?*", (route) => route.fulfill({ json: response() }));
  await page.route("**/api/taxon?*", (route) => route.fulfill({ json: { rank: "species" } }));

  await page.goto("/explore?cc=KR&era=Mesozoic");
  const notice = page.locator(".map-unavailable");
  await expect(notice).toHaveAttribute("role", "status");
  await expect(notice).toContainText("Map unavailable");
  await expect(notice.getByRole("button", { name: "Reload page" })).toBeVisible();
  const record = page.locator(".card").first();
  await expect(record).toBeVisible();
  await record.click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("keeps records usable when country outlines fail after map startup", async ({ page }) => {
  await page.route("**/geo/countries.geojson", (route) => route.fulfill({ status: 503 }));
  await page.route("**/api/occs?*", (route) => route.fulfill({ json: response() }));
  await page.goto("/explore?cc=KR&era=Mesozoic");
  await expect(page.locator(".map-unavailable")).toContainText("Map unavailable");
  await expect(page.locator(".card")).toHaveCount(1);
});

test("keeps records usable after the Explore WebGL context is lost", async ({ page }) => {
  await page.route("**/api/occs?*", (route) => route.fulfill({ json: response() }));
  await page.goto("/explore?cc=KR&era=Mesozoic");
  await expect(page.locator("#globe")).toHaveAttribute("data-projection", "mercator");
  await expect(page.locator("#back-to-globe")).toBeVisible();
  await page.locator("#globe canvas").evaluate((canvas) => {
    canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
  });
  await expect(page.locator(".map-unavailable")).toContainText("Map unavailable");
  await expect(page.locator("#back-to-globe")).toBeHidden();
  await expect(page.locator(".card")).toHaveCount(1);
});

test("shows a compact, accessible loading state while the fossil sample is requested", async ({
  page,
}) => {
  let release!: () => void;
  const pending = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/occs?*", async (route) => {
    await pending;
    await route.fulfill({ json: response() });
  });
  await page.goto("/?cc=KR&era=Mesozoic");
  await expect(page.locator(".workspace-results .records-loading")).toHaveAttribute(
    "aria-busy",
    "true",
  );
  await expect(page.locator(".workspace-results .records-skeleton__row")).toHaveCount(6);
  await expect(page.locator(".workspace-results .records-loading__heading")).toContainText(
    "Searching the fossil record",
  );
  release();
  await expect(page.locator(".workspace-results .records-loading")).toHaveCount(0);
  await expect(page.locator(".card")).toHaveCount(1);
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

test("labels stale edge responses and keeps their fossil records available", async ({ page }) => {
  await page.route("**/api/occs?*", (route) =>
    route.fulfill({ json: response(), headers: { "x-vercel-cache": "STALE" } }),
  );
  await page.goto("/?cc=KR&era=Mesozoic");
  await expect(page.locator('.badge[data-state="stale"]')).toContainText("older cached snapshot");
  await expect(page.locator(".card")).toHaveCount(1);
});

test("explains upstream errors and retries the fossil request", async ({ page }) => {
  let requests = 0;
  await page.route("**/api/occs?*", (route) => {
    requests++;
    return requests === 1
      ? route.fulfill({ status: 503, body: "Unavailable" })
      : route.fulfill({ json: response() });
  });
  await page.goto("/?cc=KR&era=Mesozoic");
  const error = page.locator(".workspace-results .state-panel--error");
  await expect(error).toContainText("Could not load fossil records");
  await expect(error.getByRole("button", { name: "Retry" })).toBeVisible();
  await error.getByRole("button", { name: "Retry" }).click();
  await expect(page.locator(".card")).toHaveCount(1);
  await expect(page.locator(".workspace-results .state-panel--error")).toHaveCount(0);
});
