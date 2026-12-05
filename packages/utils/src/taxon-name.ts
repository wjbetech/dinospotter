import type { TaxonCard } from "./pbdb.ts";

const familiarNames: Record<string, string> = {
  theropoda: "Theropods",
  sauropoda: "Sauropods",
  ornithopoda: "Ornithopods",
  dinosauria: "Dinosaurs",
  aves: "Birds",
  bivalvia: "Bivalves",
  gastropoda: "Gastropods",
  ammonoidea: "Ammonites",
  "tyrannosaurus rex": "T. rex",
  tyrannosaurus: "Tyrannosaurus",
  triceratops: "Triceratops",
  stegosaurus: "Stegosaurus",
  brachiosaurus: "Brachiosaurus",
  diplodocus: "Diplodocus",
  velociraptor: "Velociraptor",
  spinosaurus: "Spinosaurus",
};

export type TaxonNameLabels = {
  primary: string;
  scientific: string | null;
};

export function taxonNameLabels(card: Pick<TaxonCard, "tna" | "commonName">): TaxonNameLabels {
  const scientific = card.tna.trim();
  const key = scientific.toLowerCase();
  const primary =
    familiarNames[key] ||
    card.commonName?.trim() ||
    familiarNames[key.split(" ")[0]!] ||
    scientific;
  return { primary, scientific: primary === scientific ? null : scientific };
}

export function taxonSearchText(card: Pick<TaxonCard, "tna" | "commonName">): string {
  const labels = taxonNameLabels(card);
  return [labels.primary, labels.scientific, card.commonName]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}
