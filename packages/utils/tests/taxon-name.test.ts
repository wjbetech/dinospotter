import { expect, test } from "vite-plus/test";
import { taxonNameLabels, taxonSearchText } from "../src/taxon-name.ts";

test("uses a familiar exact-species label without dropping the accepted name", () => {
  const labels = taxonNameLabels({
    tna: "Tyrannosaurus rex",
    commonName: "tyrant lizard king",
  });

  expect(labels).toEqual({ primary: "T. rex", scientific: "Tyrannosaurus rex" });
});

test("uses a PBDB common name and preserves the scientific species name", () => {
  const labels = taxonNameLabels({
    tna: "Phyllopachyceras infundibulum",
    commonName: "Ammonite",
  });

  expect(labels).toEqual({ primary: "Ammonite", scientific: "Phyllopachyceras infundibulum" });
});

test("keeps species detail when a familiar genus name is used", () => {
  const labels = taxonNameLabels({ tna: "Triceratops horridus" });

  expect(labels).toEqual({ primary: "Triceratops", scientific: "Triceratops horridus" });
});

test("keeps the scientific name when PBDB has no common name", () => {
  const labels = taxonNameLabels({ tna: "Phyllopachyceras infundibulum" });

  expect(labels).toEqual({
    primary: "Phyllopachyceras infundibulum",
    scientific: null,
  });
});

test("search matches either the familiar or accepted scientific name", () => {
  const card = { tna: "Tyrannosaurus rex", commonName: "tyrant lizard king" };

  expect(taxonSearchText(card)).toContain("t. rex");
  expect(taxonSearchText(card)).toContain("tyrannosaurus rex");
  expect(taxonSearchText(card)).toContain("tyrant lizard king");
});
