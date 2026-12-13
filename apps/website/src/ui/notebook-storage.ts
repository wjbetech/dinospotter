import { PREHISTORIC_TAXA, type PrehistoricTaxon } from "utils";
import {
  notebookItemFromFind,
  notebookItemFromTaxon,
  type NotebookItem,
} from "./notebook-model.ts";
import { readSavedFinds, toggleSaved } from "./selection.ts";

const lifeKey = "dinospotter:notebook:life:v1";

function readLife(): { slugs: string[]; available: boolean } {
  try {
    const raw = localStorage.getItem(lifeKey);
    if (raw === null) return { slugs: [], available: true };
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value) || !value.every((entry) => typeof entry === "string")) {
      return { slugs: [], available: false };
    }
    return { slugs: value, available: true };
  } catch {
    return { slugs: [], available: false };
  }
}

export function readNotebook(): { items: NotebookItem[]; available: boolean } {
  const existing = readSavedFinds();
  const life = readLife();
  const items = existing.finds.map(notebookItemFromFind).filter((item) => item !== null);
  for (const slug of life.slugs) {
    const taxon = PREHISTORIC_TAXA.find((entry) => entry.slug === slug);
    if (taxon) items.push(notebookItemFromTaxon(taxon));
  }
  return { items, available: existing.available && life.available };
}

export function toggleLifeSaved(taxon: PrehistoricTaxon): boolean {
  const current = readLife();
  if (!current.available || !readSavedFinds().available) return false;
  const next = current.slugs.includes(taxon.slug)
    ? current.slugs.filter((slug) => slug !== taxon.slug)
    : [...current.slugs, taxon.slug];
  try {
    localStorage.setItem(lifeKey, JSON.stringify(next));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event("saved-finds-change"));
  return true;
}

export function removeNotebookItem(item: NotebookItem): boolean {
  if (item.kind === "explore") return toggleSaved(item.find);
  const taxon = PREHISTORIC_TAXA.find(
    (entry) => entry.slug === item.slug && entry.tid === item.taxonId,
  );
  return taxon ? toggleLifeSaved(taxon) : false;
}
