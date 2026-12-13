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
];
