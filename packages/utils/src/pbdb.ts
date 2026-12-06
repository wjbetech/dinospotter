import type { Era } from "./timescale.ts";

export interface FossilSite {
  oid: string;
  tid: string;
  tna: string;
  oei: string;
  eag: number;
  lag: number;
  lng: number;
  lat: number;
  sfm: string;
  verifiedGroup?: "theropod" | "sauropod" | "ornithischian";
  phylum?: string;
  taxonClass?: string;
  taxonOrder?: string;
  taxonFamily?: string;
  rank?: number;
  taxonFlags?: string;
}

export interface TaxonCard {
  tid: string;
  tna: string;
  commonName?: string;
  oei: string;
  eag: number;
  lag: number;
  sfm: string;
  sites: FossilSite[];
  /** A single compact coordinate for placing this taxon on a filtered map. */
  mapAnchor?: Pick<FossilSite, "lng" | "lat">;
  occurrenceCount?: number;
  /** @deprecated Kept to read saved snapshots made before occurrence terminology was corrected. */
  siteCount?: number;
  verifiedGroup?: "theropod" | "sauropod" | "ornithischian";
  phylum?: string;
  taxonClass?: string;
  taxonOrder?: string;
  taxonFamily?: string;
  rank?: number;
  taxonFlags?: string;
}

export interface SitePayload {
  countryCode: string;
  era: Era;
  updatedAt: string;
  stale: boolean;
  dropped: number;
  total: number;
  records?: TaxonCard[];
  recordsTotal?: number;
  recordsCapped?: boolean;
  cards: TaxonCard[];
}

export interface ParsedOccurrences {
  rows: FossilSite[];
  dropped: number;
  total: number;
}

export function taxonOccurrenceCount(
  card: Pick<TaxonCard, "occurrenceCount" | "siteCount" | "sites">,
): number {
  return card.occurrenceCount ?? card.siteCount ?? card.sites.length;
}

function str(v: unknown, fallback = ""): string {
  return typeof v === "string" || typeof v === "number" ? String(v) : fallback;
}

export function normalizeCc(cc: string): string {
  const val = cc.trim().toUpperCase();
  return val === "GB" ? "UK" : val;
}

const ERA_PERIODS: Record<Era, string[]> = {
  Paleozoic: ["Cambrian", "Ordovician", "Silurian", "Devonian", "Carboniferous", "Permian"],
  Mesozoic: ["Triassic", "Jurassic", "Cretaceous"],
  Cenozoic: ["Paleogene", "Neogene", "Quaternary"],
};

export function buildOccsUrls(cc: string, era: Era): string[] {
  const normalizedCc = normalizeCc(cc);
  return ERA_PERIODS[era].map(
    (period) =>
      `https://paleobiodb.org/data1.2/occs/list.json?cc=${normalizedCc}&interval=${period}&limit=500&show=coords,ident,strat,class`,
  );
}

export function parseOccs(json: { records: Record<string, unknown>[] }): ParsedOccurrences {
  let dropped = 0;
  const rows: FossilSite[] = [];
  for (const r of json.records ?? []) {
    const eag = Number(r.eag),
      lag = Number(r.lag);
    const lng = Number(r.lng),
      lat = Number(r.lat);
    if (!r.tna || !r.tid || !Number.isFinite(eag) || !Number.isFinite(lag) || eag < lag) {
      dropped++;
      continue;
    }
    if (
      !Number.isFinite(lng) ||
      !Number.isFinite(lat) ||
      lng < -180 ||
      lng > 180 ||
      lat < -90 ||
      lat > 90 ||
      (lng === 0 && lat === 0)
    ) {
      dropped++;
      continue;
    }
    rows.push({
      oid: str(r.oid ?? `${str(r.tid)}:${rows.length}`),
      tid: str(r.tid),
      tna: str(r.tna),
      oei: str(r.oei ?? ""),
      eag,
      lag,
      lng,
      lat,
      sfm: str(r.sfm ?? ""),
      phylum: str(r.phl ?? ""),
      taxonClass: str(r.cll ?? ""),
      taxonOrder: str(r.odl ?? ""),
      taxonFamily: str(r.fml ?? ""),
      rank: r.rnk == null || !Number.isFinite(Number(r.rnk)) ? undefined : Number(r.rnk),
      taxonFlags: str(r.flg ?? ""),
    });
  }
  return { rows, dropped, total: json.records?.length ?? 0 };
}

function pickFreq(vals: string[]): string {
  const mappedVals = new Map<string, number>();

  for (const val of vals) {
    mappedVals.set(val, (mappedVals.get(val) ?? 0) + 1);
  }

  let best = vals[0] ?? "",
    bestN = -1;

  for (const [val, num] of mappedVals) {
    if (num > bestN || (num === bestN && val < best)) {
      best = val;
      bestN = num;
    }
  }

  return best;
}

function pickSfm(vals: string[]): string {
  const mappedVals = new Map<string, number>();

  for (const val of vals) {
    mappedVals.set(val, (mappedVals.get(val) ?? 0) + 1);
  }

  let best = vals[0] ?? "",
    bestN = -1;

  for (const [val, num] of mappedVals) {
    if (
      num > bestN ||
      (num === bestN && (val.length > best.length || (val.length === best.length && val < best)))
    ) {
      best = val;
      bestN = num;
    }
  }

  return best;
}

export function groupByTid(rows: FossilSite[]): TaxonCard[] {
  const group = new Map<string, FossilSite[]>();

  for (const row of rows) {
    group.set(row.tid, [...(group.get(row.tid) ?? []), row]);
  }

  const cards = [...group].map(([tid, sites]) => ({
    tid,
    tna: pickFreq(sites.map((site) => site.tna)),
    oei: pickFreq(sites.map((site) => site.oei)),
    eag: Math.max(...sites.map((site) => site.eag)),
    lag: Math.min(...sites.map((site) => site.lag)),
    sfm: pickSfm(sites.map((site) => site.sfm)),
    sites,
    verifiedGroup: sites.find((site) => site.verifiedGroup)?.verifiedGroup,
    phylum: pickFreq(sites.map((site) => site.phylum ?? "").filter(Boolean)),
    taxonClass: pickFreq(sites.map((site) => site.taxonClass ?? "").filter(Boolean)),
    taxonOrder: pickFreq(sites.map((site) => site.taxonOrder ?? "").filter(Boolean)),
    taxonFamily: pickFreq(sites.map((site) => site.taxonFamily ?? "").filter(Boolean)),
    rank: sites.find((site) => site.rank !== undefined)?.rank,
    taxonFlags: pickFreq(sites.map((site) => site.taxonFlags ?? "").filter(Boolean)),
  }));

  return cards.sort(
    (a, b) => b.sites.length - a.sites.length || b.eag - a.eag || a.tid.localeCompare(b.tid),
  );
}

export function filterBySfm(cards: TaxonCard[], sfm: string): TaxonCard[] {
  const want = sfm.trim().toLowerCase();
  if (!want) return cards;
  return cards.filter((card) => card.sfm.toLowerCase() === want);
}
