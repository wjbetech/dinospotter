import { iconEvidence } from "./icon-evidence.ts";

const sparseTaxa = new Map(
  Object.entries(iconEvidence).flatMap(([kind, ids]) =>
    ids.map((id) => [id, kind as keyof typeof iconEvidence] as const),
  ),
);

export type SvgId =
  | "microfossil"
  | "trail"
  | "diplodocus"
  | "anomalocaris"
  | "opabinia"
  | "eurypterus"
  | "elrathia"
  | "arthropleura"
  | "cephalaspis"
  | "parasaurolophus"
  | "allosaurus"
  | "pteranodon"
  | "plesiosaurus"
  | "woolly-rhino"
  | "megaloceros"
  | "cave-bear"
  | "steppe-bison"
  | "giant-beaver"
  | "thylacoleo"
  | "ceratopsian"
  | "ankylosaur"
  | "stegosaur"
  | "raptor"
  | "mammoth"
  | "smilodon"
  | "sloth"
  | "glyptodon"
  | "dimetrodon"
  | "shark"
  | "plesiosaur"
  | "dolphin"
  | "whale"
  | "dunkleosteus"
  | "tiktaalik"
  | "hallucigenia"
  | "theropod"
  | "sauropod"
  | "ornithischian"
  | "pterosaur"
  | "marine"
  | "synapsid"
  | "horse"
  | "deer"
  | "bovid"
  | "rhino"
  | "pig"
  | "rodent"
  | "primate"
  | "amphibian"
  | "plant"
  | "trace"
  | "bird"
  | "ammonite"
  | "cone-shell"
  | "belemnite"
  | "barnacle"
  | "sea-cucumber"
  | "stalked-echinoderm"
  | "cap-shell"
  | "spider"
  | "bivalve"
  | "gastropod"
  | "fern"
  | "leaf"
  | "invertebrate"
  | "ostracod"
  | "graptolite"
  | "decapod"
  | "ant"
  | "winged-insect"
  | "insect"
  | "brachiopod"
  | "bryozoan"
  | "coral"
  | "echinoid"
  | "crinoid"
  | "starfish"
  | "sponge"
  | "worm"
  | "reptile"
  | "turtle"
  | "crocodile"
  | "conodont"
  | "radiolarian"
  | "radiolarian-frame"
  | "foram"
  | "trochammina"
  | "diatom"
  | "fallback";

export interface TaxonHints {
  tid?: string;
  plantPart?: string;
  phylum?: string;
  taxonClass?: string;
  taxonOrder?: string;
  taxonFamily?: string;
}

const MAMMAL_FAMILY_ART: Record<string, SvgId> = {
  equidae: "horse",
  cervidae: "deer",
  bovidae: "bovid",
  rhinocerotidae: "rhino",
  suidae: "pig",
};

const PRIMATE_FAMILIES = new Set([
  "cebidae",
  "cercopithecidae",
  "cheirogaleidae",
  "daubentoniidae",
  "hominidae",
  "hylobatidae",
  "indriidae",
  "lemuridae",
  "lorisidae",
  "tarsiidae",
]);

const BIRD_ORDERS = new Set([
  "aepyornithiformes",
  "anseriformes",
  "apodiformes",
  "accipitriformes",
  "charadriiformes",
  "ciconiiformes",
  "columbiformes",
  "coraciiformes",
  "cuculiformes",
  "falconiformes",
  "galliformes",
  "gruiformes",
  "passeriformes",
  "pelecaniformes",
  "psittaciformes",
  "sphenisciformes",
  "strigiformes",
]);

const FERN_ORDERS = new Set(["filicales", "polypodiales", "pteridales"]);
const LEAF_ORDERS = new Set(["cycadales", "ginkgoales", "pinales", "coniferales", "vojnovskyales"]);

// Keep rendering detail separate from the broader groups used to select callouts.
const genusArt = new Map<string, SvgId>(
  Object.entries({
    dapsilodus: "conodont",
    scabbardella: "conodont",
    eptingium: "radiolarian",
    archaeosemantis: "radiolarian-frame",
    trochammina: "trochammina",
    elphidium: "foram",
    triceratops: "ceratopsian",
    styracosaurus: "ceratopsian",
    protoceratops: "ceratopsian",
    stegosaurus: "stegosaur",
    kentrosaurus: "stegosaur",
    ankylosaurus: "ankylosaur",
    euoplocephalus: "ankylosaur",
    velociraptor: "raptor",
    deinonychus: "raptor",
    mammuthus: "mammoth",
    smilodon: "smilodon",
    megatherium: "sloth",
    glyptodon: "glyptodon",
    dimetrodon: "dimetrodon",
    hallucigenia: "hallucigenia",
    dunkleosteus: "dunkleosteus",
    tiktaalik: "tiktaalik",
    plesiosaurus: "plesiosaur",
    elasmosaurus: "plesiosaur",
    otodus: "shark",
    carcharodon: "shark",
    delphinus: "dolphin",
    balaenoptera: "whale",
    cetacea: "whale",
    tyrannosaurus: "theropod",
    brachiosaurus: "sauropod",
  } as const),
);
const familyArt = new Map<string, SvgId>([
  ["ceratopsidae", "ceratopsian"],
  ["stegosauridae", "stegosaur"],
  ["ankylosauridae", "ankylosaur"],
  ["dromaeosauridae", "raptor"],
  ["delphinidae", "dolphin"],
  ["balaenopteridae", "whale"],
  ["plesiosauridae", "plesiosaur"],
  ["elasmosauridae", "plesiosaur"],
  ["lamnidae", "shark"],
  ["otodontidae", "shark"],
  ["carcharhinidae", "shark"],
]);
export function artworkFor(
  taxonName: string,
  hints: TaxonHints & { verifiedGroup?: "theropod" | "sauropod" | "ornithischian" },
): SvgId {
  const kind = silhouetteFor(taxonName, hints);
  if (kind === "trace" || kind === "bird") return kind;
  return hints.verifiedGroup ?? kind;
}

export function spriteFor(
  taxonName: string,
  hints: TaxonHints & { verifiedGroup?: "theropod" | "sauropod" | "ornithischian" },
): SvgId {
  const kind = artworkFor(taxonName, hints);
  if (kind === "trace" || kind === "bird") return kind;
  const genus = taxonName.trim().toLowerCase().split(/\s+/)[0]!;
  const order = hints.taxonOrder?.trim().toLowerCase();
  const specific =
    genusArt.get(genus) ?? familyArt.get(hints.taxonFamily?.trim().toLowerCase() ?? "");
  if (specific) return specific;
  const phylum = hints.phylum?.trim().toLowerCase();
  const klass = hints.taxonClass?.trim().toLowerCase();
  if (klass === "conodonta" || order === "conodontophorida") return "conodont";
  if (klass === "osteostraci") return "cephalaspis";
  if (klass === "eurypterida" || order === "eurypterida") return "eurypterus";
  if (klass === "myriapoda") return "arthropleura";
  if (
    klass === "bacillariophyceae" ||
    klass === "mediophyceae" ||
    hints.taxonFamily?.toLowerCase() === "biddulphiaceae"
  )
    return "diatom";
  // Shared microscopic forms. Do not infer a particular organism from a cell outline.
  if (
    ((klass === "rhizopodea" || phylum === "rhizopodea") && /(?:chitina|kitina)$/.test(genus)) ||
    (kind === "fallback" &&
      !phylum &&
      !klass &&
      !order &&
      !hints.taxonFamily &&
      /^[a-z]+(?:sporites|triletes|spora)$/.test(genus))
  )
    return "microfossil";
  if (phylum === "foraminifera" || order === "foraminifera") return "foram";
  if (phylum === "radiolaria" || phylum === "radiozoa" || klass === "polycystinea")
    return "radiolarian";
  if (order === "cetacea" || order === "mysticeti") return "whale";
  if (order === "plesiosauria") return "plesiosaur";
  if (order === "lamniformes" || order === "carcharhiniformes") return "shark";
  return kind;
}

export function silhouetteFor(taxonName: string, hints?: TaxonHints): SvgId {
  const phylum = (hints?.phylum ?? "").trim().toLowerCase();
  const klass = (hints?.taxonClass ?? "").trim().toLowerCase();
  const order = (hints?.taxonOrder ?? "").trim().toLowerCase();
  const family = (hints?.taxonFamily ?? "").trim().toLowerCase();
  const name = taxonName.toLowerCase();
  // Prevent incidental matches such as "cerat" in Pseudoceratium.
  if (["cyanobacteria", "dinozoa", "haptophyta", "ciliophora", "chrysophyceae"].includes(phylum))
    return "microfossil";
  if (/^pityophyllum(?:\s|$)/.test(name)) return "leaf";

  // Trace taxa describe evidence of an animal, rather than the animal itself.
  if (
    /ichn|track|footprint|brontopodus|caririchnium|grallator|anomoepus|anchisauripus|kayentapus/.test(
      name,
    )
  )
    return "trace";

  // PBDB's lowest populated ranks can be more diagnostic than a broad or
  // occasionally inconsistent class value (for example, Galliformes under
  // Reptilia in one live occurrence sample).
  if (BIRD_ORDERS.has(order)) return "bird";
  if (PRIMATE_FAMILIES.has(family)) return "primate";
  if (family === "formicidae") return "ant";
  if (["diptera", "trichoptera", "hymenoptera", "odonata", "lepidoptera"].includes(order))
    return "winged-insect";
  if (klass === "insecta" || order === "coleoptera") return "insect";

  // These families are diagnostic even when PBDB omits a higher rank.
  const familyArt = MAMMAL_FAMILY_ART[family];
  if (familyArt) return familyArt;

  // PBDB can put these clades in class or order fields depending on the taxon.
  const dinosaurArt: Record<string, SvgId> = {
    theropoda: "theropod",
    sauropoda: "sauropod",
    ornithischia: "ornithischian",
  };
  const cladeArt = dinosaurArt[klass] ?? dinosaurArt[order];
  if (cladeArt) return cladeArt;
  if (order === "pterosauria" || klass === "pterosauria") return "pterosaur";
  if (/sauropterygia|plesiosauria|ichthyosauria|mosasauria/.test(order)) return "marine";
  if (order === "rodentia") return "rodent";
  if (order === "primates") return "primate";

  // More specific plant orders take priority over inconsistent higher ranks.
  if (order === "equisetales") return "plant";
  if (FERN_ORDERS.has(order) || /polypodiopsida|pteropsida|filicopsida/.test(klass)) return "fern";
  if (LEAF_ORDERS.has(order) || /cycadopsida|ginkgoopsida|pinopsida|magnoliopsida/.test(klass))
    return "leaf";
  if (
    /equisetopsida|sphenopsida/.test(klass) ||
    ["sphenophyta", "gymnospermae", "peltaspermophyta"].includes(phylum)
  )
    return "plant";
  if (
    klass === "algae" ||
    [
      "rhodophyta",
      "chlorophyta",
      "charophyta",
      "coniferophyta",
      "ginkgophyta",
      "magnoliophyta",
      "psilophytophyta",
      "lycopodophyta",
      "pteridospermophyta",
      "marchantiophyta",
      "cycadeoideophyta",
      "equisetophyta",
      "zosterophyllophyta",
      "aneurophytophyta",
      "progymnospermophyta",
      "isoetophyta",
      "gnetophyta",
      "anthocerophyta",
    ].includes(phylum)
  )
    return "plant";
  if (
    phylum === "hyolitha" ||
    klass === "scaphopoda" ||
    [
      "orthocerida",
      "pseudorthocerida",
      "endocerida",
      "tentaculitida",
      "actinocerida",
      "bactritida",
      "dissidocerida",
      "nowakiida",
      "homoctenida",
      "volynitida",
      "conulariida",
    ].includes(order) ||
    (klass === "tentaculita" && family === "styliolinidae")
  )
    return "cone-shell";
  if (klass === "ostracoda") return "ostracod";
  if (order === "belemnitida") return "belemnite";
  if (order === "balanomorpha") return "barnacle";
  if (klass === "tergomya" || order === "helcionellida" || order === "patellogastropoda")
    return "cap-shell";
  if (order === "araneae" || order === "trigonotarbida") return "spider";
  if (
    order === "graptoloidea" ||
    klass === "graptolithina" ||
    (klass === "pterobranchia" && order === "dendroidea")
  )
    return "graptolite";
  if (order === "decapoda" && phylum === "arthropoda") return "decapod";
  // The spiral sprite represents a coiled shell, including coiled nautiloids.
  if (
    [
      "nautilida",
      "tarphycerida",
      "barrandeocerida",
      "clymeniida",
      "goniatitida",
      "agoniatitida",
      "prolecanitida",
      "phylloceratida",
      "ceratitida",
      "lytoceratida",
    ].includes(order)
  )
    return "ammonite";
  if (["placodermi", "acanthodii", "pteraspidomorpha", "thelodonti"].includes(klass))
    return "marine";

  if (phylum === "mollusca") {
    if (klass === "bivalvia" || klass === "rostroconchia") return "bivalve";
    if (klass === "gastropoda") return "gastropod";
    if (klass === "cephalopoda") {
      if (/ammon|lithacocer|franconit|usselicer|turrilit/.test(name) || /ammon/.test(order))
        return "ammonite";
      return "fallback";
    }
  }
  if (phylum === "brachiopoda") return "brachiopod";
  if (phylum === "bryozoa") return "bryozoan";
  if (phylum === "porifera") return "sponge";
  if (
    [
      "annelida",
      "priapulida",
      "nematoda",
      "nematomorpha",
      "platyhelminthes",
      "chaetognatha",
    ].includes(phylum)
  )
    return "worm";
  if (klass === "hydrozoa" && ["milleporina", "stylasterina"].includes(order)) return "coral";
  if (phylum === "cnidaria" && (klass === "anthozoa" || /rugosa|tabulata|scleractinia/.test(order)))
    return "coral";
  if (phylum === "echinodermata") {
    if (klass === "holothuroidea") return "sea-cucumber";
    if (klass === "blastoidea" || order === "rhombifera") return "stalked-echinoderm";
    if (klass === "echinoidea") return "echinoid";
    if (klass === "crinoidea" || klass === "eocrinoidea") return "crinoid";
    if (klass === "asteroidea" || klass === "ophiuroidea") return "starfish";
    return "fallback";
  }
  // The existing invertebrate sprite is a trilobite. Keep it for trilobites
  // instead of reusing it for unrelated arthropods, corals, or brachiopods.
  if (
    phylum === "arthropoda" &&
    (klass === "trilobita" || order === "agnostida" || /trilobit/.test(name))
  )
    return "invertebrate";
  if (
    /tracheophyta|bryophyta|spermatophyta|pteridophyta|lycopodiophyta|lycophyta|cycadophyta|angiospermae/.test(
      phylum,
    )
  )
    return "plant";
  if (phylum === "chordata") {
    if (klass === "aves") return "bird";
    if (klass === "amphibia") return "amphibian";
    if (/chondrichthyes|actinopterygii|sarcopterygii|osteichthyes/.test(klass)) return "marine";
    if (/mammalia|synapsida/.test(klass)) {
      return /cetacea|sirenia|desmostylia/.test(order) ? "marine" : "synapsid";
    }
    if (klass === "reptilia") {
      if (name === "dinosauria") return "fallback";
      if (/pterosauria/.test(order)) return "pterosaur";
      if (/sauropterygia|plesiosauria|ichthyosauria|mosasauria/.test(order)) return "marine";
      if (/crocodylia|crocodilia/.test(order)) return "crocodile";
      if (/testudines|chelonia/.test(order)) return "turtle";
      if (/squamata|sauria/.test(order)) return "reptile";
      return "reptile";
    }
  }

  if (!phylum && !klass && hints?.plantPart) return hints.plantPart === "leaf" ? "leaf" : "plant";
  if (/ammon|lithacocer|franconit|usselicer|turrilit/.test(name)) return "ammonite";
  if (/gastropod/.test(name)) return "gastropod";
  if (
    /trigonioides|bivalv|inoceram|gnesioceram|limopsis|astarte|pinna|cuspidaria|palaeoneilo|camptonectes|pseudolimea|grammatodon|buchia|nuculana|septocardia|cymbophora/.test(
      name,
    )
  )
    return "bivalve";
  if (/cladophlebis|dictyophyllum|fern|phlebopteris|coniopteris/.test(name)) return "fern";
  if (/podozamites|nilsonia|pagiophyllum|pityophyllum|brachyphyllum|ctenis|otozamites/.test(name))
    return "leaf";
  if (/podozamites|cladophlebis|dictyophyllum|fern|plant|flora/.test(name)) return "plant";
  if (/\baves\b|ornis|bird|avian/.test(name)) return "bird";
  if (
    /trigonioides|bivalv|ammon|mollusk|trilobite|inoceram|gnesioceram|limopsis|astarte|gastropod|pinna|cuspidaria|palaeoneilo|camptonectes|pseudolimea|isocrania|orbiculiforma|grammatodon|turrilit|franconit|usselicer|lithacocer/.test(
      name,
    )
  )
    return "invertebrate";
  if (/pterosaur|pteranodon|pterodactyl|dimorphodon|quetzalcoatlus|rhamphorhynchus/.test(name))
    return "pterosaur";
  if (/saurichthys|ichthy|mosa|plesio/.test(name)) return "marine";
  if (
    /cerat|hadro|steg|ankyl|ornithopod|iguanodon|triceratops|parasaurolophus|edmontosaurus|pachycephalosaurus/.test(
      name,
    )
  )
    return "ornithischian";
  if (/therapsid|synap|dimetrodon/.test(name)) return "synapsid";
  if (name.includes("amphib")) return "amphibian";
  if (
    /sauropod|titanosaur|diplodoc|brachiosaur|apatosaur|brontosaur|camarasaurus|argentinosaurus/.test(
      name,
    )
  )
    return "sauropod";
  if (
    /theropod|raptor|allosaur|dromaeosaur|tyrannosaur|spinosaurus|carnotaurus|giganotosaurus|coelophysis/.test(
      name,
    )
  )
    return "theropod";

  // A suffix alone is unsafe (e.g. Spirophyton is an ichnofossil).
  if (!phylum && !klass && !order && !family) {
    const evidence = sparseTaxa.get(hints?.tid ?? "");
    if (evidence) return evidence;
    const genus = name.trim().split(/\s+/)[0]!;
    if (/^[a-z]+pteris$/.test(genus)) return "plant";
  }
  return "fallback";
}
