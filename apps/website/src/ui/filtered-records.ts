import type { TaxonCard } from "utils";

export type FilteredRecords = { active: boolean; records: TaxonCard[] };

let current: FilteredRecords = { active: false, records: [] };
const listeners = new Set<(state: FilteredRecords) => void>();

export function getFilteredRecords(): FilteredRecords {
  return current;
}

export function setFilteredRecords(state: FilteredRecords): void {
  current = state;
  listeners.forEach((listener) => listener(current));
}

export function subscribeFilteredRecords(listener: (state: FilteredRecords) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
