import { readSavedFinds, toggleSaved } from "./selection.ts";
import {
  spriteFor,
  taxonNameLabels,
  taxonOccurrenceCount,
  pbdbRecordTextUrl,
  COUNTRIES,
} from "utils";
import type { TaxonCard, TaxonDetail } from "utils";
import { parseUrl, serializeUrl } from "../url.ts";
import { store } from "../store.ts";

export function openTaxon(
  card: TaxonCard,
  detail: TaxonDetail,
  returnTo: HTMLElement,
): HTMLDialogElement | null {
  if (document.querySelector("dialog[open]")) return null;
  const context = store.getState();
  const dialog = document.createElement("dialog");
  dialog.className = "modal-panel";
  dialog.setAttribute("aria-labelledby", "taxon-title");
  const topbar = document.createElement("div");
  topbar.className = "specimen-topbar";
  const eyebrow = document.createElement("p");
  eyebrow.className = "specimen-eyebrow";
  eyebrow.textContent = "Fossil record";
  const era = document.createElement("span");
  era.className = "specimen-era";
  era.textContent = context.era;
  const close = document.createElement("button");
  close.className = "specimen-close";
  close.textContent = "Close";
  close.addEventListener("click", () => dialog.close());
  topbar.append(eyebrow, era, close);
  const hero = document.createElement("div");
  hero.className = "specimen-hero";
  const title = document.createElement("h2");
  title.id = "taxon-title";
  const labels = taxonNameLabels(card);
  title.textContent = labels.primary;
  let scientificName: HTMLParagraphElement | undefined;
  if (labels.scientific) {
    scientificName = document.createElement("p");
    scientificName.className = "taxon-scientific-name";
    scientificName.textContent = labels.scientific;
  }
  const summary = document.createElement("p");
  summary.className = "specimen-summary";
  summary.textContent = "A fossil taxon recorded in this country and era.";
  const metadata = document.createElement("p");
  metadata.className = "taxon-metadata";
  metadata.setAttribute("role", "status");
  metadata.textContent =
    [detail.rank, detail.authority].filter(Boolean).join(" · ") || "Taxonomic details";
  const retry = document.createElement("button");
  retry.className = "specimen-retry";
  retry.textContent = "Retry details";
  retry.hidden = true;
  const link = document.createElement("a");
  link.className = "specimen-source";
  link.textContent = "View PBDB taxon data (text)";
  link.href = pbdbRecordTextUrl("taxon", card.tid);
  link.hidden = !pbdbRecordTextUrl("taxon", card.tid);
  link.target = "_blank";
  link.rel = "noreferrer";
  const art = document.createElement("span");
  art.className = "taxon-art detail-art";
  art.dataset.kind = spriteFor(card.tna, card);
  art.style.setProperty("--silhouette", "url(/sprites/" + art.dataset.kind + ".svg)");
  art.setAttribute("aria-hidden", "true");
  const artPanel = document.createElement("div");
  artPanel.className = "specimen-art-panel";
  artPanel.append(art);
  const heading = document.createElement("div");
  heading.className = "specimen-heading";
  heading.append(title);
  if (scientificName) heading.append(scientificName);
  heading.append(summary);
  hero.append(artPanel, heading);
  const age = document.createElement("div");
  age.className = "specimen-age";
  const ageLabel = document.createElement("span");
  ageLabel.className = "specimen-age-label";
  ageLabel.textContent = "Recorded age range";
  const ageRange = document.createElement("strong");
  ageRange.textContent = `${card.eag}–${card.lag} Ma`;
  const ageUnit = document.createElement("small");
  ageUnit.textContent = "million years ago";
  age.append(ageLabel, ageRange, ageUnit);
  const save = document.createElement("button");
  save.className = "specimen-save";
  save.type = "button";
  const saveStatus = document.createElement("span");
  saveStatus.className = "specimen-save-status";
  saveStatus.setAttribute("role", "status");
  const updateSave = () => {
    const storage = readSavedFinds();
    save.disabled = !storage.available;
    saveStatus.textContent = storage.available
      ? ""
      : "Browser storage is unavailable. This find cannot be saved or removed.";
    const saved = storage.finds.some(
      (find) =>
        find.card.tid === card.tid &&
        find.country === context.countryCode &&
        find.era === context.era,
    );
    save.textContent = storage.available
      ? saved
        ? "Remove saved find"
        : "Save find"
      : "Saving unavailable";
    save.setAttribute("aria-pressed", String(saved));
  };
  updateSave();
  const syncSavedState = () => updateSave();
  window.addEventListener("saved-finds-change", syncSavedState);
  window.addEventListener("storage", syncSavedState);
  save.addEventListener("click", () => {
    if (
      context.countryCode &&
      toggleSaved({ card, country: context.countryCode, era: context.era })
    ) {
      updateSave();
      saveStatus.textContent = "";
    } else {
      saveStatus.textContent = "This find could not be saved. Browser storage is unavailable.";
    }
  });
  const facts = document.createElement("dl");
  facts.className = "specimen-facts";
  const country =
    COUNTRIES.find((item) => item.countryCode === context.countryCode)?.name ??
    context.countryCode ??
    "Not recorded";
  for (const [label, value] of [
    ["Location", country],
    ["Formation", card.sfm || "Not recorded"],
    ["Occurrence records", String(taxonOccurrenceCount(card))],
  ]) {
    const fact = document.createElement("div");
    const term = document.createElement("dt");
    term.textContent = label;
    const description = document.createElement("dd");
    description.textContent = value;
    fact.append(term, description);
    facts.append(fact);
  }
  const evidence = document.createElement("section");
  evidence.className = "specimen-evidence";
  const evidenceHeading = document.createElement("h3");
  evidenceHeading.textContent = "Identification";
  evidence.append(evidenceHeading, metadata, retry);
  const actions = document.createElement("div");
  actions.className = "specimen-actions";
  const share = document.createElement("button");
  share.className = "specimen-share";
  share.type = "button";
  share.textContent = "Copy find link";
  const shareStatus = document.createElement("span");
  shareStatus.className = "specimen-share-status";
  shareStatus.setAttribute("role", "status");
  share.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      shareStatus.textContent = "Link copied";
    } catch {
      shareStatus.textContent = "Copy unavailable in this browser";
    }
  });
  actions.append(save, saveStatus, share, shareStatus);
  dialog.append(topbar, hero, age, facts, evidence, actions, link);
  dialog.addEventListener("click", (event) => {
    const rect = dialog.getBoundingClientRect();
    if (
      event.target === dialog &&
      (event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom)
    )
      dialog.close();
  });
  dialog.addEventListener(
    "close",
    () => {
      const returnToTid = returnTo.dataset.tid;
      dialog.remove();
      window.removeEventListener("saved-finds-change", syncSavedState);
      window.removeEventListener("storage", syncSavedState);
      if (!document.querySelector("dialog[open]")) document.body.style.overflow = "";
      const current = parseUrl(location.search);
      if (
        dialog.dataset.historyNavigation !== "true" &&
        current.countryCode === context.countryCode &&
        current.era === context.era &&
        (current.txn === card.tid || `txn:${current.txn}` === card.tid)
      ) {
        history.replaceState(
          null,
          "",
          `?${serializeUrl(current.countryCode, current.era, null, current.filters)}${location.hash}`,
        );
      }
      if (dialog.dataset.historyNavigation === "true") return;
      if (returnTo.isConnected) returnTo.focus({ preventScroll: true });
      else if (returnToTid) {
        const replacement = [...document.querySelectorAll<HTMLElement>(".callout")].find(
          (callout) => callout.dataset.tid === returnToTid,
        );
        replacement?.focus({ preventScroll: true });
      }
    },
    { once: true },
  );
  document.body.append(dialog);
  dialog.showModal();
  close.focus();
  document.body.style.overflow = "hidden";
  return dialog;
}
