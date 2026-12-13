import { expect, test } from "vite-plus/test";
import { leaders } from "../src/leaders.ts";
import { spriteFor } from "../src/silhouette.ts";
import { taxonCategory } from "../src/taxon-category.ts";
import {
  buildOccsUrls,
  normalizeCc,
  parseOccs,
  groupByTid,
  filterBySfm,
  taxonOccurrenceCount,
} from "../src/pbdb.ts";

test("normalizeCc turns GB to UK, gb to UK, uk to UK", () => {
  expect(normalizeCc("GB")).toBe("UK");
  expect(normalizeCc("gb")).toBe("UK");
  expect(normalizeCc("uk")).toBe("UK");
});

test("buildOccsUrls: Mesozoic → 3 URLs with cc=UK", () => {
  const urls = buildOccsUrls("gb", "Mesozoic");
  expect(urls).toHaveLength(3);
  for (const url of urls) {
    expect(url).toContain("cc=UK");
    expect(url).toContain("limit=500");
    expect(url).toContain("show=coords,ident,strat");
  }
  expect(urls[0]).toContain("interval=Triassic");
  expect(urls[0]).toContain("show=coords,ident,strat,class,plant");
});

test("plant evidence survives grouping without treating ambiguous material as a plant", () => {
  const base = {
    tid: "txn:384249",
    tna: "Dibolisporites",
    eag: 413,
    lag: 410,
    lng: -3,
    lat: 55,
    phl: "NO_PHYLUM_SPECIFIED",
    cll: "NO_CLASS_SPECIFIED",
  };
  const grouped = (...records: Record<string, unknown>[]) =>
    groupByTid(parseOccs({ records: records.map((r) => ({ ...base, ...r })) }).rows)[0]!;
  const spore = grouped({ pl1: "unassigned" }, { pl1: "microspore" });
  expect(spriteFor(spore.tna, spore)).toBe("plant");
  const [callout] = leaders([spore]);
  expect(spriteFor(spore.tna, callout!)).toBe("plant");
  expect(taxonCategory(spore)).toBe("plant");
  const unknown = grouped({ pl1: "marine palyn" }, { pl1: "unassigned" });
  expect(unknown.plantPart).toBeUndefined();
  expect(spriteFor(unknown.tna, unknown)).toBe("microfossil");
  expect(spriteFor("Unclassified", unknown)).toBe("fallback");
  const shell = grouped({}, {}, { phl: "Mollusca", cll: "Bivalvia", pl1: "microspore" });
  expect(spriteFor(shell.tna, shell)).toBe("bivalve");
});

test("parseOccs carries PBDB taxonomy hints", () => {
  const { rows } = parseOccs({
    records: [
      {
        oid: "1",
        tid: "10",
        tna: "Cardium",
        eag: 10,
        lag: 5,
        lng: 1,
        lat: 2,
        phl: "Mollusca",
        cll: "Bivalvia",
        odl: "Venerida",
      },
    ],
  });
  expect(rows[0]).toMatchObject({
    phylum: "Mollusca",
    taxonClass: "Bivalvia",
    taxonOrder: "Venerida",
  });
});

test("parseOccs: drops missing tna, 0,0, eag<lag", () => {
  const json = {
    records: [
      {
        oid: "1",
        tid: "10",
        tna: "T. rex",
        eag: 70,
        lag: 66,
        lng: 10,
        lat: 45,
        oei: "Maastrichtian",
        sfm: "Hell Creek",
      },
      { oid: "2", tid: "10", eag: 70, lag: 66, lng: 11, lat: 46 },
      { oid: "3", tid: "11", tna: "Triceratops", eag: 70, lag: 66, lng: 0, lat: 0 },
      { oid: "4", tid: "12", tna: "Brachiosaurus", eag: 66, lag: 70, lng: 10, lat: 45 },
    ],
  };
  const { rows, dropped, total } = parseOccs(json);
  expect(rows).toHaveLength(1);
  expect(dropped).toBe(3);
  expect(total).toBe(4);
});

test("groupByTid merges duplicates tid", () => {
  const cards = groupByTid([
    {
      tid: "10",
      tna: "A",
      eag: 70,
      lag: 66,
      lng: 0,
      lat: 0,
      oid: "1",
      oei: "",
      sfm: "",
    } as any,
    {
      tid: "10",
      tna: "A",
      eag: 68,
      lag: 65,
      lng: 1,
      lat: 1,
      oid: "2",
      oei: "",
      sfm: "",
    } as any,
    {
      tid: "11",
      tna: "B",
      eag: 70,
      lag: 66,
      lng: 2,
      lat: 2,
      oid: ":3",
      oei: "",
      sfm: "",
    } as any,
  ]);

  expect(cards).toHaveLength(2);
  expect(cards[0].sites).toHaveLength(2);
});

test("occurrence count supports the current payload and older saved snapshots", () => {
  const sites = [{ oid: "1" }, { oid: "2" }] as any;
  expect(taxonOccurrenceCount({ occurrenceCount: 4, sites })).toBe(4);
  expect(taxonOccurrenceCount({ siteCount: 3, sites })).toBe(3);
  expect(taxonOccurrenceCount({ sites })).toBe(2);
});

test("filterBySfm keeps Hell Creek, drops miss", () => {
  const cards = groupByTid([
    {
      tid: "10",
      tna: "T.rex",
      eag: 70,
      lag: 66,
      lng: -104.5,
      lat: 47.1,
      oid: "1",
      oei: "Maastrichtian",
      sfm: "Hell Creek",
    } as any,
  ]);

  expect(filterBySfm(cards, "Hell Creek")).toHaveLength(1);
  expect(filterBySfm(cards, "Nope")).toHaveLength(0);
});
