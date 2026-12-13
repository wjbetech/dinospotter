import { selectFind, selectedFind, readSavedFinds, toggleSaved } from "./selection.ts";
import {
  page,
  spriteFor,
  taxonNameLabels,
  taxonOccurrenceCount,
  type TaxonCard,
  type TaxonDetail,
} from "utils";
import { openTaxon } from "./modal.ts";
import { store } from "../store";
import { parseUrl, serializeUrl } from "../url";
const detailCache = new Map<string, TaxonDetail>();
export async function openCardModal(card: TaxonCard, returnTo: HTMLElement): Promise<void> {
  const cached = detailCache.get(card.tid);
  const dialog = openTaxon(
    card,
    cached ?? {
      tid: card.tid,
      tna: card.tna,
      rank: "Loading taxon details…",
      authority: "",
      parentTid: "",
      occurrenceCount: null,
      pbdbUrl: "",
    },
    returnTo,
  );
  if (!dialog) return;
  selectFind(card.tid);
  history.replaceState(
    null,
    "",
    "?" +
      serializeUrl(
        store.getState().countryCode,
        store.getState().era,
        card.tid,
        parseUrl(location.search).filters,
      ),
  );
  if (cached) return;
  const metadata = dialog.querySelector<HTMLElement>(".taxon-metadata")!;
  const retry = dialog.querySelector<HTMLButtonElement>(".specimen-retry")!;
  const loadDetails = async () => {
    retry.hidden = true;
    metadata.dataset.state = "loading";
    metadata.textContent = "Loading taxon details…";
    try {
      const response = await fetch(`/api/taxon?id=${encodeURIComponent(card.tid)}`);
      if (!response.ok) throw new Error("upstream");
      const detail = (await response.json()) as TaxonDetail;
      detailCache.set(card.tid, detail);
      metadata.dataset.state = "ready";
      metadata.textContent =
        [detail.rank, detail.authority].filter(Boolean).join(" · ") || "Taxon details loaded.";
    } catch {
      metadata.dataset.state = "error";
      metadata.textContent =
        "Additional details could not be loaded. Try again or view the source.";
      retry.hidden = false;
    }
  };
  retry.addEventListener("click", () => void loadDetails());
  await loadDetails();
}
export function renderCards(wrap: HTMLElement, cards: TaxonCard[]): () => void {
  let num = 0;
  const syncSaves = () =>
    wrap
      .querySelectorAll(".record-row")
      .forEach((row) => row.dispatchEvent(new Event("notebook-sync")));
  window.addEventListener("saved-finds-change", syncSaves);
  window.addEventListener("storage", syncSaves);
  const sentinel = document.createElement("div");
  sentinel.classList.add("sentinel");
  function appendNext(): void {
    if (!sentinel.isConnected && num > 0) {
      io.disconnect();
      return;
    }
    const next = page(cards, num++);
    if (!next.length) {
      io.disconnect();
      return;
    }
    wrap.append(...next.map(renderCard));
    if (num * 48 >= cards.length) io.disconnect();
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) appendNext();
    },
    { root: wrap, rootMargin: "0px 0px 160px 0px" },
  );
  appendNext();
  wrap.append(sentinel);
  io.observe(sentinel);
  return () => {
    io.disconnect();
    window.removeEventListener("saved-finds-change", syncSaves);
    window.removeEventListener("storage", syncSaves);
  };
}
export function renderCard(card: TaxonCard): HTMLElement {
  const row = document.createElement("div");
  row.className = "record-row";
  const el = document.createElement("article");
  el.className =
    "card flex min-h-[4.25rem] cursor-pointer items-center gap-3 border-b border-boundary py-2 transition-colors hover:bg-inset focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";
  el.dataset.tid = card.tid;
  el.classList.toggle("is-selected", selectedFind() === card.tid);
  if (selectedFind() === card.tid) el.setAttribute("aria-current", "true");
  else el.removeAttribute("aria-current");
  el.addEventListener("mouseenter", () => selectFind(card.tid));
  el.addEventListener("focus", () => selectFind(card.tid));
  el.tabIndex = 0;
  el.setAttribute("role", "button");
  const labels = taxonNameLabels(card);
  const accessibleName = labels.scientific
    ? `${labels.primary}, ${labels.scientific}`
    : labels.primary;
  el.setAttribute("aria-label", `${accessibleName}, ${card.eag} to ${card.lag} million years ago`);
  el.addEventListener("click", () => void openCardModal(card, el));
  el.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      void openCardModal(card, el);
    }
  });
  const figure = document.createElement("div");
  figure.className =
    "figure flex h-12 w-[3.25rem] shrink-0 items-center justify-center rounded-md border border-boundary bg-inset p-1";
  const art = document.createElement("span");
  const kind = spriteFor(card.tna, card);
  art.className = "taxon-art";
  art.classList.add("h-[2.375rem]!", "w-10!", "flex-[0_0_40px]!");
  art.dataset.kind = kind;
  art.setAttribute("aria-hidden", "true");
  art.style.setProperty("--silhouette", `url('/sprites/${kind}.svg')`);
  figure.append(art);
  const title = document.createElement("h3");
  title.textContent = labels.primary;
  title.className = "m-0 text-base font-semibold leading-snug text-ink";
  const caption = document.createElement("div");
  caption.className = "min-w-0 [overflow-wrap:anywhere]";
  caption.append(title);
  if (labels.scientific) {
    const scientific = document.createElement("small");
    scientific.textContent = labels.scientific;
    scientific.className = "mt-1 block text-[length:var(--text-caption)] text-muted";
    caption.append(scientific);
  }
  const age = document.createElement("small");
  age.className = "record-age";
  age.textContent = `${card.eag}–${card.lag} million years ago`;
  const details = document.createElement("div");
  details.className = "record-meta";
  details.append(age);
  if (card.sfm) {
    const formation = document.createElement("small");
    formation.textContent = card.sfm;
    details.prepend(formation);
  }
  const occurrenceCount = taxonOccurrenceCount(card);
  if (occurrenceCount) {
    const sites = document.createElement("small");
    sites.textContent = `${occurrenceCount} occurrence ${occurrenceCount === 1 ? "record" : "records"}`;
    details.append(sites);
  }
  caption.append(details);
  el.append(figure, caption);
  const save = document.createElement("button");
  save.type = "button";
  save.className = "record-save";
  const updateSave = () => {
    const context = store.getState();
    const storage = readSavedFinds();
    const saved = storage.finds.some(
      (find) =>
        find.card.tid === card.tid &&
        find.country === context.countryCode &&
        find.era === context.era,
    );
    save.disabled = !storage.available || !context.countryCode;
    save.textContent = saved ? "Saved" : "Save";
    save.setAttribute(
      "aria-label",
      `${saved ? "Remove" : "Save"} ${labels.primary} ${saved ? "from" : "to"} notebook`,
    );
    save.setAttribute("aria-pressed", String(saved));
  };
  save.addEventListener("click", () => {
    const context = store.getState();
    if (
      context.countryCode &&
      !toggleSaved({ card, country: context.countryCode, era: context.era })
    ) {
      save.textContent = "Could not save";
    } else updateSave();
  });
  updateSave();
  row.addEventListener("notebook-sync", updateSave);
  row.append(el, save);
  return row;
}
