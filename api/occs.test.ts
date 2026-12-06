import { GET as handler } from "./occs.ts";
import { expect, test, vi } from "vite-plus/test";

test("400 error on arbitrary url", async () => {
  global.fetch = vi.fn(
    async () =>
      new Response("{}", {
        status: 200,
      }),
  );

  const res = await handler(
    new Request("http://test/api/occs?cc=US&era=Mesozoic&url=https://nonsensewebsite.com"),
  );

  expect(res.status).toBe(400);
});

test("429 → rate_limited + Retry-After", async () => {
  global.fetch = vi.fn(
    async () =>
      new Response("{}", {
        status: 429,
        headers: {
          "Retry-After": "2",
        },
      }),
  );

  const res = await handler(new Request("https://test/api/occs?cc=US&era=Mesozoic"));

  expect(res.status).toBe(429);
  expect(res.headers.get("Retry-After")).toBe("2");
  expect(res.status).toBe(429);
});

test("normalizes malformed upstream retry guidance to a safe delay", async () => {
  global.fetch = vi.fn(
    async () =>
      new Response("{}", {
        status: 429,
        headers: { "Retry-After": "not-a-number" },
      }),
  );

  const response = await handler(new Request("http://test/api/occs?cc=US&era=Mesozoic"));
  const payload = (await response.json()) as { retryAfterSeconds: number };

  expect(response.status).toBe(429);
  expect(response.headers.get("Retry-After")).toBe("2");
  expect(payload.retryAfterSeconds).toBe(2);
});

test("rejects malformed primary occurrence payloads with a schema error", async () => {
  global.fetch = vi.fn(async () => Response.json({ unexpected: [] }));

  const response = await handler(new Request("http://test/api/occs?cc=US&era=Cenozoic"));
  const payload = (await response.json()) as { error: string };

  expect(response.status).toBe(502);
  expect(payload.error).toBe("schema");
});

test("502 on 5xx", async () => {
  const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
  global.fetch = vi.fn(
    async () =>
      new Response("{}", {
        status: 500,
      }),
  );

  const res = await handler(new Request("http://test/api/occs?cc=US&era=Mesozoic"));

  expect(res.status).toBe(502);
  expect(JSON.parse(errorLog.mock.calls[0]?.[0] as string)).toMatchObject({
    event: "pbdb_proxy_failure",
    route: "occs",
    reason: "upstream_http",
    status: 502,
    upstreamStatus: 500,
  });
  errorLog.mockRestore();
});

test("returns only the 12 most-found taxa in deterministic order", async () => {
  const records = Array.from({ length: 15 }, (_, i) => ({
    oid: String(i),
    tid: String(i + 1),
    tna: `Taxon ${i + 1}`,
    oei: "Cretaceous",
    eag: 100 + i,
    lag: 90,
    lng: 120 + i / 10,
    lat: 35,
    sfm: "Formation",
  }));
  global.fetch = vi.fn(async () => Response.json({ records }));
  const res = await handler(new Request("http://test/api/occs?cc=KR&era=Mesozoic"));
  const payload = (await res.json()) as {
    cards: { tid: string; sites: unknown[]; occurrenceCount?: number }[];
    records: {
      tid: string;
      sites: unknown[];
      mapAnchor?: { lng: number; lat: number };
      occurrenceCount?: number;
    }[];
    recordsTotal: number;
    recordsCapped: boolean;
  };

  expect(payload.cards).toHaveLength(12);
  expect(res.headers.get("Cache-Control")).toContain("s-maxage=3600");
  expect(res.headers.get("Cache-Control")).toContain("stale-while-revalidate=86400");
  expect(payload.cards.map((card) => card.tid)).toEqual(
    Array.from({ length: 12 }, (_, i) => String(15 - i)),
  );
  expect(payload.records).toHaveLength(15);
  expect(payload.recordsTotal).toBe(15);
  expect(payload.recordsCapped).toBe(false);
  expect(payload.records[0]?.occurrenceCount).toBe(1);
  expect(payload.records[0]?.sites).toHaveLength(0);
  expect(payload.records[0]?.mapAnchor).toEqual({ lng: 121.4, lat: 35 });
  expect(payload.cards[0]?.occurrenceCount).toBe(1);
  expect(payload.cards[0]?.sites).toMatchObject([{ lng: 121.4, lat: 35 }]);
});

test("broader records are compact and capped at 500 while featured cards retain a map anchor", async () => {
  global.fetch = vi.fn(async (input) => {
    const url = new URL(String(input));
    if (url.pathname.endsWith("/taxa/list.json")) return Response.json({ records: [] });
    const period = url.searchParams.get("interval") ?? "unknown";
    const offset = period === "Neogene" ? 510 : period === "Quaternary" ? 1020 : 0;
    return Response.json({
      records: Array.from({ length: 510 }, (_, i) => ({
        oid: `occ:${period}:${i}`,
        tid: i < 12 ? `txn:featured-${i}` : `txn:${offset + i}`,
        tna: `Taxon ${offset + i}`,
        eag: 20 + i,
        lag: 10,
        lng: -100 + i / 100,
        lat: 40,
        sfm: "Test formation",
        phl: "Chordata",
        cll: "Mammalia",
        odl: "Artiodactyla",
        fml: "Bovidae",
      })),
    });
  });

  const response = await handler(new Request("http://test/api/occs?cc=US&era=Cenozoic"));
  const payload = (await response.json()) as {
    cards: { sites: unknown[]; occurrenceCount?: number }[];
    records: {
      sites: unknown[];
      mapAnchor?: { lng: number; lat: number };
      occurrenceCount?: number;
    }[];
    recordsTotal: number;
    recordsCapped: boolean;
  };
  const byteLength = new TextEncoder().encode(JSON.stringify(payload)).byteLength;

  expect(response.status).toBe(200);
  expect(payload.records).toHaveLength(500);
  expect(payload.recordsTotal).toBe(1506);
  expect(payload.recordsCapped).toBe(true);
  expect(payload.records[0]?.sites).toHaveLength(0);
  expect(payload.records[0]?.occurrenceCount).toBe(3);
  expect(payload.records[0]?.mapAnchor).toEqual({
    lng: expect.any(Number),
    lat: expect.any(Number),
  });
  expect(payload.cards[0]?.sites).toHaveLength(1);
  expect(payload.cards[0]?.occurrenceCount).toBe(3);
  expect(byteLength).toBeLessThan(250 * 1024);
});

test("504 on abort", async () => {
  global.fetch = vi.fn(async () => {
    throw new DOMException("abort", "AbortError");
  });

  const res = await handler(new Request("http://test/api/occs?cc=US&era=Mesozoic"));

  expect(res.status).toBe(504);
});

test("adds verified dinosaur occurrences without breaking the featured limit", async () => {
  global.fetch = vi.fn(async (input) => {
    const url = new URL(String(input));
    const clade = url.searchParams.get("base_name");
    if (clade === "Sauropoda") throw new Error("unavailable");
    const tid =
      clade === "Theropoda" ? "txn:100" : clade === "Ornithischia" ? "txn:200" : "txn:300";
    return Response.json({
      records: [
        { oid: `occ:${tid}`, tid, tna: clade ?? "Shell", eag: 100, lag: 90, lng: 12, lat: 40 },
      ],
    });
  });
  const response = await handler(new Request("http://test/api/occs?cc=US&era=Mesozoic"));
  const payload = (await response.json()) as { cards: { tid: string; verifiedGroup?: string }[] };
  expect(response.status).toBe(200);
  expect(payload.cards.length).toBeLessThanOrEqual(12);
  expect(payload.cards).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ tid: "txn:100", verifiedGroup: "theropod" }),
      expect.objectContaining({ tid: "txn:200", verifiedGroup: "ornithischian" }),
      expect.objectContaining({ tid: "txn:300" }),
    ]),
  );
});

test("starts optional dinosaur enrichment alongside the primary Mesozoic queries", async () => {
  let completedPrimary = 0;
  const primaryCountAtEnrichmentStart: number[] = [];
  global.fetch = vi.fn(async (input) => {
    const url = new URL(String(input));
    if (url.pathname.endsWith("/taxa/list.json")) return Response.json({ records: [] });
    if (url.searchParams.has("base_name")) {
      primaryCountAtEnrichmentStart.push(completedPrimary);
      return Response.json({ records: [] });
    }
    await new Promise((resolve) => setTimeout(resolve, 20));
    completedPrimary++;
    return Response.json({ records: [] });
  });

  const response = await handler(new Request("http://test/api/occs?cc=US&era=Mesozoic"));

  expect(response.status).toBe(200);
  expect(primaryCountAtEnrichmentStart).toHaveLength(3);
  expect(primaryCountAtEnrichmentStart).toEqual([0, 0, 0]);
});

test("prefers named dinosaur species over abundant broad clade records", async () => {
  global.fetch = vi.fn(async (input) => {
    const clade = new URL(String(input)).searchParams.get("base_name");
    if (clade !== "Ornithischia") return Response.json({ records: [] });
    return Response.json({
      records: [
        ...Array.from({ length: 5 }, (_, i) => ({
          oid: `occ:broad${i}`,
          tid: "txn:broad",
          tna: "Ornithopoda",
          rnk: 12,
          eag: 100,
          lag: 90,
          lng: 128,
          lat: 35,
        })),
        ...["Koreanosaurus boseongensis", "Koreaceratops hwaseongensis"].map((tna, i) => ({
          oid: `occ:species${i}`,
          tid: `txn:species${i}`,
          tna,
          rnk: 3,
          eag: 100,
          lag: 90,
          lng: 128,
          lat: 35,
        })),
      ],
    });
  });
  const response = await handler(new Request("http://test/api/occs?cc=KR&era=Mesozoic"));
  const payload = (await response.json()) as { cards: { tna: string }[] };
  expect(payload.cards.slice(0, 2).map((card) => card.tna)).toEqual([
    "Koreanosaurus boseongensis",
    "Koreaceratops hwaseongensis",
  ]);
});

test("adds available PBDB common names in one optional batch request", async () => {
  const occurrence = {
    oid: "occ:rex",
    tid: "txn:54833",
    tna: "Tyrannosaurus rex",
    rnk: 3,
    eag: 70,
    lag: 66,
    lng: -104,
    lat: 47,
  };
  const commonNameRequests: URL[] = [];
  global.fetch = vi.fn(async (input) => {
    const url = new URL(String(input));
    if (url.pathname.endsWith("/taxa/list.json")) {
      commonNameRequests.push(url);
      return Response.json({
        records: [{ oid: "txn:54833", nam: "Tyrannosaurus rex", nm2: "tyrant lizard king" }],
      });
    }
    if (url.searchParams.has("base_name")) return Response.json({ records: [] });
    return Response.json({ records: [occurrence] });
  });

  const response = await handler(new Request("http://test/api/occs?cc=US&era=Mesozoic"));
  const payload = (await response.json()) as {
    cards: { tid: string; tna: string; commonName?: string }[];
  };

  expect(response.status).toBe(200);
  expect(commonNameRequests).toHaveLength(1);
  expect(commonNameRequests[0]!.searchParams.get("id")).toBe("txn:54833");
  expect(payload.cards[0]).toMatchObject({
    tid: "txn:54833",
    tna: "Tyrannosaurus rex",
    commonName: "tyrant lizard king",
  });
});

test("keeps scientific names when the optional common-name lookup fails", async () => {
  const occurrence = {
    oid: "occ:rex",
    tid: "txn:54833",
    tna: "Tyrannosaurus rex",
    rnk: 3,
    eag: 70,
    lag: 66,
    lng: -104,
    lat: 47,
  };
  global.fetch = vi.fn(async (input) => {
    const url = new URL(String(input));
    if (url.pathname.endsWith("/taxa/list.json")) throw new Error("optional lookup unavailable");
    if (url.searchParams.has("base_name")) return Response.json({ records: [] });
    return Response.json({ records: [occurrence] });
  });

  const response = await handler(new Request("http://test/api/occs?cc=US&era=Mesozoic"));
  const payload = (await response.json()) as {
    cards: { tid: string; tna: string; commonName?: string }[];
  };

  expect(response.status).toBe(200);
  expect(payload.cards[0]).toMatchObject({ tid: "txn:54833", tna: "Tyrannosaurus rex" });
  expect(payload.cards[0]?.commonName).toBeUndefined();
});
