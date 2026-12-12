import type { FossilCategory } from "utils";
import { COUNTRIES } from "utils";
export type { FossilCategory } from "utils";

export type Era = "Paleozoic" | "Mesozoic" | "Cenozoic";

export interface ExploreFilters {
  query: string;
  category: FossilCategory;
  formation: string;
  interval: string;
}

function normalizeCountryCode(countryCode: string): string {
  const trimmedCountryCode = countryCode.trim().toUpperCase();
  return trimmedCountryCode === "GB" ? "UK" : trimmedCountryCode;
}

export function parseUrl(str: string): {
  countryCode: string | null;
  era: Era;
  txn: string | null;
  filters: ExploreFilters;
} {
  const params = new URLSearchParams(str);
  const rawCountryCode = params.get("cc");
  const normalizedCountry = rawCountryCode?.trim() ? normalizeCountryCode(rawCountryCode) : null;
  const countryCode = COUNTRIES.some((country) => country.countryCode === normalizedCountry)
    ? normalizedCountry
    : null;
  const paramsEra = params.get("era")?.toLowerCase();
  const era: Era =
    paramsEra === "paleozoic" ? "Paleozoic" : paramsEra === "cenozoic" ? "Cenozoic" : "Mesozoic";
  const category = params.get("category");
  const filters: ExploreFilters = {
    query: params.get("q") ?? "",
    category:
      category &&
      [
        "dinosaur",
        "invertebrate",
        "plant",
        "trace",
        "mammal",
        "marine",
        "bird",
        "pterosaur",
        "amphibian",
        "other",
      ].includes(category)
        ? (category as FossilCategory)
        : "all",
    formation: params.get("formation") ?? "",
    interval: params.get("interval") ?? "",
  };
  return {
    countryCode,
    era,
    txn: rawCountryCode && !countryCode ? null : params.get("txn"),
    filters,
  };
}

export function serializeUrl(
  countryCode: string | null,
  era: Era,
  txn?: string | null,
  filters?: ExploreFilters,
): string {
  const params = new URLSearchParams();
  if (countryCode?.trim()) params.set("cc", normalizeCountryCode(countryCode));
  params.set("era", era);
  if (txn?.trim()) {
    params.set("txn", txn.trim());
  }
  if (filters?.query.trim()) params.set("q", filters.query.trim());
  if (filters?.category && filters.category !== "all") params.set("category", filters.category);
  if (filters?.formation.trim()) params.set("formation", filters.formation.trim());
  if (filters?.interval.trim()) params.set("interval", filters.interval.trim());
  return `${params.toString()}`;
}
