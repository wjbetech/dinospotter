import { expect, test, vi } from "vite-plus/test";
import { GET as handler } from "./taxon.ts";

test("normalizes malformed taxon Retry-After headers", async () => {
  global.fetch = vi.fn(
    async () => new Response("{}", { status: 429, headers: { "Retry-After": "invalid" } }),
  );

  const response = await handler(new Request("http://test/api/taxon?id=txn:123"));
  const payload = (await response.json()) as { retryAfterSeconds: number };

  expect(response.status).toBe(429);
  expect(response.headers.get("Retry-After")).toBe("2");
  expect(payload.retryAfterSeconds).toBe(2);
});

test("rejects invalid taxon records with a schema response", async () => {
  global.fetch = vi.fn(async () => Response.json({ records: [{ nam: "No id" }] }));

  const response = await handler(new Request("http://test/api/taxon?id=txn:123"));
  const payload = (await response.json()) as { error: string };

  expect(response.status).toBe(502);
  expect(payload.error).toBe("schema");
});

test("caches validated taxon details at the edge and browser", async () => {
  global.fetch = vi.fn(async () =>
    Response.json({ records: [{ oid: "txn:123", nam: "Test taxon", rnk: "genus" }] }),
  );

  const response = await handler(new Request("http://test/api/taxon?id=txn:123"));
  const cacheControl = response.headers.get("Cache-Control");

  expect(response.status).toBe(200);
  expect(cacheControl).toContain("max-age=60");
  expect(cacheControl).toContain("s-maxage=60");
  expect(cacheControl).toContain("stale-while-revalidate=86400");
});
