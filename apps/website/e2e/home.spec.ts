import { expect, test } from "@playwright/test";

test("development startup never requests analytics", async ({ page }) => {
  const requests: string[] = [];
  await page.route(/analytics/i, (route) => {
    requests.push(route.request().url());
    return route.abort();
  });
  await page.goto("/");
  await expect(page.locator("#home")).toBeVisible();
  await page.getByRole("link", { name: "Get started" }).click();
  await expect(page.getByLabel("Country", { exact: true })).toBeAttached();
  expect(requests).toEqual([]);
});

test("a failed startup never shows Explore on the homepage and can be retried", async ({
  page,
}) => {
  const failed = page.waitForEvent(
    "requestfailed",
    (request) => new URL(request.url()).pathname === "/src/main.ts",
  );
  await page.route("**/src/main.ts*", (route) => route.abort(), { times: 1 });
  await page.goto("/", { waitUntil: "commit" });
  await failed;
  await expect(page.locator("#startup")).toBeVisible();
  await expect(page.locator("#drawer")).toBeHidden();
  await page.getByRole("link", { name: "Reload page" }).click({ timeout: 12000 });
  await expect(page.locator("#home")).toBeVisible();
  await expect(page.locator("#startup")).toHaveCount(0);
  await expect(page.locator("#drawer")).toBeHidden();
});

test("a missing collection module offers a reload at the original URL", async ({ page }) => {
  await page.route("**/src/ui/prehistoric-life.ts*", (route) => route.fulfill({ status: 503 }), {
    times: 1,
  });
  await page.goto("/prehistoric-life?era=Cenozoic", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Reload page" }).click();
  await expect(page.getByRole("searchbox", { name: "Search animals" })).toBeVisible();
  await expect(page).toHaveURL(/era=Cenozoic/);
});

test("home keeps atlas navigation when the decorative globe fails", async ({ page }) => {
  await page.route("**/src/components/globe/index.ts*", (route) => route.fulfill({ status: 503 }));
  await page.goto("/");
  await expect(page.locator("#home-globe")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Open the atlas" })).toBeVisible();
});

test("the explorer loads city labels only after a country is selected", async ({ page }) => {
  const placeRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/geo/places.geojson")) placeRequests.push(request.url());
  });
  await page.route("**/api/occs?*", (route) =>
    route.fulfill({ json: { cc: "KR", era: "Mesozoic", cards: [] } }),
  );

  await page.goto("/explore");
  await expect(page.locator("#globe .maplibregl-canvas")).toBeVisible();
  await expect(page.locator("#globe")).toHaveAttribute("data-projection", "globe");
  expect(placeRequests).toHaveLength(0);

  await page.locator('select[aria-label="Country"]').selectOption("KR");
  await expect(page.locator("#globe")).toHaveAttribute("data-cities", /Seoul/);
  expect(placeRequests).toHaveLength(1);
});

test("home introduces the atlas and opens exploration", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Find your local dinosaurs." })).toBeVisible();
  await expect(page.locator("#home-globe .maplibregl-canvas")).toBeVisible();
  await expect(page.locator("#app")).toBeHidden();
  await page.getByRole("link", { name: "Get started" }).click();
  await expect(page).toHaveURL(/\/explore(?:\?era=Mesozoic)?$/);
  await expect(page.locator("#app")).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("an unknown country in a shared Explore link returns to the picker", async ({ page }) => {
  let requests = 0;
  page.on("request", (request) => {
    if (request.url().includes("/api/occs?")) requests++;
  });
  await page.goto("/explore?cc=ZZ&era=Cenozoic&txn=txn:54833");
  await expect(page.getByRole("heading", { name: "Explore the fossil record" })).toBeVisible();
  await expect(page.getByLabel("Country")).toHaveValue("");
  await expect(page.getByRole("radio", { name: "Cenozoic" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(page).not.toHaveURL(/cc=|txn=/);
  expect(requests).toBe(0);
});

test("field guide and saved finds links reach their sections from other pages", async ({
  page,
}) => {
  for (const [label, id] of [
    ["Field guide", "field-guide"],
    ["Saved finds", "saved-finds"],
  ]) {
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: label })
      .click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`#${id}`)).toBeInViewport();
    await expect(page.getByRole("link", { name: label })).toHaveAttribute("aria-current", "page");
  }
});

test("home fits a narrow screen and respects reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Get started" })).toBeVisible();
  await expect(page.locator("#home-globe .maplibregl-canvas")).toBeVisible({ timeout: 15000 });
  await expect(page.locator("#home-globe")).not.toHaveAttribute("data-longitude", /\d/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("mobile navigation opens, closes with Escape, and follows links", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");
  const menu = page.locator(".mobile-menu-toggle");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(nav).toBeHidden();
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect(nav.getByRole("link", { name: "Prehistoric life" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(nav).toBeHidden();
  await expect(menu).toBeFocused();
  await menu.click();
  await nav.getByRole("link", { name: "Prehistoric life" }).click();
  await expect(page).toHaveURL(/\/prehistoric-life/);
  await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
});

test("home globe visibly rotates while motion is allowed", async ({ page }) => {
  await page.goto("/");
  const globe = page.locator("#home-globe");
  await expect(globe).toHaveAttribute("data-longitude", /\d/, { timeout: 15000 });
  const first = Number(await globe.getAttribute("data-longitude"));
  await page.waitForTimeout(4000);
  const second = Number(await globe.getAttribute("data-longitude"));
  expect(second - first).toBeGreaterThan(5);
});
