import { expect, test } from "vite-plus/test";
import { spriteFor, artworkFor, silhouetteFor } from "../src/silhouette.ts";

test("specific leaf artwork survives broad plant classification and plankton are not dinosaurs", () => {
  expect(spriteFor("Pityophyllum nordenskioeldi", { phylum: "Pteridospermophyta" })).toBe("leaf");
  expect(artworkFor("Pseudoceratium", { phylum: "Dinozoa" })).toBe("microfossil");
});

test("plant ranks cover fossil stems without assuming every -phyton is a plant", () => {
  expect(spriteFor("Psilophyton princeps", { phylum: "Psilophytophyta" })).toBe("plant");
  expect(spriteFor("Spirophyton", {})).not.toBe("plant");
  expect(spriteFor("Spirophyton", { tid: "txn:83917" })).toBe("trail");
  expect(spriteFor("Krithodeophyton", { tid: "txn:417604" })).toBe("plant");
  expect(spriteFor("Symopteris lunzensis", {})).toBe("plant");
  expect(spriteFor("Symopteris", { phylum: "Arthropoda" })).not.toBe("plant");
  expect(spriteFor("Sample", { phylum: "Cyanobacteria" })).toBe("microfossil");
  expect(spriteFor("Gordonophyton", { phylum: "Cyanobacteria" })).not.toBe("plant");
});

test("reuse body plans only for diagnostic fossil ranks", () => {
  expect(spriteFor("Sample", { taxonClass: "Osteostraci" })).toBe("cephalaspis");
  expect(spriteFor("Sample", { taxonClass: "Eurypterida" })).toBe("eurypterus");
  expect(spriteFor("Sample", { taxonClass: "Myriapoda" })).toBe("arthropleura");
  expect(spriteFor("Sample", { taxonClass: "Cyclostomi", taxonOrder: "Conodontophorida" })).toBe(
    "conodont",
  );
  expect(spriteFor("Sample", { taxonClass: "Tentaculita", taxonOrder: "Microconchida" })).not.toBe(
    "cone-shell",
  );
});

test("distinct shell and arachnid forms keep separate artwork", () => {
  expect(spriteFor("Sample", { taxonClass: "Scaphopoda" })).toBe("cone-shell");
  expect(spriteFor("Sample", { taxonOrder: "Helcionellida" })).toBe("cap-shell");
  expect(spriteFor("Sample", { taxonClass: "Arachnida", taxonOrder: "Araneae" })).toBe("spider");
  expect(spriteFor("Sample", { taxonClass: "Arachnida", taxonOrder: "Scorpiones" })).toBe(
    "fallback",
  );
});

test("shared invertebrate sprites follow diagnostic ranks", () => {
  expect(spriteFor("Example", { taxonClass: "Ostracoda" })).toBe("ostracod");
  expect(spriteFor("Example", { taxonOrder: "Graptoloidea" })).toBe("graptolite");
  expect(spriteFor("Example", { phylum: "Arthropoda", taxonOrder: "Decapoda" })).toBe("decapod");
  expect(spriteFor("Example", { phylum: "Arthropoda", taxonClass: "Malacostraca" })).toBe(
    "fallback",
  );
  expect(spriteFor("Example", { phylum: "Mollusca", taxonOrder: "Nautilida" })).toBe("ammonite");
});

test("diagnostic fossil orders reuse shared silhouettes without guessing from broad classes", () => {
  const arthropod = { phylum: "Arthropoda", taxonClass: "Artiopoda" };
  expect(spriteFor("Ptychagnostus", { ...arthropod, taxonOrder: "Agnostida" })).toBe(
    "invertebrate",
  );
  expect(spriteFor("Sample", arthropod)).toBe("fallback");
  expect(spriteFor("Cowiella", { phylum: "Priapulida" })).toBe("worm");
  const cephalopod = { phylum: "Mollusca", taxonClass: "Cephalopoda" };
  for (const taxonOrder of ["Ceratitida", "Lytoceratida"])
    expect(spriteFor("Sample", { ...cephalopod, taxonOrder })).toBe("ammonite");
  expect(spriteFor("Sample", { ...cephalopod, taxonOrder: "Belemnitida" })).toBe("belemnite");
  expect(spriteFor("Sample", cephalopod)).toBe("fallback");
});

test("specific marine groups stay distinct from unidentified echinoderms and crustaceans", () => {
  const base = { phylum: "Echinodermata" };
  expect(spriteFor("Sample", base)).toBe("fallback");
  expect(spriteFor("Sample", { ...base, taxonClass: "Holothuroidea" })).toBe("sea-cucumber");
  expect(spriteFor("Sample", { ...base, taxonOrder: "Rhombifera" })).toBe("stalked-echinoderm");
  expect(spriteFor("Sample", { taxonOrder: "Balanomorpha" })).toBe("barnacle");
  expect(spriteFor("Sample", { taxonClass: "Thecostraca" })).toBe("fallback");
});

test("algae use the plant group and tapered shells stay distinct from spirals", () => {
  for (const phylum of ["Chlorophyta", "Rhodophyta", "Charophyta", "Magnoliophyta"])
    expect(spriteFor("Sample", { phylum })).toBe("plant");
  expect(spriteFor("Sample", { phylum: "Hyolitha" })).toBe("cone-shell");
  expect(spriteFor("Sample", { phylum: "Cyanobacteria" })).not.toBe("plant");
  expect(spriteFor("Eisenackitina", { taxonClass: "Rhizopodea" })).toBe("microfossil");
  expect(spriteFor("Dibolisporites sp.", {})).toBe("microfossil");
  expect(spriteFor("Example sporites", {})).toBe("fallback");
  expect(spriteFor("Adelophthalmus", { taxonOrder: "Eurypterida" })).toBe("eurypterus");
});

test("higher ranks cover fossil groups without matching individual genus names", () => {
  expect(spriteFor("Sample", { phylum: "Coniferophyta" })).toBe("plant");
  expect(spriteFor("Sample", { taxonClass: "Placodermi" })).toBe("marine");
  expect(
    spriteFor("Sample", {
      phylum: "Mollusca",
      taxonClass: "Cephalopoda",
      taxonOrder: "Goniatitida",
    }),
  ).toBe("ammonite");
  expect(
    spriteFor("Sample", {
      phylum: "Mollusca",
      taxonClass: "Cephalopoda",
      taxonOrder: "Orthocerida",
    }),
  ).toBe("cone-shell");
});

test("Russian Paleozoic plants use shared leaf and plant artwork", () => {
  expect(spriteFor("Rufloria", { phylum: "Peltaspermophyta", taxonOrder: "Vojnovskyales" })).toBe(
    "leaf",
  );
  expect(spriteFor("Samaropsis", { phylum: "Gymnospermae", taxonOrder: "Coniferales" })).toBe(
    "leaf",
  );
  expect(spriteFor("Paracalamites", { phylum: "Sphenophyta", taxonClass: "Sphenopsida" })).toBe(
    "plant",
  );
});

test("insects share broad silhouettes but ant families override winged orders", () => {
  const insect = { phylum: "Arthropoda", taxonClass: "Insecta" };
  for (const taxonOrder of ["Trichoptera", "Diptera", "Hymenoptera"]) {
    expect(spriteFor("Example", { ...insect, taxonOrder })).toBe("winged-insect");
  }
  expect(
    spriteFor("Lasius schiefferdeckeri", {
      ...insect,
      taxonOrder: "Hymenoptera",
      taxonFamily: "Formicidae",
    }),
  ).toBe("ant");
  expect(spriteFor("Example", insect)).toBe("insect");
});

test("specific birds and trace fossils retain their artwork within dinosaur clades", () => {
  expect(artworkFor("Aves", { taxonClass: "Aves", verifiedGroup: "theropod" })).toBe("bird");
  expect(artworkFor("Grallator", { verifiedGroup: "theropod" })).toBe("trace");
  expect(silhouetteFor("Nautilus", { phylum: "Mollusca", taxonClass: "Cephalopoda" })).toBe(
    "fallback",
  );
});

test("silhouetteFor pins order", () => {
  expect(silhouetteFor("Pterodactylus")).toBe("pterosaur");
  expect(silhouetteFor("Tyrannosaurus rex")).toBe("theropod");
  expect(silhouetteFor("Saurichthys")).toBe("marine");
  expect(silhouetteFor("Sauropoda")).toBe("sauropod");
  expect(silhouetteFor("Dinosauria")).toBe("fallback");
  expect(silhouetteFor("Stegosaurus")).toBe("ornithischian");
  expect(silhouetteFor("Podozamites")).toBe("leaf");
  expect(silhouetteFor("Brontopodus")).toBe("trace");
  expect(silhouetteFor("Aves")).toBe("bird");
  expect(silhouetteFor("Koreanaornis hamanensis")).toBe("bird");
  expect(silhouetteFor("Trigonioides")).toBe("bivalve");
  expect(silhouetteFor("Mystery animal")).toBe("fallback");
});

test("shells and plant organs receive distinct specimen art", () => {
  expect(silhouetteFor("Ammonoidea")).toBe("ammonite");
  expect(silhouetteFor("Gastropoda")).toBe("gastropod");
  expect(silhouetteFor("Inoceramus virgatus")).toBe("bivalve");
  expect(silhouetteFor("Cladophlebis")).toBe("fern");
  expect(silhouetteFor("Nilsonia")).toBe("leaf");
  expect(silhouetteFor("Mystery animal")).toBe("fallback");
});

test("taxonomy fills groups the name keywords miss", () => {
  expect(silhouetteFor("Cardium", { phylum: "Mollusca", taxonClass: "Bivalvia" })).toBe("bivalve");
  expect(silhouetteFor("Rissoa", { phylum: "Mollusca", taxonClass: "Gastropoda" })).toBe(
    "gastropod",
  );
  expect(silhouetteFor("Terebratula", { phylum: "Brachiopoda" })).toBe("brachiopod");
  expect(silhouetteFor("Carcharodon", { phylum: "Chordata", taxonClass: "Chondrichthyes" })).toBe(
    "marine",
  );
  expect(silhouetteFor("Equus", { phylum: "Chordata", taxonClass: "Mammalia" })).toBe("synapsid");
  expect(
    silhouetteFor("Mysticeti", {
      phylum: "Chordata",
      taxonClass: "Mammalia",
      taxonOrder: "Cetacea",
    }),
  ).toBe("marine");
  expect(silhouetteFor("Rana", { phylum: "Chordata", taxonClass: "Amphibia" })).toBe("amphibian");
  expect(silhouetteFor("Pinus", { phylum: "Spermatophyta", taxonClass: "Pinopsida" })).toBe("leaf");
  expect(silhouetteFor("Grallator", { phylum: "Chordata", taxonClass: "Reptilia" })).toBe("trace");
});

test("verified lower ranks select specific bird and primate silhouettes", () => {
  expect(
    silhouetteFor("Numida meleagris", {
      phylum: "Chordata",
      taxonClass: "Reptilia",
      taxonOrder: "Galliformes",
      taxonFamily: "Numididae",
    }),
  ).toBe("bird");
  expect(
    silhouetteFor("Macaca", {
      phylum: "Chordata",
      taxonClass: "Mammalia",
      taxonFamily: "Cercopithecidae",
    }),
  ).toBe("primate");
});

test("specific plant orders override broad or conflicting class values", () => {
  expect(
    silhouetteFor("Equisetites", {
      phylum: "Pteridophyta",
      taxonClass: "Polypodiopsida",
      taxonOrder: "Equisetales",
    }),
  ).toBe("plant");
  expect(
    silhouetteFor("Neuropteridium", { phylum: "Pteridophyta", taxonClass: "Pteropsida" }),
  ).toBe("fern");
  expect(silhouetteFor("Ginkgo", { taxonOrder: "Ginkgoales" })).toBe("leaf");
});

test("generic trilobite art is not reused for unrelated invertebrate phyla", () => {
  expect(silhouetteFor("Trilobita", { phylum: "Arthropoda", taxonClass: "Trilobita" })).toBe(
    "invertebrate",
  );
  expect(silhouetteFor("Echinoidea", { phylum: "Echinodermata", taxonClass: "Echinoidea" })).toBe(
    "echinoid",
  );
  expect(silhouetteFor("Isocrinus", { phylum: "Echinodermata", taxonClass: "Crinoidea" })).toBe(
    "crinoid",
  );
  expect(silhouetteFor("Asteroidea", { phylum: "Echinodermata", taxonClass: "Asteroidea" })).toBe(
    "starfish",
  );
  expect(silhouetteFor("Pustulopora", { phylum: "Bryozoa" })).toBe("bryozoan");
  expect(silhouetteFor("Coral", { phylum: "Cnidaria", taxonClass: "Anthozoa" })).toBe("coral");
  expect(silhouetteFor("Sponge", { phylum: "Porifera" })).toBe("sponge");
  expect(silhouetteFor("Unknown arthropod", { phylum: "Arthropoda" })).toBe("fallback");
});

test("reptile artwork follows specific PBDB orders before broad class", () => {
  const reptile = { phylum: "Chordata", taxonClass: "Reptilia" };
  expect(silhouetteFor("Crocodylia", { ...reptile, taxonOrder: "Crocodylia" })).toBe("crocodile");
  expect(silhouetteFor("Aldabrachelys", { ...reptile, taxonOrder: "Testudines" })).toBe("turtle");
  expect(silhouetteFor("Varanus", { ...reptile, taxonOrder: "Squamata" })).toBe("reptile");
  expect(silhouetteFor("Unclassified Reptilia", reptile)).toBe("reptile");
});

test("mammal artwork follows verified family and order", () => {
  const mammal = { phylum: "Chordata", taxonClass: "Mammalia" };
  expect(silhouetteFor("Hipparion", { ...mammal, taxonFamily: "Equidae" })).toBe("horse");
  expect(silhouetteFor("Cervus", { ...mammal, taxonFamily: "Cervidae" })).toBe("deer");
  expect(silhouetteFor("Gazella", { ...mammal, taxonFamily: "Bovidae" })).toBe("bovid");
  expect(silhouetteFor("Rhinoceros", { ...mammal, taxonFamily: "Rhinocerotidae" })).toBe("rhino");
  expect(silhouetteFor("Sus", { ...mammal, taxonFamily: "Suidae" })).toBe("pig");
  expect(silhouetteFor("Hystrix", { ...mammal, taxonOrder: "Rodentia" })).toBe("rodent");
  expect(silhouetteFor("Macaca", { ...mammal, taxonOrder: "Primates" })).toBe("primate");
  expect(silhouetteFor("Unknown mammal", mammal)).toBe("synapsid");
});

test("specific PBDB family and dinosaur clade ranks select matching existing art", () => {
  expect(silhouetteFor("Hipparion", { taxonFamily: "Equidae" })).toBe("horse");
  expect(silhouetteFor("Cervus", { taxonFamily: "Cervidae" })).toBe("deer");
  expect(silhouetteFor("Gazella", { taxonFamily: "Bovidae" })).toBe("bovid");
  expect(silhouetteFor("Sus scrofa", { taxonFamily: "Suidae" })).toBe("pig");

  const reptile = { phylum: "Chordata", taxonClass: "Reptilia" };
  expect(silhouetteFor("Unfamiliar species", { ...reptile, taxonOrder: "Theropoda" })).toBe(
    "theropod",
  );
  expect(silhouetteFor("Unfamiliar species", { ...reptile, taxonOrder: "Sauropoda" })).toBe(
    "sauropod",
  );
  expect(silhouetteFor("Unfamiliar species", { ...reptile, taxonOrder: "Ornithischia" })).toBe(
    "ornithischian",
  );
  expect(silhouetteFor("Dinosauria", { ...reptile })).toBe("fallback");
});

test("pterosaur name fallback avoids unrelated ptero genera", () => {
  expect(silhouetteFor("Pterodactylus")).toBe("pterosaur");
  expect(silhouetteFor("Pterophyllum")).toBe("fallback");
  expect(silhouetteFor("Pterophyllum", { phylum: "Tracheophyta", taxonClass: "Cycadopsida" })).toBe(
    "leaf",
  );
});

test("PBDB class and order fields cover dinosaur and plant labels seen in live records", () => {
  expect(silhouetteFor("Unfamiliar species", { taxonClass: "Theropoda" })).toBe("theropod");
  expect(silhouetteFor("Unfamiliar species", { taxonClass: "Ornithischia" })).toBe("ornithischian");
  expect(silhouetteFor("Unfamiliar species", { taxonClass: "Saurischia" })).toBe("fallback");

  expect(silhouetteFor("Angiospermae", { phylum: "Angiospermae" })).toBe("plant");
  expect(silhouetteFor("Cycadophyta", { phylum: "Cycadophyta", taxonClass: "Cycadopsida" })).toBe(
    "leaf",
  );
  expect(silhouetteFor("Lycophyta", { phylum: "Lycophyta" })).toBe("plant");
  expect(silhouetteFor("Polypodiopsida", { taxonClass: "Polypodiopsida" })).toBe("fern");
  expect(silhouetteFor("Algae", { taxonClass: "Algae" })).toBe("plant");
});

test("specific artwork survives broad verified groups and respects trace evidence", () => {
  expect(spriteFor("Balaenoptera edeni", { taxonOrder: "Cetacea" })).toBe("whale");
  expect(spriteFor("Triceratops horridus", { verifiedGroup: "ornithischian" })).toBe("ceratopsian");
  expect(spriteFor("Stegosaurus", { verifiedGroup: "ornithischian" })).toBe("stegosaur");
  expect(spriteFor("Unknown", { taxonFamily: "Dromaeosauridae", verifiedGroup: "theropod" })).toBe(
    "raptor",
  );
  expect(spriteFor("Grallator", { taxonFamily: "Dromaeosauridae" })).toBe("trace");
  expect(spriteFor("Mammuthus primigenius", { taxonClass: "Mammalia" })).toBe("mammoth");
});

test("microfossils use diagnostic names or PBDB ranks without guessing unknown records", () => {
  expect(spriteFor("Dapsilodus mutatus", {})).toBe("conodont");
  expect(spriteFor("Scabbardella altipes", {})).toBe("conodont");
  expect(spriteFor("Eptingium manfredi", {})).toBe("radiolarian");
  expect(spriteFor("Archaeosemantis", { phylum: "Radiozoa" })).toBe("radiolarian-frame");
  expect(spriteFor("Trochammina indica", { phylum: "Foraminifera" })).toBe("trochammina");
  expect(spriteFor("Elphidium", {})).toBe("foram");
  expect(spriteFor("Ammonia", { phylum: "Foraminifera" })).toBe("foram");
  expect(spriteFor("Cymbella", { taxonClass: "Bacillariophyceae" })).toBe("diatom");
  expect(spriteFor("Unidentified", {})).toBe("fallback");
});
