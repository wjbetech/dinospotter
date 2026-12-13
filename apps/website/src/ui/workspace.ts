import { taxonCategory, taxonSearchText, type TaxonCard } from "utils";
import { renderCards } from "./cards.ts";
import { selectFind, selectedFind } from "./selection.ts";
import { store } from "../store.ts";
import { parseUrl, serializeUrl, type ExploreFilters, type FossilCategory } from "../url.ts";
import { createSearchControls } from "./search-controls.ts";
import { renderSavedFinds } from "./saved-finds.ts";
import { renderStatePanel } from "./state-panel.ts";
import { setFilteredRecords } from "./filtered-records.ts";

export function mountWorkspace(drawer: HTMLElement) {
  const { controls, input, category, formation, interval, reset, advancedFilters } =
    createSearchControls();
  const results = document.createElement("div");
  results.className = "workspace-results";
  const resultsHeader = document.createElement("header");
  resultsHeader.className = "workspace-results-header";
  const listHeading = document.createElement("h2");
  listHeading.id = "fossil-record-list-heading";
  listHeading.className = "workspace-results-title";
  listHeading.textContent = "Fossil records";
  const summary = document.createElement("p");
  summary.className = "results-summary";
  summary.setAttribute("role", "status");
  summary.setAttribute("aria-live", "polite");
  resultsHeader.append(listHeading, summary);
  results.setAttribute("role", "region");
  results.setAttribute("aria-labelledby", listHeading.id);
  results.tabIndex = 0;
  drawer.append(controls, resultsHeader, results);
  let featured: TaxonCard[] = [];
  let records: TaxonCard[] = [];
  let recordsTotal = 0;
  let recordsCapped = false;
  let disposeRenderedCards: (() => void) | null = null;
  let desiredFilters: ExploreFilters = { query: "", category: "all", formation: "", interval: "" };
  const updateUrl = () => {
    const state = store.getState();
    const txn = parseUrl(location.search).txn;
    history.replaceState(
      null,
      "",
      `?${serializeUrl(state.countryCode, state.era, txn, getFilters())}${location.hash}`,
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
    if (selected !== allValue && !counts.has(selected)) {
      select.add(new Option(`${selected} (not in this sample)`, selected));
    }
    select.value = selected || allValue;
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
      option.textContent = `${categoryLabels[option.value as FossilCategory] ?? option.value} (${categories.has(option.value as FossilCategory) ? categories.get(option.value as FossilCategory) : "not in this sample"})`;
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
    const filtersActive = Boolean(
      desiredFilters.query ||
      desiredFilters.category !== "all" ||
      desiredFilters.formation ||
      desiredFilters.interval,
    );
    setFilteredRecords({ active: filtersActive, records: filtered });
    disposeRenderedCards?.();
    disposeRenderedCards = null;
    results.replaceChildren();
    results.scrollTop = 0;
    summary.textContent = recordsCapped
      ? `${filtered.length} matches · ${records.length} of ${recordsTotal} groups sampled`
      : `${filtered.length} of ${records.length} groups`;
    if (filtered.length) disposeRenderedCards = renderCards(results, filtered);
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
    advancedFilters.open = false;
    desiredFilters = { query: "", category: "all", formation: "", interval: "" };
    render();
    updateUrl();
    input.focus();
  });

  const library = document.createElement("section");
  library.className = "atlas-library";
  library.append(renderSavedFinds());
  document.querySelector("#app")!.append(library);
  if (location.hash === "#saved-finds") {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }
  return {
    render,
    getFilters,
    setFilters(filters: ExploreFilters) {
      desiredFilters = { ...filters };
      input.value = filters.query;
      category.value = filters.category;
      formation.value = filters.formation;
      interval.value = filters.interval;
      advancedFilters.open = Boolean(filters.formation || filters.interval);
      render();
    },
    clearFilters() {
      desiredFilters = { query: "", category: "all", formation: "", interval: "" };
      input.value = "";
      category.value = "all";
      formation.value = "";
      interval.value = "";
      advancedFilters.open = false;
      render();
      updateUrl();
    },
    showState(element: HTMLElement) {
      disposeRenderedCards?.();
      disposeRenderedCards = null;
      results.replaceChildren(element);
      results.scrollTop = 0;
    },
    reset() {
      featured = [];
      records = [];
      recordsTotal = 0;
      recordsCapped = false;
      setFilteredRecords({ active: false, records: [] });
      disposeRenderedCards?.();
      disposeRenderedCards = null;
      results.replaceChildren();
      summary.textContent = "";
    },
  };
}
