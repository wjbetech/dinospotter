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

test("prefers a familiar genus label over a broader PBDB common name", () => {
  const labels = taxonNameLabels({ tna: "Allosaurus fragilis", commonName: "allosaur" });

  expect(labels).toEqual({ primary: "Allosaurus", scientific: "Allosaurus fragilis" });
});

test("capitalizes PBDB common names and keeps the accepted name visible", () => {
  const labels = taxonNameLabels({ tna: "Sus scrofa", commonName: "wild boar" });

  expect(labels).toEqual({ primary: "Wild boar", scientific: "Sus scrofa" });
});

test("keeps species detail when a familiar genus name is used", () => {
  const labels = taxonNameLabels({ tna: "Triceratops horridus" });

  expect(labels).toEqual({ primary: "Triceratops", scientific: "Triceratops horridus" });
});

test("uses the familiar broad-group label without hiding its accepted taxon", () => {
  const labels = taxonNameLabels({ tna: "Gastropoda", commonName: "snail" });

  expect(labels).toEqual({ primary: "Gastropods", scientific: "Gastropoda" });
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

test("search includes the PBDB common name once, case-insensitively", () => {
  const searchText = taxonSearchText({ tna: "Sus scrofa", commonName: "wild boar" });

  expect(searchText).toBe("wild boar sus scrofa");
});
