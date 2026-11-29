import { savedFinds, toggleSaved } from "./selection.ts";
import { artworkFor, taxonNameLabels } from "utils";
import type { TaxonCard, TaxonDetail } from "utils";
import { parseUrl, serializeUrl } from "../url.ts";
import { store } from "../store.ts";

export function openTaxon(
  card: TaxonCard,
  detail: TaxonDetail,
  returnTo: HTMLElement,
): HTMLDialogElement | null {
  if (document.querySelector("dialog[open]")) return null;
  const dialog = document.createElement("dialog");
  dialog.className = "modal-panel";
  dialog.setAttribute("aria-labelledby", "taxon-title");
  const close = document.createElement("button");
  close.className = "specimen-close";
  close.textContent = "Close";
  close.addEventListener("click", () => dialog.close());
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
  summary.textContent = `${card.eag}–${card.lag} Ma · ${card.sfm || "Formation not recorded"}`;
  const metadata = document.createElement("p");
  metadata.className = "taxon-metadata";
  metadata.setAttribute("role", "status");
  metadata.textContent = detail.rank;
  const retry = document.createElement("button");
  retry.className = "specimen-retry";
  retry.textContent = "Retry details";
  retry.hidden = true;
  const link = document.createElement("a");
  link.textContent = "Paleobiology Database record";
  link.href = `https://paleobiodb.org/classic/checkTaxonInfo?taxon_no=${encodeURIComponent(card.tid.replace(/^txn:/, ""))}`;
  const art = document.createElement("span");
  art.className = "taxon-art detail-art";
  art.dataset.kind = artworkFor(card.tna, card);
  art.style.setProperty("--silhouette", "url(/sprites/" + art.dataset.kind + ".svg)");
  art.setAttribute("aria-hidden", "true");
  const save = document.createElement("button");
  save.className = "specimen-save";
  const context = store.getState();
  const updateSave = () => {
    const saved = savedFinds().some(
      (find) =>
        find.card.tid === card.tid &&
        find.country === context.countryCode &&
        find.era === context.era,
    );
    save.textContent = saved ? "Remove saved find" : "Save find";
    save.setAttribute("aria-pressed", String(saved));
  };
  updateSave();
  save.addEventListener("click", () => {
    if (
      context.countryCode &&
      toggleSaved({ card, country: context.countryCode, era: context.era })
    )
      updateSave();
    else save.textContent = "Storage unavailable in this browser";
  });
  const facts = document.createElement("dl");
  facts.className = "specimen-facts";
  for (const [label, value] of [
    ["Age", `${card.eag}–${card.lag} million years ago`],
    ["Formation", card.sfm || "Not recorded"],
    ["Recorded sites", String(card.siteCount ?? card.sites.length)],
    ["Era", context.era],
  ]) {
    const term = document.createElement("dt");
    term.textContent = label;
    const description = document.createElement("dd");
    description.textContent = value;
    facts.append(term, description);
  }
  summary.textContent = "A fossil taxon recorded in this country and era.";
  link.textContent = "View this record in the Paleobiology Database";
  dialog.append(close, title);
  if (scientificName) dialog.append(scientificName);
  dialog.append(art, summary, facts, metadata, retry, save, link);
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
      document.body.style.overflow = "";
      history.replaceState(
        null,
        "",
        `?${serializeUrl(store.getState().countryCode, store.getState().era, null, parseUrl(location.search).filters)}`,
      );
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
