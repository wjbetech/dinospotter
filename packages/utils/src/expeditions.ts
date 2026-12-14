import type { LifeEra } from "./prehistoric-life.ts";

export interface ExpeditionStop {
  taxonSlug: string;
  occurrenceId: string;
  place: string;
  formation: string;
  age: string;
  story: string;
  interpretationUrl: string;
  interpretationLabel: string;
  mapNote?: string;
}

export interface PrehistoricExpedition {
  id: string;
  era: LifeEra;
  title: string;
  subtitle: string;
  introduction: string;
  stops: readonly ExpeditionStop[];
}

// The first trip uses occurrence IDs verified against current PBDB records
// and the matching curated taxon IDs in prehistoric-life.ts.
export const PREHISTORIC_EXPEDITIONS: readonly PrehistoricExpedition[] = [
  {
    id: "cambrian-seas",
    era: "Paleozoic",
    title: "A field trip through Cambrian seas",
    subtitle: "Four fossils · two formations · one changing ocean",
    introduction:
      "Meet four animals recorded in Cambrian rocks from western North America. Three come from the Burgess Shale in British Columbia; the last takes us to Utah’s Wheeler Shale. The map follows recorded fossil collections at modern coordinates, not ancient shorelines or complete animal ranges.",
    stops: [
      {
        taxonSlug: "hallucigenia",
        occurrenceId: "occ:801004",
        place: "Walcott Quarry area, British Columbia",
        formation: "Burgess Shale · Delamaran",
        age: "509.7–505.3 million years ago",
        story:
          "Rows of spines may have helped Hallucigenia defend itself. The Royal Ontario Museum treats that role as a possibility, a good reminder that fossil behavior is inferred from evidence rather than observed directly.",
        interpretationUrl:
          "https://burgess-shale.rom.on.ca/science/the-burgess-shale/the-fossils/ecological-significance/",
        interpretationLabel: "Royal Ontario Museum · Burgess Shale ecology",
        mapNote: "PBDB describes this quarry coordinate as estimated from the town of Field.",
      },
      {
        taxonSlug: "anomalocaris",
        occurrenceId: "occ:1199798",
        place: "Fossil Ridge, British Columbia",
        formation: "Burgess Shale · Delamaran",
        age: "509.7–505.3 million years ago",
        story:
          "Anomalocaris was among the large animals in this community. Its mouth parts are direct evidence researchers use when discussing predation in the Burgess Shale food web.",
        interpretationUrl: "https://burgess-shale.rom.on.ca/fossils/anomalocaris-canadensis/",
        interpretationLabel: "Royal Ontario Museum · Anomalocaris canadensis",
      },
      {
        taxonSlug: "opabinia",
        occurrenceId: "occ:800178",
        place: "Walcott Quarry area, British Columbia",
        formation: "Burgess Shale · Delamaran",
        age: "509.7–505.3 million years ago",
        story:
          "Opabinia’s unusual front nozzle makes it instantly recognizable. Some details of how its limbs worked remain debated, so this stop shows both the striking fossil and the limits of reconstruction.",
        interpretationUrl: "https://burgess-shale.rom.on.ca/fossils/opabinia-regalis/",
        interpretationLabel: "Royal Ontario Museum · Opabinia regalis",
        mapNote: "PBDB describes this quarry coordinate as estimated from the town of Field.",
      },
      {
        taxonSlug: "elrathia",
        occurrenceId: "occ:539167",
        place: "Wheeler Shale area, Utah",
        formation: "Wheeler Shale · Marjumian",
        age: "504.5–497 million years ago",
        story:
          "Our last stop follows a familiar trilobite from Utah’s Wheeler Shale. Its occurrence record groups two described localities, so treat the plotted point as a regional guide rather than a precise quarry pin.",
        interpretationUrl: "https://fossil.utah.edu/wheelerhr.php",
        interpretationLabel: "University of Utah · Wheeler Shale fossils",
        mapNote:
          "The PBDB occurrence groups two locality descriptions at one approximate coordinate.",
      },
    ],
  },
  {
    id: "mesozoic-worlds",
    era: "Mesozoic",
    title: "Six stops in the age of dinosaurs",
    subtitle: "Late Jurassic to late Cretaceous · three fossil landscapes",
    introduction:
      "Follow six familiar dinosaurs through three fossil-rich landscapes: Wyoming’s Jurassic Morrison Formation, the Cretaceous Gobi Desert, and North Dakota’s Hell Creek Formation. The records span roughly 155 to 66 million years ago. Map pins show documented fossil collections at present-day coordinates, not ancient ranges or coastlines.",
    stops: [
      {
        taxonSlug: "allosaurus",
        occurrenceId: "occ:149592",
        place: "Como Bluff, Wyoming, United States",
        formation: "Morrison Formation · Kimmeridgian–Tithonian",
        age: "About 154.8–143.1 million years ago",
        story:
          "Start with Allosaurus, described by the Natural History Museum of Utah as the most common carnivorous dinosaur in Morrison Formation ecosystems. It introduces one of the major predators in this Jurassic fossil record.",
        interpretationUrl: "https://nhmu.utah.edu/allosaurus-fragilis",
        interpretationLabel: "Natural History Museum of Utah · Allosaurus",
      },
      {
        taxonSlug: "stegosaurus",
        occurrenceId: "occ:219973",
        place: "Medicine Bow River area, Wyoming, United States",
        formation: "Morrison Formation · Kimmeridgian–Tithonian",
        age: "About 154.8–143.1 million years ago",
        story:
          "Stegosaurus was a plated plant eater in the Morrison ecosystem. National Park Service fossil records place it among a community that also included long-necked sauropods and large predators.",
        interpretationUrl: "https://www.nps.gov/dino/learn/nature/morrison-formation.htm",
        interpretationLabel: "National Park Service · Morrison Formation",
        mapNote:
          "PBDB describes this coordinate as a researcher-provided estimate near the Medicine Bow River.",
      },
      {
        taxonSlug: "diplodocus",
        occurrenceId: "occ:150350",
        place: "Sheep Creek, Wyoming, United States",
        formation: "Morrison Formation · Kimmeridgian–Tithonian",
        age: "About 154.8–143.1 million years ago",
        story:
          "Diplodocus brings the giant long-necked sauropods into view. The National Park Service lists Diplodocus among the Morrison Formation’s largest plant-eating dinosaurs.",
        interpretationUrl: "https://www.nps.gov/dino/learn/nature/morrison-formation.htm",
        interpretationLabel: "National Park Service · Morrison Formation",
      },
      {
        taxonSlug: "velociraptor",
        occurrenceId: "occ:220090",
        place: "Toogreeg Shire, Ömnögovi, Mongolia",
        formation: "Djadokhta Formation · Late Campanian",
        age: "About 83.6–72.2 million years ago",
        story:
          "Much later, Velociraptor lived in the Gobi region. Its first named fossils were found in Mongolia, and museum research on the animal helped explain the close evolutionary relationship between dinosaurs and birds.",
        interpretationUrl:
          "https://www.amnh.org/explore/ology/ology-cards/018-velociraptor-mongoliensis",
        interpretationLabel: "American Museum of Natural History · Velociraptor",
        mapNote:
          "The PBDB locality description places this site west of Bayn Dzak; the coordinate is a broad locality guide.",
      },
      {
        taxonSlug: "triceratops",
        occurrenceId: "occ:457968",
        place: "Little Missouri National Grassland, North Dakota, United States",
        formation: "Hell Creek Formation · Late Maastrichtian",
        age: "About 72.2–66 million years ago",
        story:
          "Triceratops was among the horned plant eaters recorded in Hell Creek rocks near the end of the Cretaceous. Its occurrence record places the locality north of Marmarth and labels the plotted point as an approximate center.",
        interpretationUrl:
          "https://naturalhistory.si.edu/education/teaching-resources/paleontology/make-dinosaur-ecosystem-mural/dinosaurs-hell-creek",
        interpretationLabel: "Smithsonian · Dinosaurs of Hell Creek",
        mapNote: "PBDB calls this an approximate center, so use the pin as a regional guide.",
      },
      {
        taxonSlug: "tyrannosaurus-rex",
        occurrenceId: "occ:457806",
        place: "Bowman County, North Dakota, United States",
        formation: "Hell Creek Formation · Late Maastrichtian",
        age: "About 72.2–66 million years ago",
        story:
          "T. rex closes the journey in the same broad Hell Creek world. Fossils from this formation record a community of predators and plant eaters; scientists keep refining what individual bones tell us about these animals.",
        interpretationUrl: "https://www.amnh.org/dinosaurs/tyrannosaurus-rex",
        interpretationLabel: "American Museum of Natural History · T. rex",
        mapNote:
          "This PBDB coordinate is tied to an approximate quarter-section locality in the collection record.",
      },
    ],
  },
  {
    id: "cenozoic-ice-age",
    era: "Cenozoic",
    title: "Meet the giants of the Ice Age",
    subtitle: "Six fossil stops · four continents · one changing world",
    introduction:
      "Meet six familiar mammals found in Pleistocene fossil records from North and South America, Asia and Australia. Their records cover different parts of the Pleistocene, so these animals did not all live at the same time. Map pins follow documented fossil collections at present-day coordinates, not ancient ranges.",
    stops: [
      {
        taxonSlug: "woolly-mammoth",
        occurrenceId: "occ:199325",
        place: "Limestone River, Manitoba, Canada",
        formation: "Hudson Bay Lowland · Late Pleistocene",
        age: "About 129,000–11,700 years ago",
        story:
          "Start in the Hudson Bay Lowland with a woolly mammoth record from Limestone River. Mammoths were a diverse group of elephant relatives; the woolly mammoth is the familiar cold-adapted species of the late Ice Age.",
        interpretationUrl: "https://www.nhm.ac.uk/discover/were-all-mammoths-woolly.html",
        interpretationLabel: "Natural History Museum · Were all mammoths woolly?",
        mapNote: "PBDB plots a regional coordinate for Limestone River in the Hudson Bay Lowland.",
      },
      {
        taxonSlug: "saber-toothed-cat",
        occurrenceId: "occ:197049",
        place: "Cumberland Bone Cave, Maryland, United States",
        formation: "Cumberland Cave · Irvingtonian",
        age: "About 1.4 million–210,000 years ago",
        story:
          "A saber-toothed cat fossil brings a predator into the journey. The Cumberland Bone Cave record names the cave and gives nearby landmarks, making this one of the more precisely described stops.",
        interpretationUrl:
          "https://www.floridamuseum.ufl.edu/florida-vertebrate-fossils/species/smilodon-fatalis/",
        interpretationLabel: "Florida Museum · Smilodon fatalis",
        mapNote:
          "The locality description places the cave northwest of Cumberland and south of Corriganville.",
      },
      {
        taxonSlug: "giant-ground-sloth",
        occurrenceId: "occ:598077",
        place: "Sauce Grande River, Buenos Aires, Argentina",
        formation: "Bajo San José · Middle Pleistocene",
        age: "About 774,000–129,000 years ago",
        story:
          "Near the Sauce Grande River, this record brings in Megatherium, one of South America’s giant ground sloths. Its huge body and long claws make a striking contrast with the smaller sloths alive today.",
        interpretationUrl: "https://www.nhm.ac.uk/discover/what-was-megatherium.html",
        interpretationLabel: "Natural History Museum · What was Megatherium?",
        mapNote: "PBDB describes the site as near the bridge carrying Route 51 over the river.",
      },
      {
        taxonSlug: "glyptodon",
        occurrenceId: "occ:662142",
        place: "Garrincho, Piauí, Brazil",
        formation: "Toca do Gordo do Garrincho · Late Pleistocene",
        age: "About 129,000–11,700 years ago",
        story:
          "Glyptodon was an armored mammal related to armadillos. At Garrincho, a cave locality in northeastern Brazil, its fossil record adds a distinctive, shell-covered animal to the South American part of the trip.",
        interpretationUrl: "https://www.horniman.ac.uk/story/specimen-of-the-month-the-glyptodon/",
        interpretationLabel: "Horniman Museum · Specimen of the month: Glyptodon",
        mapNote:
          "PBDB says Garrincho is about 17 km from São Raimundo Nonato and that the coordinate comes from the cited study.",
      },
      {
        taxonSlug: "woolly-rhino",
        occurrenceId: "occ:379917",
        place: "Houshuigou, Inner Mongolia, China",
        formation: "Houshuigou · Late Pleistocene, bed 4",
        age: "About 129,000–11,700 years ago",
        story:
          "The route crosses into Eurasia for the woolly rhinoceros, a cold-adapted grazer of Pleistocene steppe grasslands. This record identifies Houshuigou bed 4 in Inner Mongolia.",
        interpretationUrl:
          "https://research.amnh.org/paleontology/perissodactyl/environment/interval4",
        interpretationLabel: "American Museum of Natural History · The woolly rhino",
        mapNote: "PBDB gives a rounded coordinate for Houshuigou in Baotou, Inner Mongolia.",
      },
      {
        taxonSlug: "thylacoleo",
        occurrenceId: "occ:866451",
        place: "Henschke’s Quarry, Naracoorte, Australia",
        formation: "Henschke’s Quarry cave fills · Pleistocene",
        age: "About 2.58 million–11,700 years ago",
        story:
          "Finish in Australia with Thylacoleo, the marsupial lion. Fossils from caves and fissures at Henschke’s Quarry preserve this unusual predator in the Naracoorte region.",
        interpretationUrl: "https://australian.museum/learn/animals/mammals/thylacoleo-carnifex/",
        interpretationLabel: "Australian Museum · Thylacoleo carnifex",
        mapNote:
          "The coordinate marks the quarry, about 3 km southeast of Naracoorte; the collection includes multiple cave sublocalities.",
      },
    ],
  },
];
