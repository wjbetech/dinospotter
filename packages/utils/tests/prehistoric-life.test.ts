import { expect, test } from "vite-plus/test";
import { filterPrehistoricTaxa, PREHISTORIC_TAXA } from "../src/prehistoric-life.ts";

test("the curated prehistoric collection includes verified taxa from each era", () => {
  for (const era of ["Paleozoic", "Mesozoic", "Cenozoic"] as const) {
    expect(filterPrehistoricTaxa(PREHISTORIC_TAXA, "", era).length).toBeGreaterThanOrEqual(10);
  }
  for (const key of ["tid", "slug", "scientificName"] as const)
    expect(new Set(PREHISTORIC_TAXA.map((t) => t[key])).size).toBe(PREHISTORIC_TAXA.length);
  expect(new Set(PREHISTORIC_TAXA.map((taxon) => taxon.era))).toEqual(
    new Set(["Paleozoic", "Mesozoic", "Cenozoic"]),
  );
  expect(PREHISTORIC_TAXA.every((taxon) => taxon.tid.startsWith("txn:"))).toBe(true);
});

test("era and common or scientific name search compose without mutating the catalog", () => {
  expect(
    filterPrehistoricTaxa(PREHISTORIC_TAXA, "", "Mesozoic").map((taxon) => taxon.slug),
  ).toContain("triceratops");
  expect(filterPrehistoricTaxa(PREHISTORIC_TAXA, "woolly", "Cenozoic")[0]?.slug).toBe(
    "woolly-mammoth",
  );
  expect(filterPrehistoricTaxa(PREHISTORIC_TAXA, "Tyrannosaurus rex", "all")[0]?.slug).toBe(
    "tyrannosaurus-rex",
  );
  expect(filterPrehistoricTaxa(PREHISTORIC_TAXA, "mammoth", "Paleozoic")).toEqual([]);
});
