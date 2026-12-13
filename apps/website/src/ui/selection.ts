import type { TaxonCard } from "utils";
let active: string | null = null;
const listeners = new Map<HTMLElement, (tid: string | null) => void>();
export const selectedFind = () => active;
export function selectFind(tid: string | null): void {
  const changed = active !== tid;
  active = tid;
  document.querySelectorAll<HTMLElement>(".card[data-tid], .callout[data-tid]").forEach((el) => {
    el.classList.toggle("is-selected", el.dataset.tid === tid);
    if (el.dataset.tid === tid) el.setAttribute("aria-current", "true");
    else el.removeAttribute("aria-current");
  });
  if (changed) listeners.forEach((fn) => fn(tid));
}
export function onSelection(owner: HTMLElement, fn: (tid: string | null) => void): void {
  listeners.set(owner, fn);
}
export interface SavedFind {
  card: TaxonCard;
  country: string;
  era: string;
}
const key = "dinospotter:saved:v1";
export function readSavedFinds(): { finds: SavedFind[]; available: boolean } {
  let raw: string | null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    return { finds: [], available: false };
  }
  if (raw === null) return { finds: [], available: true };
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value)
      ? {
          finds: value.filter(
            (item) =>
              item?.card &&
              typeof item.card.tid === "string" &&
              typeof item.card.tna === "string" &&
              Array.isArray(item.card.sites) &&
              typeof item.country === "string" &&
              typeof item.era === "string",
          ),
          available: true,
        }
      : { finds: [], available: false };
  } catch {
    return { finds: [], available: false };
  }
}
export function savedFinds(): SavedFind[] {
  return readSavedFinds().finds;
}
export function toggleSaved(find: SavedFind): boolean {
  const stored = readSavedFinds();
  if (!stored.available) return false;
  const exists = stored.finds.some(
    (item) =>
      item.card.tid === find.card.tid && item.country === find.country && item.era === find.era,
  );
  return setSaved(find, !exists);
}
export function setSaved(find: SavedFind, shouldSave: boolean): boolean {
  const stored = readSavedFinds();
  if (!stored.available) return false;
  const next = stored.finds.filter(
    (item) =>
      !(item.card.tid === find.card.tid && item.country === find.country && item.era === find.era),
  );
  if (shouldSave) next.push(find);
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event("saved-finds-change"));
  return true;
}
