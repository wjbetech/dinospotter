import { artworkFor, taxonNameLabels, taxonSearchText, type TaxonCard } from "utils";
import { renderCards } from "./cards.ts";
import { savedFinds, selectFind, selectedFind } from "./selection.ts";
import { store } from "../store.ts";
import { serializeUrl } from "../url.ts";
import { createSearchControls } from "./search-controls.ts";

export function mountWorkspace(drawer: HTMLElement) {
  const { controls, input, category, reset, summary } = createSearchControls();
  const results = document.createElement("div");
  results.className = "workspace-results";
  const listHeading = document.createElement("h2");
  listHeading.className = "mb-2 mt-5 text-base font-semibold text-ink";
  listHeading.textContent = "Fossil records in this sample";
  drawer.append(controls, listHeading, results);
  let featured: TaxonCard[] = [];
  let records: TaxonCard[] = [];
  let recordsTotal = 0;
  let recordsCapped = false;
  const render = (
    nextFeatured = featured,
    nextRecords = records,
    nextRecordsTotal = recordsTotal,
    nextRecordsCapped = recordsCapped,
  ) => {
    featured = nextFeatured;
    records = nextRecords;
    recordsTotal = nextRecordsTotal;
    recordsCapped = nextRecordsCapped;
    const query = input.value.trim().toLowerCase();
    const filtered = records.filter((card) => {
      const kind = artworkFor(card.tna, card);
      const dinosaur = ["theropod", "sauropod", "ornithischian"].includes(kind);
      const plant = ["plant", "fern", "leaf"].includes(kind);
      const shell = ["invertebrate", "ammonite", "bivalve", "gastropod"].includes(kind);
      const group = plant
        ? "plant"
        : shell
          ? "invertebrate"
          : dinosaur
            ? "dinosaur"
            : ["invertebrate", "plant", "trace"].includes(kind)
              ? kind
              : "other";
      return (
        `${taxonSearchText(card)} ${card.sfm}`.toLowerCase().includes(query) &&
        (category.value === "all" || category.value === group)
      );
    });
    const selected = selectedFind();
    if (selected && !filtered.some((card) => card.tid === selected)) selectFind(null);
    results.replaceChildren();
    summary.textContent = recordsCapped
      ? `${filtered.length} matching · showing ${records.length} of ${recordsTotal} fossil groups in this PBDB sample · ${featured.length} featured on map`
      : `${filtered.length} of ${records.length} fossil groups in this PBDB sample · ${featured.length} featured on map`;
    if (filtered.length) renderCards(results, filtered);
    else if (records.length) {
      const empty = document.createElement("p");
      empty.textContent =
        "No fossil groups in this sample match. Try another search or reset your filters.";
      results.append(empty);
    }
  };
  input.addEventListener("input", () => render());
  category.addEventListener("change", () => render());
  reset.addEventListener("click", () => {
    input.value = "";
    category.value = "all";
    render();
    input.focus();
  });

  const library = document.createElement("section");
  library.id = "field-guide";
  library.className = "atlas-library";
  library.innerHTML = `<div><p class="eyebrow">The field guide</p><h2>Read the landscape through time</h2><p>DinoSpotter explores dinosaurs and other ancient life. Marine shells, plants and fossil tracks tell different parts of the story.</p><dl><dt>Paleozoic · 539–252 million years ago</dt><dd>Early animal diversity, ancient seas and the spread of life onto land.</dd><dt>Mesozoic · 252–66 million years ago</dt><dd>Dinosaurs on land, alongside diverse marine life and changing plant communities.</dd><dt>Cenozoic · 66 million years ago–present</dt><dd>The diversification of mammals and birds, and the development of modern ecosystems.</dd></dl><p class="source-note">Map sites use present-day coordinates. Featured fossil groups are a limited selection, not a complete country inventory. Fossil categories use PBDB taxonomy when available and fall back to names; broad groups may remain unclassified. Records and evidence come from the Paleobiology Database.</p></div><div id="saved-finds"><p class="eyebrow">Your collection</p><h2>Saved finds</h2><p>Saved in this browser. Open a fossil record to save it.</p><div class="saved-list"></div><p class="saved-context" role="status"></p></div>`;
  document.querySelector("#app")!.append(library);
  const updateSaved = () => {
    const list = library.querySelector(".saved-list")!;
    list.replaceChildren();
    for (const find of savedFinds()) {
      const link = document.createElement("a");
      link.href = `?${serializeUrl(find.country, find.era as ReturnType<typeof store.getState>["era"], find.card.tid)}`;
      const labels = taxonNameLabels(find.card);
      link.textContent = `${labels.primary}${labels.scientific ? ` (${labels.scientific})` : ""} · ${find.country} · ${find.era}`;
      list.append(link);
    }
    library.querySelector(".saved-context")!.textContent = savedFinds().length
      ? `${savedFinds().length} saved finds`
      : "Your collection is empty. Start with a fossil on the map.";
  };
  updateSaved();
  window.addEventListener("saved-finds-change", updateSaved);
  window.addEventListener("storage", updateSaved);
  return {
    render,
    reset() {
      input.value = "";
      category.value = "all";
      featured = [];
      records = [];
      recordsTotal = 0;
      recordsCapped = false;
      results.replaceChildren();
      summary.textContent = "";
    },
  };
}
