import { expect, test, vi } from "vite-plus/test";
import { PREHISTORIC_TAXA } from "../packages/utils/src/index.ts";
import { GET as handler } from "./life-occurrences.ts";

test("only queries a curated taxon and caches normalized georeferenced occurrences", async () => {
  const fetchMock = vi.fn(async (input: string | URL) => {
    const url = new URL(String(input));
    expect(url.searchParams.get("taxon_id")).toBe("txn:54833");
    expect(url.searchParams.get("limit")).toBe("120");
    return Response.json({
      records: [
        {
          oid: "occ:1",
          tid: "txn:54833",
          cid: "col:10",
          lat: "45.5",
          lng: "-110.25",
          cc2: "US",
          stp: "Montana",
          sfm: "Hell Creek",
          oei: "Late Maastrichtian",
          eag: 72.2,
          lag: 66,
          ggc: "  Near the river  ",
        },
        { oid: "occ:other", tid: "txn:1", lat: "44", lng: "12" },
        { oid: "occ:2", tid: "txn:54833", lat: "91", lng: "10" },
        { oid: "occ:3", tid: "txn:54833", lat: "", lng: "10" },
      ],
    });
  });
  vi.stubGlobal("fetch", fetchMock);

  const response = await handler(
    new Request(
      "http://test/api/life-occurrences?tid=" + encodeURIComponent(PREHISTORIC_TAXA[4]!.tid),
    ),
  );
  const body = (await response.json()) as {
    records: { id: string; lat: number; lng: number; formation: string; locality: string }[];
    recordsReturned: number;
  };

  expect(response.status).toBe(200);
  expect(response.headers.get("Cache-Control")).toContain("s-maxage=3600");
  expect(body.recordsReturned).toBe(1);
  expect(body.records[0]).toMatchObject({
    id: "occ:1",
    lat: 45.5,
    lng: -110.25,
    formation: "Hell Creek",
    locality: "Near the river",
    sourceUrl: "https://paleobiodb.org/data1.2/colls/single.txt?id=col:10&show=full",
  });
});

test("rejects unlisted taxa and arbitrary parameters before fetching PBDB", async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);

  const unknown = await handler(new Request("http://test/api/life-occurrences?tid=txn:999"));
  const extra = await handler(
    new Request("http://test/api/life-occurrences?tid=txn:54833&url=https://example.org"),
  );

  expect(unknown.status).toBe(404);
  expect(extra.status).toBe(400);
  expect(fetchMock).not.toHaveBeenCalled();
});

test("returns a schema failure for malformed PBDB payloads", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ nope: [] })),
  );

  const response = await handler(new Request("http://test/api/life-occurrences?tid=txn:54833"));
  const body = (await response.json()) as { error: string };
  expect(response.status).toBe(502);
  expect(body.error).toBe("schema");
});
