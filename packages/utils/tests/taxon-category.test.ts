import { expect, test } from "vite-plus/test";
import { taxonCategory } from "../src/taxon-category.ts";

test("uses PBDB ranks before artwork names to classify fossil records", () => {
  expect(taxonCategory({ tna: "Unfamiliar genus", taxonClass: "Dinosauria" })).toBe("dinosaur");
  expect(taxonCategory({ tna: "Unknown mammal", taxonClass: "Mammalia" })).toBe("mammal");
  expect(taxonCategory({ tna: "Unknown cephalopod", phylum: "Mollusca" })).toBe("invertebrate");
  expect(
    taxonCategory({
      tna: "Unknown marine reptile",
      taxonClass: "Reptilia",
      taxonOrder: "Mosasauria",
    }),
  ).toBe("marine");
});

test("resolves mammal families and keeps broad reptile ranks out of marine life", () => {
  expect(taxonCategory({ tna: "Hipparion", taxonFamily: "Equidae" })).toBe("mammal");
  expect(taxonCategory({ tna: "Cervus", taxonFamily: "Cervidae" })).toBe("mammal");
  expect(taxonCategory({ tna: "Unfamiliar reptile", taxonClass: "Reptilia" })).toBe("other");
  expect(taxonCategory({ tna: "Mystery fossil" })).toBe("other");
});

test("uses disclosed artwork-based fallbacks only when taxonomy is absent", () => {
  expect(taxonCategory({ tna: "Brontopodus" })).toBe("trace");
  expect(taxonCategory({ tna: "Tyrannosaurus rex" })).toBe("dinosaur");
  expect(taxonCategory({ tna: "Cladophlebis" })).toBe("plant");
});
