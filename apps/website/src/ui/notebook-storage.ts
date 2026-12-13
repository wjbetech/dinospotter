import { PREHISTORIC_TAXA, type PrehistoricTaxon } from "utils";
import {
  notebookItemFromFind,
  notebookItemFromTaxon,
  type NotebookItem,
} from "./notebook-model.ts";
import { readSavedFinds, setSaved } from "./selection.ts";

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
  return setLifeSaved(taxon, !current.slugs.includes(taxon.slug));
}

function setLifeSaved(taxon: PrehistoricTaxon, shouldSave: boolean): boolean {
  const current = readLife();
  if (!current.available || !readSavedFinds().available) return false;
  const next = current.slugs.filter((slug) => slug !== taxon.slug);
  if (shouldSave) next.push(taxon.slug);
  try {
    localStorage.setItem(lifeKey, JSON.stringify(next));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event("saved-finds-change"));
  return true;
}

export function removeNotebookItem(item: NotebookItem): boolean {
  return setNotebookItem(item, false);
}

export function setNotebookItem(item: NotebookItem, shouldSave: boolean): boolean {
  if (item.kind === "explore") return setSaved(item.find, shouldSave);
  const taxon = PREHISTORIC_TAXA.find(
    (entry) => entry.slug === item.slug && entry.tid === item.taxonId,
  );
  return taxon ? setLifeSaved(taxon, shouldSave) : false;
}
