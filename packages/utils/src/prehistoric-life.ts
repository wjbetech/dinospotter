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
  {
    slug: "anomalocaris",
    tid: "txn:490825",
    name: "Anomalocaris",
    scientificName: "Anomalocaris canadensis",
    era: "Paleozoic",
    description: "A Cambrian swimmer with two curved appendages for grasping prey.",
    artwork: "anomalocaris",
  },
  {
    slug: "opabinia",
    tid: "txn:490826",
    name: "Opabinia",
    scientificName: "Opabinia regalis",
    era: "Paleozoic",
    description: "A five-eyed Cambrian animal with a flexible claw-tipped trunk.",
    artwork: "opabinia",
  },
  {
    slug: "eurypterus",
    tid: "txn:109692",
    name: "Sea scorpion",
    scientificName: "Eurypterus remipes",
    era: "Paleozoic",
    description: "A Silurian aquatic arthropod with paddle-shaped swimming limbs.",
    artwork: "eurypterus",
  },
  {
    slug: "elrathia",
    tid: "txn:311125",
    name: "Elrathia trilobite",
    scientificName: "Elrathia kingi",
    era: "Paleozoic",
    description: "A small Cambrian trilobite with a segmented shell.",
    artwork: "elrathia",
  },
  {
    slug: "arthropleura",
    tid: "txn:238292",
    name: "Arthropleura",
    scientificName: "Arthropleura armata",
    era: "Paleozoic",
    description: "A giant land-dwelling relative of millipedes from the Carboniferous.",
    artwork: "arthropleura",
  },
  {
    slug: "cephalaspis",
    tid: "txn:259239",
    name: "Cephalaspis",
    scientificName: "Cephalaspis lyelli",
    era: "Paleozoic",
    description: "A jawless Devonian fish with a broad shield of bone over its head.",
    artwork: "cephalaspis",
  },
  {
    slug: "ankylosaurus",
    tid: "txn:52793",
    name: "Ankylosaurus",
    scientificName: "Ankylosaurus magniventris",
    era: "Mesozoic",
    description: "A Late Cretaceous plant eater with bony armor and a heavy tail club.",
    artwork: "ankylosaur",
  },
  {
    slug: "parasaurolophus",
    tid: "txn:63256",
    name: "Parasaurolophus",
    scientificName: "Parasaurolophus walkeri",
    era: "Mesozoic",
    description: "A duck-billed dinosaur with a long hollow crest sweeping back from its skull.",
    artwork: "parasaurolophus",
  },
  {
    slug: "allosaurus",
    tid: "txn:52962",
    name: "Allosaurus",
    scientificName: "Allosaurus fragilis",
    era: "Mesozoic",
    description: "A Jurassic predator with three clawed fingers on each hand.",
    artwork: "allosaurus",
  },
  {
    slug: "pteranodon",
    tid: "txn:52932",
    name: "Pteranodon",
    scientificName: "Pteranodon longiceps",
    era: "Mesozoic",
    description: "A toothless flying reptile that soared over a Cretaceous inland sea.",
    artwork: "pteranodon",
  },
  {
    slug: "plesiosaurus",
    tid: "txn:100059",
    name: "Plesiosaurus",
    scientificName: "Plesiosaurus dolichodeirus",
    era: "Mesozoic",
    description: "A long-necked marine reptile that swam with four flippers in Jurassic seas.",
    artwork: "plesiosaurus",
  },
  {
    slug: "woolly-rhino",
    tid: "txn:54846",
    name: "Woolly rhinoceros",
    scientificName: "Coelodonta antiquitatis",
    era: "Cenozoic",
    description: "A shaggy two-horned grazer of the Ice Age grasslands.",
    artwork: "woolly-rhino",
  },
  {
    slug: "megaloceros",
    tid: "txn:149393",
    name: "Irish elk",
    scientificName: "Megaloceros giganteus",
    era: "Cenozoic",
    description: "A giant deer whose males carried broad, spreading antlers.",
    artwork: "megaloceros",
  },
  {
    slug: "cave-bear",
    tid: "txn:90654",
    name: "Cave bear",
    scientificName: "Ursus spelaeus",
    era: "Cenozoic",
    description: "A large Ice Age bear known from bones preserved in European caves.",
    artwork: "cave-bear",
  },
  {
    slug: "steppe-bison",
    tid: "txn:52615",
    name: "Steppe bison",
    scientificName: "Bison priscus",
    era: "Cenozoic",
    description: "A long-horned bison that grazed across the northern grasslands.",
    artwork: "steppe-bison",
  },
  {
    slug: "giant-beaver",
    tid: "txn:44962",
    name: "Giant beaver",
    scientificName: "Castoroides ohioensis",
    era: "Cenozoic",
    description: "A large aquatic rodent from the wetlands of Ice Age North America.",
    artwork: "giant-beaver",
  },
  {
    slug: "thylacoleo",
    tid: "txn:166623",
    name: "Marsupial lion",
    scientificName: "Thylacoleo carnifex",
    era: "Cenozoic",
    description: "An Australian marsupial predator with powerful forelimbs and blade-like teeth.",
    artwork: "thylacoleo",
  },
  {
    slug: "diplodocus",
    tid: "txn:65917",
    name: "Diplodocus",
    scientificName: "Diplodocus carnegii",
    era: "Mesozoic",
    artwork: "diplodocus",
    description: "A Late Jurassic sauropod with a long neck and a whip-like tail.",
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
