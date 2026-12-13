import {
  createIcons,
  ArrowLeft,
  ArrowRight,
  Shuffle,
  ArrowUpRight,
  ExternalLink,
  MapPin,
  Search,
  X,
  MapPinned,
  Check,
  RotateCcw,
} from "lucide";
import {
  COUNTRIES,
  filterPrehistoricTaxa,
  PREHISTORIC_EXPEDITIONS,
  PREHISTORIC_TAXA,
  pbdbRecordTextUrl,
  type LifeEra,
  type PrehistoricExpedition,
  type PrehistoricTaxon,
} from "utils";
import { createLifeMap, type LifeMap, type LifeOccurrence } from "./life-map.ts";
import { readNotebook, toggleLifeSaved } from "./notebook-storage.ts";
import { readExpeditionProgress, saveExpeditionProgress } from "./expedition-storage.ts";
import { renderExpeditionCards, renderExpeditionJourney } from "./expedition-ui.ts";
import "../styles/prehistoric-life.css";

type LifeEraFilter = LifeEra | "all";
type OccurrenceResponse = { records: LifeOccurrence[]; recordsReturned: number; capped: boolean };
const eras: LifeEraFilter[] = ["all", "Paleozoic", "Mesozoic", "Cenozoic"];
const icons = {
  ArrowLeft,
  ArrowRight,
  Shuffle,
  ArrowUpRight,
  ExternalLink,
  MapPin,
  Search,
  X,
  MapPinned,
  Check,
  RotateCcw,
};

function readState(): {
  era: LifeEraFilter;
  query: string;
  slug: string | null;
  occurrence: string | null;
  expedition: string | null;
  stop: number;
} {
  const params = new URLSearchParams(location.search);
  const rawEra = params.get("era");
  const era = eras.find((candidate) => candidate.toLowerCase() === rawEra?.toLowerCase());
  const slug = params.get("species");
  const expeditionId = params.get("trip");
  const expedition = PREHISTORIC_EXPEDITIONS.find((entry) => entry.id === expeditionId);
  const rawStop = Number.parseInt(params.get("stop") ?? "0", 10);
  return {
    era: era ?? "all",
    query: params.get("q") ?? "",
    slug: PREHISTORIC_TAXA.some((taxon) => taxon.slug === slug) ? slug : null,
    occurrence: params.get("occ"),
    expedition: expedition?.id ?? null,
    stop:
      expedition && Number.isInteger(rawStop) && rawStop >= 0 && rawStop < expedition.stops.length
        ? rawStop
        : 0,
  };
}

function stateUrl(
  era: LifeEraFilter,
  query: string,
  slug: string | null,
  occurrence: string | null,
  expedition: string | null,
  stop: number,
): string {
  const params = new URLSearchParams();
  if (era !== "all") params.set("era", era);
  if (query.trim()) params.set("q", query.trim());
  if (slug) params.set("species", slug);
  if (slug && occurrence) params.set("occ", occurrence);
  if (expedition) {
    params.set("trip", expedition);
    params.set("stop", String(stop));
  }
  return location.pathname + (params.size ? "?" + params.toString() : "");
}

function makeButton(label: string, className: string): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  return button;
}

function countryName(code?: string): string | undefined {
  return code
    ? (COUNTRIES.find((country) => country.countryCode === code)?.name ?? code)
    : undefined;
}

function ageLabel(sites: LifeOccurrence[]): string {
  const older = sites.flatMap((site) => (site.ageOlderMa === undefined ? [] : [site.ageOlderMa]));
  const younger = sites.flatMap((site) =>
    site.ageYoungerMa === undefined ? [] : [site.ageYoungerMa],
  );
  if (!older.length || !younger.length) return "Age not reported";
  const oldest = Math.max(...older);
  const youngest = Math.min(...younger);
  const format = (age: number) => (age >= 10 ? Math.round(age).toLocaleString() : age.toFixed(2));
  return format(oldest) + "–" + format(youngest) + " million years ago";
}

function locationLabel(site: LifeOccurrence): string {
  return (
    [site.region, countryName(site.countryCode)].filter(Boolean).join(", ") ||
    site.locality ||
    "Mapped fossil locality"
  );
}

function detailHeading(taxon: PrehistoricTaxon, signal: AbortSignal): HTMLElement {
  const heading = document.createElement("header");
  heading.className = "life-detail__heading";
  const copy = document.createElement("div");
  const era = document.createElement("p");
  era.className = "life-detail__era";
  era.textContent = taxon.era;
  const title = document.createElement("h2");
  title.textContent = taxon.name;
  const scientific = document.createElement("p");
  scientific.className = "life-detail__scientific";
  scientific.textContent = taxon.scientificName;
  copy.append(era, title, scientific);
  const source = document.createElement("a");
  source.className = "life-source-link";
  source.href = pbdbRecordTextUrl("taxon", taxon.tid);
  source.target = "_blank";
  source.rel = "noreferrer";
  source.setAttribute("aria-label", "Open " + taxon.scientificName + " PBDB taxon data (text)");
  source.innerHTML = '<i data-lucide="external-link" aria-hidden="true"></i>';
  const description = document.createElement("p");
  description.textContent = taxon.description;
  const save = document.createElement("button");
  save.type = "button";
  save.className = "life-save-button";
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  const updateSave = () => {
    const notebook = readNotebook();
    const saved = notebook.items.some(
      (item) => item.kind === "prehistoric-life" && item.slug === taxon.slug,
    );
    save.disabled = !notebook.available;
    save.textContent = notebook.available
      ? saved
        ? "Remove from notebook"
        : "Save to notebook"
      : "Saving unavailable";
    save.setAttribute("aria-pressed", String(saved));
    if (!notebook.available)
      status.textContent =
        "Browser storage is unavailable. This animal cannot be saved or removed.";
    else if (status.textContent?.startsWith("Browser storage is unavailable"))
      status.textContent = "";
  };
  updateSave();
  window.addEventListener("storage", updateSave, { signal });
  window.addEventListener("saved-finds-change", updateSave, { signal });
  save.addEventListener("click", () => {
    if (toggleLifeSaved(taxon)) {
      updateSave();
      status.textContent =
        save.getAttribute("aria-pressed") === "true"
          ? "Saved to your notebook."
          : "Removed from your notebook.";
    } else status.textContent = "Browser storage is unavailable. Please try again.";
  });
  copy.append(description, save, status);
  heading.append(portrait(taxon), copy, source);
  return heading;
}

function updateSiteDetails(details: HTMLElement, site: LifeOccurrence): void {
  details.textContent = [
    locationLabel(site),
    site.formation,
    site.interval,
    site.ageOlderMa !== undefined && site.ageYoungerMa !== undefined
      ? site.ageOlderMa + "–" + site.ageYoungerMa + " Ma"
      : "",
  ]
    .filter(Boolean)
    .join(" · ");
  if (site.sourceUrl) {
    const source = document.createElement("a");
    source.href = site.sourceUrl;
    source.target = "_blank";
    source.rel = "noreferrer";
    source.textContent = "View PBDB collection data (text)";
    details.append(" · ", source);
  }
}

function renderSiteList(
  sites: LifeOccurrence[],
  lifeMap: LifeMap | undefined,
  onSelect: (site: LifeOccurrence) => void,
  selectedId: string | null = null,
): HTMLElement {
  const section = document.createElement("section");
  section.className = "life-sites-list";
  const heading = document.createElement("h3");
  heading.textContent = "Find localities";
  section.append(heading);
  const list = document.createElement("ul");
  list.className = "life-sites-list__items";
  sites.forEach((site) => {
    const row = document.createElement("li");
    row.className = "life-site-row-item";
    const item = document.createElement("button");
    item.type = "button";
    item.className = "life-site-row";
    item.dataset.siteId = site.id;
    item.setAttribute("aria-pressed", String(site.id === selectedId));
    const marker = document.createElement("span");
    marker.className = "life-site-row__marker";
    marker.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    text.className = "life-site-row__text";
    const name = document.createElement("strong");
    name.textContent = locationLabel(site);
    const meta = document.createElement("small");
    meta.textContent =
      [site.formation, site.interval].filter(Boolean).join(" · ") || "Recorded fossil occurrence";
    text.append(name, meta);
    item.append(marker, text);
    item.addEventListener("click", () => {
      lifeMap?.focus(site.id);
      onSelect(site);
    });
    row.append(item);
    list.append(row);
  });
  section.append(list);
  return section;
}

function portrait(taxon: PrehistoricTaxon) {
  const art = document.createElement("span");
  art.className = "life-animal__art";
  art.dataset.scene = [
    "hallucigenia",
    "dunkleosteus",
    "tiktaalik",
    "anomalocaris",
    "opabinia",
    "eurypterus",
    "elrathia",
    "cephalaspis",
    "plesiosaurus",
  ].includes(taxon.artwork)
    ? "sea"
    : ["mammoth", "woolly-rhino", "steppe-bison", "cave-bear", "megaloceros"].includes(
          taxon.artwork,
        )
      ? "ice"
      : "valley";
  const image = new Image();
  image.alt = "";
  image.src = "/sprites/" + taxon.artwork + ".svg";
  art.append(image);
  return art;
}

export function mountPrehistoricLife(root: HTMLElement): void {
  document.body.classList.add("is-prehistoric-life");
  const initial = readState();
  let era = initial.era;
  let query = initial.query;
  let selectedSlug = initial.slug;
  let selectedOccurrenceId = initial.occurrence;
  let expeditionId = initial.expedition;
  let expeditionStop = initial.stop;
  let expeditionProgress = readExpeditionProgress();
  let expeditionMessage = "";
  let activeMap: LifeMap | undefined;
  let activeRequest: AbortController | undefined;

  root.hidden = false;
  root.innerHTML =
    '<section class="life-page" aria-labelledby="life-title">' +
    '<header class="life-page__intro"><div><h1 id="life-title">Meet the lives behind the fossils</h1>' +
    "<p>Pick an animal to explore its world and see where its fossils were found.</p></div>" +
    '<button class="life-random" type="button"><i data-lucide="shuffle" aria-hidden="true"></i> Surprise me</button></header>' +
    '<div class="life-expedition-surface" hidden></div>' +
    '<div class="life-browser"><section class="life-collection" aria-label="Animal collection">' +
    '<div class="life-collection__top">' +
    '<div class="life-search" role="search"><i data-lucide="search" aria-hidden="true"></i>' +
    '<label class="sr-only" for="life-search-input">Search animals</label>' +
    '<input id="life-search-input" type="search" name="q" placeholder="Search by common or scientific name" autocomplete="off" />' +
    '<button type="button" class="life-search__clear" aria-label="Clear search"><i data-lucide="x" aria-hidden="true"></i></button></div>' +
    '<div class="life-era-tabs" role="group" aria-label="Filter by era"></div></div>' +
    '<p class="life-result-count" aria-live="polite"></p><div class="life-list"></div></section>' +
    '<section class="life-detail" hidden aria-label="Selected prehistoric animal"></section></div>' +
    '<p class="life-source-note">Fossil finds are plotted at present-day coordinates. They show documented discoveries, not reconstructed ancient ranges. Data: ' +
    '<a href="https://paleobiodb.org/" target="_blank" rel="noreferrer">Paleobiology Database</a>.</p></section>';

  const search = root.querySelector<HTMLInputElement>('input[name="q"]')!;
  const eraTabs = root.querySelector<HTMLElement>(".life-era-tabs")!;
  const resultCount = root.querySelector<HTMLElement>(".life-result-count")!;
  const list = root.querySelector<HTMLElement>(".life-list")!;
  const detail = root.querySelector<HTMLElement>(".life-detail")!;
  const expeditionSurface = root.querySelector<HTMLElement>(".life-expedition-surface")!;
  const collection = root.querySelector<HTMLElement>(".life-collection")!;
  const intro = root.querySelector<HTMLElement>(".life-page__intro")!;
  const random = root.querySelector<HTMLButtonElement>(".life-random")!;
  const back = makeButton("Back to collection", "life-return");
  back.innerHTML = '<i data-lucide="arrow-left" aria-hidden="true"></i>Back to collection';
  back.hidden = true;
  detail.before(back);
  back.addEventListener("click", () => {
    if (expeditionId) showExpedition();
    else if (history.state?.fromCollection) history.back();
    else clearSelection(true);
  });
  random.addEventListener("click", () => {
    const matches = filterPrehistoricTaxa(PREHISTORIC_TAXA, query, era);
    const pick = matches[Math.floor(Math.random() * matches.length)];
    if (pick) selectTaxon(pick, true);
  });
  search.value = query;

  const syncUrl = (push: boolean) => {
    const url = stateUrl(
      era,
      query,
      selectedSlug,
      selectedOccurrenceId,
      expeditionId,
      expeditionStop,
    );
    if (push)
      history.pushState(
        { fromCollection: !selectedSlug, fromExpedition: Boolean(expeditionId && selectedSlug) },
        "",
        url,
      );
    else history.replaceState(history.state, "", url);
  };

  const renderExpeditionSurface = () => {
    if (selectedSlug) {
      expeditionSurface.hidden = true;
      return;
    }
    expeditionSurface.hidden = false;
    back.hidden = true;
    detail.hidden = true;
    if (expeditionId) {
      const expedition = PREHISTORIC_EXPEDITIONS.find((entry) => entry.id === expeditionId);
      if (expedition) {
        collection.hidden = intro.hidden = true;
        expeditionSurface.replaceChildren(
          renderExpeditionJourney(
            expedition,
            expeditionStop,
            expeditionProgress.progress[expedition.id],
            expeditionProgress.available,
            (stopIndex) => openExpeditionMap(expedition, stopIndex),
            (stopIndex) => {
              expeditionStop = stopIndex;
              const saved = saveExpeditionProgress(expedition.id, {
                currentStop: stopIndex,
                completed: false,
              });
              expeditionProgress = readExpeditionProgress();
              if (!saved) expeditionProgress.available = false;
              syncUrl(false);
              renderExpeditionSurface();
            },
            exitExpedition,
            () => finishExpedition(expedition),
          ),
        );
      }
    } else {
      collection.hidden = intro.hidden = false;
      expeditionSurface.replaceChildren(
        renderExpeditionCards(
          expeditionProgress.progress,
          expeditionProgress.available,
          startExpedition,
        ),
      );
      if (expeditionMessage) {
        const message = document.createElement("p");
        message.className = "life-expedition-complete";
        message.setAttribute("role", "status");
        message.textContent = expeditionMessage;
        expeditionSurface.prepend(message);
      }
    }
    createIcons({ icons, root: expeditionSurface });
  };

  function startExpedition(expedition: PrehistoricExpedition, stopIndex: number): void {
    era = expedition.era;
    expeditionId = expedition.id;
    expeditionStop = stopIndex;
    selectedSlug = null;
    selectedOccurrenceId = null;
    expeditionMessage = "";
    const existingProgress = expeditionProgress.progress[expedition.id];
    const saved =
      existingProgress && !existingProgress.completed && existingProgress.currentStop === stopIndex
        ? true
        : saveExpeditionProgress(expedition.id, { currentStop: stopIndex, completed: false });
    expeditionProgress = readExpeditionProgress();
    if (!saved) expeditionProgress.available = false;
    syncUrl(true);
    renderExpeditionSurface();
  }

  function openExpeditionMap(expedition: PrehistoricExpedition, stopIndex: number): void {
    const stop = expedition.stops[stopIndex];
    const taxon = PREHISTORIC_TAXA.find((entry) => entry.slug === stop?.taxonSlug);
    if (!stop || !taxon) return;
    expeditionId = expedition.id;
    expeditionStop = stopIndex;
    era = expedition.era;
    selectedSlug = taxon.slug;
    selectedOccurrenceId = stop.occurrenceId;
    const saved = saveExpeditionProgress(expedition.id, {
      currentStop: stopIndex,
      completed: false,
    });
    expeditionProgress = readExpeditionProgress();
    if (!saved) expeditionProgress.available = false;
    history.replaceState(
      { fromCollection: true },
      "",
      stateUrl(era, query, null, null, expedition.id, stopIndex),
    );
    syncUrl(true);
    renderList();
    void renderDetail(taxon);
  }

  function exitExpedition(): void {
    expeditionId = null;
    expeditionStop = 0;
    selectedSlug = null;
    selectedOccurrenceId = null;
    expeditionMessage = "";
    syncUrl(false);
    renderList();
    renderExpeditionSurface();
  }

  function finishExpedition(expedition: PrehistoricExpedition): void {
    const saved = saveExpeditionProgress(expedition.id, {
      currentStop: expedition.stops.length - 1,
      completed: true,
    });
    expeditionProgress = readExpeditionProgress();
    if (!saved) expeditionProgress.available = false;
    expeditionMessage = "Field trip complete. Pick another animal or take the trip again any time.";
    expeditionId = null;
    expeditionStop = 0;
    selectedSlug = null;
    selectedOccurrenceId = null;
    syncUrl(false);
    renderList();
    renderExpeditionSurface();
  }

  function showExpedition(): void {
    activeRequest?.abort();
    activeMap?.destroy();
    activeMap = undefined;
    detail.replaceChildren();
    selectedSlug = null;
    selectedOccurrenceId = null;
    detail.hidden = true;
    back.hidden = true;
    if (expeditionId) {
      syncUrl(false);
      renderExpeditionSurface();
    } else {
      renderExpeditionSurface();
    }
  }

  const renderEraTabs = () => {
    eraTabs.replaceChildren();
    const labels: Record<LifeEraFilter, string> = {
      all: "All eras",
      Paleozoic: "Paleozoic",
      Mesozoic: "Mesozoic",
      Cenozoic: "Cenozoic",
    };
    for (const option of eras) {
      const button = makeButton(labels[option], "life-era-tab");
      button.setAttribute("aria-pressed", String(era === option));
      button.addEventListener("click", () => {
        if (era === option) return;
        era = option;
        syncUrl(true);
        renderEraTabs();
        eraTabs.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
        renderList();
      });
      eraTabs.append(button);
    }
  };

  const renderList = () => {
    const matches = filterPrehistoricTaxa(PREHISTORIC_TAXA, query, era);
    random.disabled = !matches.length;
    resultCount.textContent = matches.length + (matches.length === 1 ? " animal" : " animals");
    list.replaceChildren();
    if (!matches.length) {
      const empty = document.createElement("div");
      empty.className = "life-list-empty";
      const title = document.createElement("strong");
      title.textContent = "No animals match";
      const copy = document.createElement("p");
      copy.textContent = "Try another name or clear the era filter.";
      const clear = makeButton("Clear search", "life-clear-button");
      clear.addEventListener("click", () => {
        query = "";
        search.value = "";
        syncUrl(false);
        renderList();
        search.focus();
      });
      empty.append(title, copy, clear);
      list.append(empty);
      return;
    }
    for (const taxon of matches) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "life-animal";
      button.setAttribute("aria-pressed", String(taxon.slug === selectedSlug));
      button.dataset.species = taxon.slug;
      const art = portrait(taxon);
      const copy = document.createElement("span");
      copy.className = "life-animal__copy";
      const common = document.createElement("strong");
      common.textContent = taxon.name;
      const scientific = document.createElement("em");
      scientific.textContent = taxon.scientificName;
      const eraName = document.createElement("small");
      eraName.textContent = taxon.era;
      copy.append(common, scientific, eraName);
      const arrow = document.createElement("span");
      arrow.className = "life-animal__arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.innerHTML = '<i data-lucide="arrow-up-right"></i>';
      button.append(art, copy, arrow);
      button.addEventListener("click", () => selectTaxon(taxon, true));
      list.append(button);
    }
    createIcons({ icons, root: list });
  };

  const showLoading = (taxon: PrehistoricTaxon) => {
    activeRequest?.abort();
    activeRequest = new AbortController();
    activeMap?.destroy();
    activeMap = undefined;
    detail.replaceChildren(detailHeading(taxon, activeRequest.signal));
    const loading = document.createElement("div");
    loading.className = "life-map-skeleton";
    loading.setAttribute("role", "status");
    loading.textContent = "Loading documented fossil finds…";
    detail.append(loading);
    createIcons({ icons, root });
  };

  const renderDetail = async (taxon: PrehistoricTaxon, restoreSiteId: string | null = null) => {
    collection.hidden = intro.hidden = true;
    expeditionSurface.hidden = true;
    back.hidden = detail.hidden = false;
    back.innerHTML =
      '<i data-lucide="arrow-left" aria-hidden="true"></i>' +
      (expeditionId ? "Back to field trip" : "Back to collection");
    showLoading(taxon);
    const heading = detail.querySelector("h2")!;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
    const expedition = PREHISTORIC_EXPEDITIONS.find((entry) => entry.id === expeditionId);
    const expeditionStopData = expedition?.stops[expeditionStop];
    if (expedition && expeditionStopData) {
      const tripContext = document.createElement("div");
      tripContext.className = "life-detail__expedition";
      const status = document.createElement("p");
      status.textContent =
        "Field trip · stop " + (expeditionStop + 1) + " of " + expedition.stops.length;
      const next = makeButton(
        expeditionStop === expedition.stops.length - 1 ? "Finish field trip" : "Next stop",
        "life-detail__expedition-next",
      );
      next.addEventListener("click", () =>
        expeditionStop === expedition.stops.length - 1
          ? finishExpedition(expedition)
          : openExpeditionMap(expedition, expeditionStop + 1),
      );
      tripContext.append(status, next);
      detail.querySelector(".life-detail__heading")?.append(tripContext);
      createIcons({ icons, root: detail });
    }
    const controller = activeRequest!;
    try {
      const response = await fetch("/api/life-occurrences?tid=" + encodeURIComponent(taxon.tid), {
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("occurrence_request_failed");
      const data = (await response.json()) as OccurrenceResponse;
      if (selectedSlug !== taxon.slug) return;
      detail.querySelector(".life-map-skeleton")?.remove();
      if (!data.records.length) {
        const empty = document.createElement("section");
        empty.className = "life-map-empty";
        empty.setAttribute("role", "status");
        const title = document.createElement("h3");
        title.textContent = "No mapped fossil finds";
        const copy = document.createElement("p");
        copy.textContent =
          "The database has no georeferenced occurrences for this species in the current sample.";
        empty.append(title, copy);
        detail.append(empty);
        return;
      }

      const mapFrame = document.createElement("div");
      mapFrame.className = "life-map-frame";
      mapFrame.setAttribute("role", "region");
      mapFrame.setAttribute("aria-label", "Map of documented " + taxon.name + " fossil finds");
      const mapElement = document.createElement("div");
      mapElement.className = "life-map";
      mapFrame.append(mapElement);
      const mapNote = document.createElement("span");
      mapNote.className = "life-map-note";
      mapNote.innerHTML = '<i data-lucide="map-pin" aria-hidden="true"></i> Recorded fossil finds';
      mapFrame.append(mapNote);
      detail.append(mapFrame);

      const summary = document.createElement("p");
      summary.className = "life-occurrence-summary";
      summary.textContent =
        data.recordsReturned +
        " mapped " +
        (data.recordsReturned === 1 ? "find" : "finds") +
        " · " +
        ageLabel(data.records);
      if (data.capped) summary.textContent += " · showing a sample";
      detail.append(summary);

      const siteDetails = document.createElement("p");
      siteDetails.className = "life-selected-site";
      siteDetails.setAttribute("aria-live", "polite");
      siteDetails.setAttribute("aria-atomic", "true");
      siteDetails.textContent =
        "Select a point on the map or a locality below to inspect a fossil find.";
      detail.append(siteDetails);
      let selectedSite: string | null = data.records.some((site) => site.id === restoreSiteId)
        ? restoreSiteId
        : data.records.some((site) => site.id === selectedOccurrenceId)
          ? selectedOccurrenceId
          : null;
      if (selectedOccurrenceId && !selectedSite) {
        selectedOccurrenceId = null;
        syncUrl(false);
      }
      const restoredSite = data.records.find((site) => site.id === selectedSite);
      if (restoredSite) updateSiteDetails(siteDetails, restoredSite);
      const onSelect = (site: LifeOccurrence) => {
        selectedSite = site.id;
        selectedOccurrenceId = site.id;
        syncUrl(false);
        updateSiteDetails(siteDetails, site);
        detail.querySelectorAll<HTMLButtonElement>(".life-site-row").forEach((row) => {
          row.setAttribute("aria-pressed", String(row.dataset.siteId === site.id));
        });
      };
      const placeholderList = renderSiteList(data.records, undefined, onSelect, selectedSite);
      detail.append(placeholderList);
      const showMapFailure = () => {
        if (selectedSlug !== taxon.slug || controller.signal.aborted || !mapFrame.isConnected)
          return;
        activeMap?.destroy();
        activeMap = undefined;
        const currentList = detail.querySelector(".life-sites-list");
        currentList?.replaceWith(renderSiteList(data.records, undefined, onSelect, selectedSite));
        const failed = document.createElement("div");
        failed.className = "life-map-error";
        failed.setAttribute("role", "status");
        const title = document.createElement("h3");
        title.textContent = "Map unavailable";
        const copy = document.createElement("p");
        copy.textContent = "The fossil localities are still available in the list below.";
        const retry = makeButton("Try again", "life-retry-button");
        retry.addEventListener("click", () => void renderDetail(taxon, selectedSite));
        failed.append(title, copy, retry);
        mapFrame.replaceWith(failed);
        mapNote.remove();
      };
      let mapController: LifeMap;
      try {
        mapController = await createLifeMap(mapElement, data.records, onSelect);
      } catch {
        showMapFailure();
        return;
      }
      if (selectedSlug !== taxon.slug || controller.signal.aborted) {
        mapController.destroy();
        return;
      }
      activeMap = mapController;
      placeholderList.replaceWith(renderSiteList(data.records, activeMap, onSelect, selectedSite));
      if (selectedSite) activeMap.focus(selectedSite);
      activeMap.map.on("webglcontextlost", showMapFailure);
      mapElement.dataset.ready = "true";
      createIcons({ icons, root });
    } catch {
      if (controller.signal.aborted || selectedSlug !== taxon.slug) return;
      detail.querySelector(".life-map-skeleton")?.remove();
      const failed = document.createElement("div");
      failed.className = "life-map-error";
      const title = document.createElement("h3");
      title.textContent = "Fossil finds could not be loaded";
      const copy = document.createElement("p");
      copy.textContent = "We couldn’t retrieve the fossil records. Please try again.";
      const retry = makeButton("Try again", "life-retry-button");
      retry.addEventListener("click", () => void renderDetail(taxon));
      failed.append(title, copy, retry);
      detail.append(failed);
    }
  };

  function selectTaxon(taxon: PrehistoricTaxon, push: boolean): void {
    selectedSlug = taxon.slug;
    selectedOccurrenceId = null;
    syncUrl(push);
    renderList();
    void renderDetail(taxon);
  }

  const clearSelection = (push: boolean) => {
    activeRequest?.abort();
    activeMap?.destroy();
    activeMap = undefined;
    const previous = selectedSlug;
    selectedSlug = null;
    if (push) syncUrl(false);
    detail.replaceChildren();
    detail.hidden = back.hidden = true;
    collection.hidden = intro.hidden = false;
    createIcons({ icons, root });
    renderList();
    renderExpeditionSurface();
    if (previous)
      (
        list.querySelector<HTMLButtonElement>('[data-species="' + previous + '"]') ?? search
      ).focus();
  };

  search.addEventListener("input", () => {
    query = search.value;
    syncUrl(false);
    renderList();
  });
  root.querySelector<HTMLButtonElement>(".life-search__clear")!.addEventListener("click", () => {
    query = "";
    search.value = "";
    syncUrl(false);
    renderList();
    search.focus();
  });
  window.addEventListener("popstate", () => {
    const next = readState();
    era = next.era;
    query = next.query;
    search.value = query;
    renderEraTabs();
    expeditionId = next.expedition;
    expeditionStop = next.stop;
    selectedOccurrenceId = next.occurrence;
    if (next.slug) {
      selectedSlug = next.slug;
      renderList();
      const taxon = PREHISTORIC_TAXA.find((candidate) => candidate.slug === selectedSlug);
      if (taxon) void renderDetail(taxon);
    } else if (expeditionId) showExpedition();
    else clearSelection(false);
  });

  renderEraTabs();
  renderList();
  if (selectedSlug) {
    const initialTaxon = PREHISTORIC_TAXA.find((taxon) => taxon.slug === selectedSlug);
    if (initialTaxon) void renderDetail(initialTaxon);
  } else renderExpeditionSurface();
  createIcons({ icons, root });
}
