export function renderFieldGuide(): HTMLElement {
  const guide = document.createElement("div");

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "The field guide";

  const heading = document.createElement("h2");
  heading.textContent = "Read the landscape through time";

  const introduction = document.createElement("p");
  introduction.textContent =
    "DinoSpotter explores dinosaurs and other ancient life. Marine shells, plants and fossil tracks tell different parts of the story.";

  const eras = document.createElement("dl");
  for (const [name, range, description] of [
    [
      "Paleozoic",
      "539–252 million years ago",
      "Early animal diversity, ancient seas and the spread of life onto land.",
    ],
    [
      "Mesozoic",
      "252–66 million years ago",
      "Dinosaurs on land, alongside diverse marine life and changing plant communities.",
    ],
    [
      "Cenozoic",
      "66 million years ago–present",
      "The diversification of mammals and birds, and the development of modern ecosystems.",
    ],
  ]) {
    const term = document.createElement("dt");
    term.textContent = `${name} · ${range}`;
    const definition = document.createElement("dd");
    definition.textContent = description;
    eras.append(term, definition);
  }

  const provenance = document.createElement("p");
  provenance.className = "source-note";
  provenance.textContent =
    "Map sites use present-day coordinates. Featured fossil groups are a limited selection, not a complete country inventory. Fossil categories use PBDB classification where available and name-based estimates otherwise; unclassified records remain visible. Records and evidence come from the Paleobiology Database.";

  guide.append(eyebrow, heading, introduction, eras, provenance);
  return guide;
}
