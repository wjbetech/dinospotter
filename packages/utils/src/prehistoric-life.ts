import type { SvgId } from "./silhouette.ts";

export type LifeEra = "Paleozoic" | "Mesozoic" | "Cenozoic";

export interface PrehistoricTaxon {
  slug: string;
  tid: string;
  name: string;
  scientificName: string;
  era: LifeEra;
  description: string;
  artwork: SvgId;
}

// Small, curated set of recognizable species. PBDB taxon identifiers are
// verified against taxa/list.json; display names are editorial aliases.
export const PREHISTORIC_TAXA: readonly PrehistoricTaxon[] = [
  {
    slug: "hallucigenia",
    tid: "txn:358348",
    name: "Hallucigenia",
    scientificName: "Hallucigenia sparsa",
    era: "Paleozoic",
    description: "A small, spiny animal known from Cambrian fossils.",
    artwork: "hallucigenia",
  },
  {
    slug: "dunkleosteus",
    tid: "txn:421176",
    name: "Dunkleosteus",
    scientificName: "Dunkleosteus terrelli",
    era: "Paleozoic",
    description: "An armored fish from Devonian seas.",
    artwork: "dunkleosteus",
  },
  {
    slug: "tiktaalik",
    tid: "txn:77136",
    name: "Tiktaalik",
    scientificName: "Tiktaalik roseae",
    era: "Paleozoic",
    description: "A Devonian fish with features associated with early land vertebrates.",
    artwork: "tiktaalik",
  },
  {
    slug: "dimetrodon",
    tid: "txn:70401",
    name: "Dimetrodon",
    scientificName: "Dimetrodon limbatus",
    era: "Paleozoic",
    description: "A sail-backed Permian synapsid, from the mammal lineage—not a dinosaur.",
    artwork: "dimetrodon",
  },
  {
    slug: "tyrannosaurus-rex",
    tid: "txn:54833",
    name: "T. rex",
    scientificName: "Tyrannosaurus rex",
    era: "Mesozoic",
    description: "A large meat-eating dinosaur from the Late Cretaceous.",
    artwork: "theropod",
  },
  {
    slug: "triceratops",
    tid: "txn:63766",
    name: "Triceratops",
    scientificName: "Triceratops horridus",
    era: "Mesozoic",
    description: "A three-horned plant-eating dinosaur from the Late Cretaceous.",
    artwork: "ceratopsian",
  },
  {
    slug: "stegosaurus",
    tid: "txn:56491",
    name: "Stegosaurus",
    scientificName: "Stegosaurus stenops",
    era: "Mesozoic",
    description: "A plated plant-eating dinosaur from the Late Jurassic.",
    artwork: "stegosaur",
  },
  {
    slug: "velociraptor",
    tid: "txn:54554",
    name: "Velociraptor",
    scientificName: "Velociraptor mongoliensis",
    era: "Mesozoic",
    description: "A small, feathered predator from the Late Cretaceous.",
    artwork: "raptor",
  },
  {
    slug: "brachiosaurus",
    tid: "txn:54864",
    name: "Brachiosaurus",
    scientificName: "Brachiosaurus altithorax",
    era: "Mesozoic",
    description: "A long-necked plant-eating dinosaur from the Late Jurassic.",
    artwork: "sauropod",
  },
  {
    slug: "woolly-mammoth",
    tid: "txn:46027",
    name: "Woolly mammoth",
    scientificName: "Mammuthus primigenius",
    era: "Cenozoic",
    description: "An Ice Age elephant relative known from fossils across the Northern Hemisphere.",
    artwork: "mammoth",
  },
  {
    slug: "saber-toothed-cat",
    tid: "txn:46515",
    name: "Saber-toothed cat",
    scientificName: "Smilodon fatalis",
    era: "Cenozoic",
    description: "A powerful Ice Age cat with long canine teeth.",
    artwork: "smilodon",
  },
  {
    slug: "giant-ground-sloth",
    tid: "txn:83805",
    name: "Giant ground sloth",
    scientificName: "Megatherium americanum",
    era: "Cenozoic",
    description: "A large ground-dwelling sloth from Ice Age South America.",
    artwork: "sloth",
  },
  {
    slug: "glyptodon",
    tid: "txn:83804",
    name: "Glyptodon",
    scientificName: "Glyptodon clavipes",
    era: "Cenozoic",
    description: "An armored mammal related to modern armadillos.",
    artwork: "glyptodon",
  },
];

export function filterPrehistoricTaxa(
  taxa: readonly PrehistoricTaxon[],
  query: string,
  era: LifeEra | "all",
): PrehistoricTaxon[] {
  const term = query.trim().toLocaleLowerCase();
  return taxa.filter((taxon) => {
    const matchesEra = era === "all" || taxon.era === era;
    const matchesName =
      !term ||
      taxon.name.toLocaleLowerCase().includes(term) ||
      taxon.scientificName.toLocaleLowerCase().includes(term);
    return matchesEra && matchesName;
  });
}
