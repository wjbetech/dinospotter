import { expect, test } from "vite-plus/test";
import { pbdbRecordTextUrl, taxonUrl, toTaxonDetail } from "../src/taxon.ts";

test("taxonUrl normalizes taxonomical prefixes", () => {
  expect(taxonUrl("txn:123")).toBe(taxonUrl("123"));
  expect(taxonUrl("123")).toContain("id=txn:123");
});

test("taxonUrl throws on abc", () => {
  expect(() => taxonUrl("abc")).toThrow("invalid taxonomical id!");
});

test("toTaxonDetail maps PBDB fields + pbdbUrl", () => {
  const details = toTaxonDetail({
    oid: "123",
    nam: "T. rex",
    rnk: "species",
    att: "Osborn 1905",
    par: "10",
    noc: 42,
  });

  expect(details.tid).toBe("123");
  expect(details.pbdbUrl).toBe(
    "https://paleobiodb.org/data1.2/taxa/single.txt?id=txn:123&show=attr",
  );
});

test("source links normalize and validate taxon and collection identifiers", () => {
  expect(pbdbRecordTextUrl("taxon", "txn:54833")).toContain("id=txn:54833");
  expect(pbdbRecordTextUrl("collection", "col:11917")).toContain("id=col:11917");
  expect(pbdbRecordTextUrl("taxon", "txn:1&bad=2")).toBe("");
  expect(pbdbRecordTextUrl("collection", "col:bad")).toBe("");
});
