import { PREHISTORIC_TAXA, taxonNameLabels, type PrehistoricTaxon } from "utils";
import { serializeUrl, type Era } from "../url.ts";
import type { SavedFind } from "./selection.ts";

/** A bookmark describes its origin as data, so destinations are built locally. */
export type NotebookItem =
  | {
      version: 1;
      kind: "explore";
      taxonId: string;
      displayName: string;
      scientificName: string;
      era: Era;
      country: string;
      find: SavedFind;
    }
  | {
      version: 1;
      kind: "prehistoric-life";
      taxonId: string;
      displayName: string;
      scientificName: string;
      era: Era;
      slug: string;
    };

export function notebookItemFromFind(find: SavedFind): NotebookItem | null {
  if (!["Paleozoic", "Mesozoic", "Cenozoic"].includes(find.era)) return null;
  const labels = taxonNameLabels(find.card);
  return {
    version: 1,
    kind: "explore",
    taxonId: find.card.tid,
    displayName: labels.primary,
    scientificName: labels.scientific ?? find.card.tna,
    era: find.era as Era,
    country: find.country,
    find,
  };
}

export function notebookItemFromTaxon(taxon: PrehistoricTaxon): NotebookItem {
  return {
    version: 1,
    kind: "prehistoric-life",
    taxonId: taxon.tid,
    displayName: taxon.name,
    scientificName: taxon.scientificName,
    era: taxon.era,
    slug: taxon.slug,
  };
}

export function notebookItemKey(item: NotebookItem): string {
  return item.kind === "explore"
    ? JSON.stringify([item.kind, item.taxonId, item.country, item.era])
    : JSON.stringify([item.kind, item.slug]);
}

export function notebookItemUrl(item: NotebookItem): string | null {
  if (item.kind === "explore") {
    return `/explore?${serializeUrl(item.country, item.era, item.taxonId)}`;
  }
  if (!PREHISTORIC_TAXA.some((taxon) => taxon.slug === item.slug && taxon.tid === item.taxonId))
    return null;
  return `/prehistoric-life?${new URLSearchParams({ species: item.slug })}`;
}
