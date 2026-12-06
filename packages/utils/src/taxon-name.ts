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
  ankylosaurus: "Ankylosaurus",
  parasaurolophus: "Parasaurolophus",
  allosaurus: "Allosaurus",
  apatosaurus: "Apatosaurus",
  iguanodon: "Iguanodon",
  pteranodon: "Pteranodon",
  plesiosaurus: "Plesiosaurus",
  mammuthus: "Mammoth",
  smilodon: "Saber-toothed cat",
};

export type TaxonNameLabels = {
  primary: string;
  scientific: string | null;
};

export function taxonNameLabels(card: Pick<TaxonCard, "tna" | "commonName">): TaxonNameLabels {
  const scientific = card.tna.trim();
  const key = scientific.toLowerCase();
  const genus = key.split(" ")[0]!;
  const commonName = card.commonName?.trim();
  const primary =
    familiarNames[key] ||
    familiarNames[genus] ||
    (commonName ? `${commonName[0]!.toUpperCase()}${commonName.slice(1)}` : "") ||
    scientific;
  return {
    primary,
    scientific: primary.toLowerCase() === scientific.toLowerCase() ? null : scientific,
  };
}

export function taxonSearchText(card: Pick<TaxonCard, "tna" | "commonName">): string {
  const labels = taxonNameLabels(card);
  const names = [labels.primary, labels.scientific, card.commonName?.trim()].filter(
    (name): name is string => Boolean(name),
  );
  const unique = new Map(names.map((name) => [name.toLowerCase(), name]));
  return [...unique.values()].join(" ").toLowerCase();
}
