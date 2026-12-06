const eras = [
  {
    name: "Paleozoic",
    range: "539–252 million years ago",
    description:
      "Life diversified in the oceans, moved onto land and included the ancestors of many later groups.",
  },
  {
    name: "Mesozoic",
    range: "252–66 million years ago",
    description:
      "Dinosaurs lived alongside marine reptiles, other animals and changing plant communities.",
  },
  {
    name: "Cenozoic",
    range: "66 million years ago–present",
    description: "Mammals and birds diversified as ecosystems shifted toward those familiar today.",
  },
];

function makeSection(title: string, copy: string): HTMLElement {
  const article = document.createElement("article");
  article.className = "guide-note";
  const heading = document.createElement("h3");
  heading.textContent = title;
  const paragraph = document.createElement("p");
  paragraph.textContent = copy;
  article.append(heading, paragraph);
  return article;
}

export function renderFieldGuide(): HTMLElement {
  const guide = document.createElement("div");
  guide.className = "field-guide";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "The field guide";

  const heading = document.createElement("h2");
  heading.textContent = "A short guide to the fossil record";

  const introduction = document.createElement("p");
  introduction.className = "guide-intro";
  introduction.textContent =
    "Explore the remains and traces of ancient life, and learn how to read the evidence behind each map result.";

  const timeline = document.createElement("dl");
  timeline.className = "guide-timeline";
  timeline.setAttribute("aria-label", "Geological eras shown in DinoSpotter");
  for (const era of eras) {
    const item = document.createElement("div");
    item.className = "guide-era";
    const term = document.createElement("dt");
    const range = document.createElement("span");
    range.className = "guide-era-range";
    range.textContent = era.range;
    term.append(era.name, range);
    const definition = document.createElement("dd");
    definition.textContent = era.description;
    item.append(term, definition);
    timeline.append(item);
  }

  const notes = document.createElement("div");
  notes.className = "guide-notes";
  notes.append(
    makeSection(
      "Fossil groups",
      "The record includes dinosaurs, other reptiles, mammals, birds, plants, marine invertebrates and trace fossils such as footprints. A result can represent a species, genus or a broader group, depending on how the source record was identified.",
    ),
    makeSection(
      "What a record count means",
      "Counts describe Paleobiology Database occurrence records in the selected sample. Multiple records may refer to the same locality, and counts reflect available documentation—not abundance in ancient ecosystems or scientific importance.",
    ),
    makeSection(
      "Reading the map",
      "Fossils are plotted at their recorded present-day coordinates over modern country borders. Continents and coastlines have changed through geological time, so these borders are a navigation aid; they do not show ancient geography or prove where a modern country’s land was located.",
    ),
  );

  const source = document.createElement("p");
  source.className = "guide-source";
  source.append("Records and source classifications are provided by the ");
  const link = document.createElement("a");
  link.href = "https://paleobiodb.org/";
  link.target = "_blank";
  link.rel = "noreferrer";
  link.textContent = "Paleobiology Database";
  source.append(link, ". DinoSpotter highlights a limited selection, not a complete inventory.");

  guide.append(eyebrow, heading, introduction, timeline, notes, source);
  return guide;
}
