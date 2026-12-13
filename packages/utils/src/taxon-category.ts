import type { TaxonCard } from "./pbdb.ts";
import { artworkFor, type SvgId } from "./silhouette.ts";

export const fossilCategories = [
  "all",
  "dinosaur",
  "invertebrate",
  "plant",
  "trace",
  "mammal",
  "marine",
  "bird",
  "pterosaur",
  "amphibian",
  "other",
] as const;

export type FossilCategory = (typeof fossilCategories)[number];

type TaxonClassification = Partial<Pick<TaxonCard, "tid" | "plantPart">> &
  Pick<
    TaxonCard,
    "tna" | "verifiedGroup" | "phylum" | "taxonClass" | "taxonOrder" | "taxonFamily" | "taxonFlags"
  >;

const mammalFamilies = new Set([
  "antilocapridae",
  "bovidae",
  "camelidae",
  "canidae",
  "cervidae",
  "cercopithecidae",
  "delphinidae",
  "elephantidae",
  "equidae",
  "felidae",
  "giraffidae",
  "hyaenidae",
  "hominidae",
  "hippopotamidae",
  "leporidae",
  "muridae",
  "mustelidae",
  "rhinocerotidae",
  "suidae",
  "tapiridae",
  "ursidae",
]);

const invertebratePhyla = new Set([
  "annelida",
  "arthropoda",
  "brachiopoda",
  "bryozoa",
  "cnidaria",
  "echinodermata",
  "hemichordata",
  "mollusca",
  "porifera",
]);

const plantGroups =
  /tracheophyta|bryophyta|spermatophyta|pteridophyta|lycopodiophyta|lycophyta|cycadophyta|angiospermae|plantae/;
const plantClasses =
  /algae|cycadopsida|equisetopsida|ginkgoopsida|magnoliopsida|pinopsida|polypodiopsida/;
const dinosaurGroups = /dinosauria|theropoda|sauropoda|ornithischia/;
const marineOrders =
  /cetacea|desmostylia|ichthyosauria|mosasauria|plesiosauria|sauropterygia|sirenia/;
const fishClasses = /actinopterygii|chondrichthyes|osteichthyes|sarcopterygii/;

function normalize(value: string | undefined): string {
  return value?.trim().toLowerCase() ?? "";
}

function categoryForArtwork(kind: SvgId): FossilCategory {
  if (["theropod", "sauropod", "ornithischian"].includes(kind)) return "dinosaur";
  if (["plant", "fern", "leaf"].includes(kind)) return "plant";
  if (
    [
      "invertebrate",
      "ostracod",
      "graptolite",
      "decapod",
      "ammonite",
      "cone-shell",
      "belemnite",
      "barnacle",
      "sea-cucumber",
      "stalked-echinoderm",
      "cap-shell",
      "spider",
      "bivalve",
      "gastropod",
      "brachiopod",
      "ant",
      "winged-insect",
      "insect",
      "bryozoan",
      "coral",
      "echinoid",
      "crinoid",
      "starfish",
      "sponge",
      "worm",
    ].includes(kind)
  )
    return "invertebrate";
  if (["horse", "deer", "bovid", "rhino", "pig", "rodent", "primate", "synapsid"].includes(kind))
    return "mammal";
  if (kind === "trace" || kind === "trail") return "trace";
  if (kind === "bird") return "bird";
  if (kind === "pterosaur") return "pterosaur";
  if (kind === "amphibian") return "amphibian";
  if (kind === "marine") return "marine";
  return "other";
}

export function taxonCategory(card: TaxonClassification): FossilCategory {
  const phylum = normalize(card.phylum);
  const taxonClass = normalize(card.taxonClass);
  const order = normalize(card.taxonOrder);
  const family = normalize(card.taxonFamily);
  const ranks = `${taxonClass} ${order}`;

  if (card.verifiedGroup || dinosaurGroups.test(ranks)) return "dinosaur";
  if (marineOrders.test(order)) return "marine";
  if (taxonClass === "pterosauria") return "pterosaur";
  if (taxonClass === "aves") return "bird";
  if (taxonClass === "amphibia") return "amphibian";
  if (plantGroups.test(phylum) || plantClasses.test(taxonClass)) return "plant";
  if (invertebratePhyla.has(phylum) || /bivalvia|cephalopoda|gastropoda/.test(taxonClass))
    return "invertebrate";
  if (taxonClass === "mammalia" || mammalFamilies.has(family)) return "mammal";
  if (fishClasses.test(taxonClass)) return "marine";
  if (/trace|ichn/.test(normalize(card.taxonFlags))) return "trace";

  const artwork = categoryForArtwork(artworkFor(card.tna, card));
  if (artwork !== "other") return artwork;

  // Broad PBDB ranks such as Chordata or Reptilia do not identify a fossil group.
  if (taxonClass || order || family) return "other";
  return artwork;
}
