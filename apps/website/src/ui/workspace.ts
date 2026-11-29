import { taxonCategory, taxonNameLabels, taxonSearchText, type TaxonCard } from "utils";
import { renderCards } from "./cards.ts";
import { savedFinds, selectFind, selectedFind } from "./selection.ts";
import { store } from "../store.ts";
import { parseUrl, serializeUrl, type ExploreFilters, type FossilCategory } from "../url.ts";
import { createSearchControls } from "./search-controls.ts";
import { renderStatePanel } from "./state-panel.ts";

export function mountWorkspace(drawer: HTMLElement) {
  const { controls, input, category, formation, interval, reset, summary } = createSearchControls();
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
  let desiredFilters: ExploreFilters = { query: "", category: "all", formation: "", interval: "" };
  const updateUrl = () => {
    const state = store.getState();
    const txn = parseUrl(location.search).txn;
    history.replaceState(
      null,
      "",
      `?${serializeUrl(state.countryCode, state.era, txn, getFilters())}`,
    );
  };
  const getFilters = (): ExploreFilters => ({
    ...desiredFilters,
  });
  const populateOptions = (
    select: HTMLSelectElement,
    title: string,
    counts: Map<string, number>,
    selected: string,
    allValue = "",
  ) => {
    select.replaceChildren(new Option(`${title} (${records.length})`, allValue));
    for (const [value, count] of [...counts].sort(([a], [b]) => a.localeCompare(b))) {
      select.add(new Option(`${value} (${count})`, value));
    }
    select.value = [...counts.keys()].includes(selected) ? selected : allValue;
  };
  const syncOptions = () => {
    const categories = new Map<FossilCategory, number>();
    const formations = new Map<string, number>();
    const intervals = new Map<string, number>();
    for (const card of records) {
      const group = taxonCategory(card);
      categories.set(group, (categories.get(group) ?? 0) + 1);
      const formationName = card.sfm?.trim() ?? "";
      const intervalName = card.oei?.trim() ?? "";
      if (formationName) formations.set(formationName, (formations.get(formationName) ?? 0) + 1);
      if (intervalName) intervals.set(intervalName, (intervals.get(intervalName) ?? 0) + 1);
    }
    populateOptions(category, "All fossil groups", categories, desiredFilters.category, "all");
    const categoryLabels: Partial<Record<FossilCategory, string>> = {
      dinosaur: "Dinosaurs",
      invertebrate: "Invertebrates",
      plant: "Plants",
      trace: "Tracks and traces",
      mammal: "Mammals",
      marine: "Marine life",
      bird: "Birds",
      pterosaur: "Pterosaurs",
      amphibian: "Amphibians",
      other: "Other / unclassified",
    };
    for (const option of [...category.options].slice(1))
      option.textContent = `${categoryLabels[option.value as FossilCategory] ?? option.value} (${categories.get(option.value as FossilCategory)})`;
    populateOptions(formation, "All formations", formations, desiredFilters.formation);
    populateOptions(interval, "All intervals", intervals, desiredFilters.interval);
    if (records.length) {
      desiredFilters = {
        query: input.value,
        category: (category.value || "all") as FossilCategory,
        formation: formation.value,
        interval: interval.value,
      };
    }
  };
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
    syncOptions();
    const query = desiredFilters.query.trim().toLowerCase();
    const filtered = records.filter((card) => {
      return (
        taxonSearchText(card).toLowerCase().includes(query) &&
        (desiredFilters.category === "all" || desiredFilters.category === taxonCategory(card)) &&
        (!desiredFilters.formation || desiredFilters.formation === (card.sfm ?? "")) &&
        (!desiredFilters.interval || desiredFilters.interval === (card.oei ?? ""))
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
      results.append(
        renderStatePanel({
          kind: "no-results",
          icon: "SearchX",
          title: "No matching fossil records",
          description:
            "No fossil groups in this sample match. Adjust the search or clear filters to see more records.",
          actions: [{ label: "Clear filters", onClick: () => reset.click() }],
        }),
      );
    }
  };
  input.addEventListener("input", () => {
    desiredFilters = { ...desiredFilters, query: input.value };
    render();
    updateUrl();
  });
  for (const select of [category, formation, interval])
    select.addEventListener("change", () => {
      desiredFilters = {
        query: input.value,
        category: (category.value || "all") as FossilCategory,
        formation: formation.value,
        interval: interval.value,
      };
      render();
      updateUrl();
    });
  reset.addEventListener("click", () => {
    input.value = "";
    category.value = "all";
    formation.value = "";
    interval.value = "";
    desiredFilters = { query: "", category: "all", formation: "", interval: "" };
    render();
    updateUrl();
    input.focus();
  });

  const library = document.createElement("section");
  library.id = "field-guide";
  library.className = "atlas-library";
  library.innerHTML = `<div><p class="eyebrow">The field guide</p><h2>Read the landscape through time</h2><p>DinoSpotter explores dinosaurs and other ancient life. Marine shells, plants and fossil tracks tell different parts of the story.</p><dl><dt>Paleozoic · 539–252 million years ago</dt><dd>Early animal diversity, ancient seas and the spread of life onto land.</dd><dt>Mesozoic · 252–66 million years ago</dt><dd>Dinosaurs on land, alongside diverse marine life and changing plant communities.</dd><dt>Cenozoic · 66 million years ago–present</dt><dd>The diversification of mammals and birds, and the development of modern ecosystems.</dd></dl><p class="source-note">Map sites use present-day coordinates. Featured fossil groups are a limited selection, not a complete country inventory. Fossil categories use PBDB classification where available and name-based estimates otherwise; unclassified records remain visible. Records and evidence come from the Paleobiology Database.</p></div><div id="saved-finds"><p class="eyebrow">Your collection</p><h2>Saved finds</h2><p>Finds you save from a specimen view appear here.</p><div class="saved-list"></div><div class="saved-context"></div></div>`;
  document.querySelector("#app")!.append(library);
  const updateSaved = () => {
    const list = library.querySelector(".saved-list")!;
    const finds = savedFinds();
    list.replaceChildren();
    for (const find of finds) {
      const link = document.createElement("a");
      link.href = `?${serializeUrl(find.country, find.era as ReturnType<typeof store.getState>["era"], find.card.tid)}`;
      const labels = taxonNameLabels(find.card);
      link.textContent = `${labels.primary}${labels.scientific ? ` (${labels.scientific})` : ""} · ${find.country} · ${find.era}`;
      list.append(link);
    }
    const context = library.querySelector(".saved-context")!;
    context.replaceChildren();
    if (finds.length)
      context.textContent = `${finds.length} saved ${finds.length === 1 ? "find" : "finds"}`;
    else
      context.append(
        renderStatePanel({
          kind: "saved-empty",
          icon: "Bookmark",
          title: "No finds saved yet",
          description: "Save a fossil from its specimen view and it will be kept in this browser.",
          actions: [
            {
              label: "Choose a country",
              onClick: () => {
                const picker = document.querySelector<HTMLSelectElement>(
                  'select[aria-label="Country"]',
                );
                picker?.scrollIntoView({ behavior: "smooth", block: "center" });
                picker?.focus({ preventScroll: true });
              },
            },
          ],
        }),
      );
  };
  updateSaved();
  window.addEventListener("saved-finds-change", updateSaved);
  window.addEventListener("storage", updateSaved);
  return {
    render,
    getFilters,
    setFilters(filters: ExploreFilters) {
      desiredFilters = { ...filters };
      input.value = filters.query;
      category.value = filters.category;
      formation.value = filters.formation;
      interval.value = filters.interval;
      render();
    },
    clearFilters() {
      desiredFilters = { query: "", category: "all", formation: "", interval: "" };
      input.value = "";
      category.value = "all";
      formation.value = "";
      interval.value = "";
      render();
      updateUrl();
    },
    reset() {
      featured = [];
      records = [];
      recordsTotal = 0;
      recordsCapped = false;
      results.replaceChildren();
      summary.textContent = "";
    },
  };
}
