import {
  buildOccsUrls,
  parseOccs,
  groupByTid,
  normalizeCc,
  fame,
  artworkFor,
} from "../packages/utils/dist/index.mjs";
import type { Era } from "../packages/utils/dist/index.mjs";
import { logProxyFailure } from "./observability.js";

export interface ApiError {
  error: "invalid_request" | "rate_limited" | "upstream" | "timeout" | "schema";
  message: string;
  retryAfterSeconds?: number;
}

export type OccsJson = {
  records: Record<string, unknown>[];
};

function retryAfterHeader(value: string | null): string {
  if (!value) return "2";
  const seconds = Number(value);
  const delay = Number.isFinite(seconds) ? seconds : (Date.parse(value) - Date.now()) / 1000;
  return Number.isFinite(delay) && delay >= 0
    ? String(Math.max(1, Math.min(3600, Math.ceil(delay))))
    : "2";
}

async function readOccs(response: Response): Promise<OccsJson> {
  const value: unknown = await response.json();
  if (
    typeof value !== "object" ||
    value === null ||
    !Array.isArray((value as { records?: unknown }).records) ||
    !(value as { records: unknown[] }).records.every(
      (record) => typeof record === "object" && record !== null && !Array.isArray(record),
    )
  ) {
    const error = new Error("invalid PBDB occurrence response");
    error.name = "SchemaError";
    throw error;
  }
  return value as OccsJson;
}

async function addCommonNames<T extends { tid: string }>(
  cards: T[],
): Promise<Array<T & { commonName?: string }>> {
  if (!cards.length) return cards;

  const query = new URL("https://paleobiodb.org/data1.2/taxa/list.json");
  query.search = new URLSearchParams({
    id: cards.map((card) => card.tid).join(","),
    show: "common",
  }).toString();

  try {
    const response = await fetch(query, { signal: AbortSignal.timeout(1000) });
    if (!response.ok) return cards;
    const json = (await response.json()) as { records?: Record<string, unknown>[] };
    if (!Array.isArray(json.records)) return cards;
    const names = new Map<string, string>();
    for (const record of json.records ?? []) {
      const field = (value: unknown) =>
        typeof value === "string" || typeof value === "number" ? String(value).trim() : "";
      const id = field(record.oid ?? record.orig_no);
      const commonName = field(record.nm2 ?? record.common_name);
      if (id && commonName) names.set(id.startsWith("txn:") ? id : `txn:${id}`, commonName);
    }
    return cards.map((card) => ({ ...card, commonName: names.get(card.tid) }));
  } catch {
    // Common names are optional; keep the accepted scientific names if lookup fails.
    return cards;
  }
}

export async function GET(req: Request): Promise<Response> {
  const startedAt = Date.now();
  const url = new URL(req.url);
  if ([...url.searchParams.keys()].some((key) => !["cc", "era"].includes(key))) {
    return Response.json(
      {
        error: "invalid_request",
        message: "bad param(s)!",
      } satisfies ApiError,
      { status: 400 },
    );
  }

  try {
    const cc = normalizeCc(url.searchParams.get("cc") ?? "US");
    const era = url.searchParams.get("era") as Era;

    if (!era || !["Paleozoic", "Mesozoic", "Cenozoic"].includes(era)) {
      return Response.json(
        {
          error: "invalid_request",
          message: "bad era!",
        } satisfies ApiError,
        { status: 400 },
      );
    }

    const urls = buildOccsUrls(cc, era);
    const groups = [
      ["Theropoda", "theropod"],
      ["Sauropoda", "sauropod"],
      ["Ornithischia", "ornithischian"],
    ] as const;
    const supplementary =
      era === "Mesozoic"
        ? Promise.allSettled(
            groups.map(async ([clade, verifiedGroup]) => {
              const query = new URL("https://paleobiodb.org/data1.2/occs/list.json");
              query.search = new URLSearchParams({
                cc,
                interval: era,
                base_name: clade,
                limit: "250",
                show: "coords,ident,strat,class",
              }).toString();
              const response = await fetch(query, { signal: AbortSignal.timeout(3500) });
              if (!response.ok) throw new Error("supplementary query failed");
              const json = await readOccs(response);
              return parseOccs(json).rows.map((site) => ({ ...site, verifiedGroup }));
            }),
          )
        : Promise.resolve([]);
    const results = await Promise.all(
      urls.map((url) => fetch(url, { signal: AbortSignal.timeout(6500) })),
    );

    for (const result of results) {
      if (result.status === 429) {
        logProxyFailure({
          route: "occs",
          reason: "rate_limited",
          status: 429,
          upstreamStatus: 429,
          durationMs: Date.now() - startedAt,
        });
        const retryAfter = retryAfterHeader(result.headers.get("Retry-After"));
        return Response.json(
          {
            error: "rate_limited",
            message: "rate limited!",
            retryAfterSeconds: Number(retryAfter),
          } satisfies ApiError,
          {
            status: 429,
            headers: {
              "Retry-After": retryAfter,
            },
          },
        );
      }
    }

    for (const result of results) {
      if (!result.ok) {
        logProxyFailure({
          route: "occs",
          reason: "upstream_http",
          status: 502,
          upstreamStatus: result.status,
          durationMs: Date.now() - startedAt,
        });
        return Response.json(
          {
            error: "upstream",
            message: "upstream error!",
          } satisfies ApiError,
          {
            status: 502,
          },
        );
      }
    }

    const parsed = await Promise.all(results.map(readOccs));
    const rows = parsed.flatMap((p) => parseOccs(p).rows);
    // Targeted PBDB clade queries expand the sample without making the main
    // fossil record depend on the supplementary requests succeeding.
    if (era === "Mesozoic") {
      const extra = await supplementary;
      const failedQueries = extra.filter((result) => result.status === "rejected").length;
      if (failedQueries) {
        logProxyFailure({
          route: "occs",
          reason: "partial_enrichment",
          status: 200,
          failedQueries,
          durationMs: Date.now() - startedAt,
        });
      }
      const byOccurrence = new Map(rows.map((site) => [site.oid, site]));
      for (const result of extra) {
        if (result.status === "fulfilled") {
          for (const site of result.value) byOccurrence.set(site.oid, site);
        }
      }
      rows.splice(0, rows.length, ...byOccurrence.values());
    }
    const dropped = parsed.reduce((sum, p) => sum + parseOccs(p).dropped, 0);
    const total = parsed.reduce((sum, p) => sum + parseOccs(p).total, 0);
    const candidates = groupByTid(rows);
    const records = candidates.slice(0, 500).map((card) => {
      const anchor = [...card.sites].sort((a, b) => a.lng - b.lng || a.lat - b.lat)[0];
      return {
        ...card,
        occurrenceCount: card.sites.length,
        mapAnchor: anchor ? { lng: anchor.lng, lat: anchor.lat } : undefined,
        // Keep full occurrence geometry limited to featured cards.
        sites: [],
      };
    });
    const verified = candidates.filter((card) => card.verifiedGroup);
    const selected: typeof verified = [];
    for (const [, group] of groups) {
      const picks = verified
        .filter((card) => card.verifiedGroup === group)
        .sort((a, b) => {
          const specific = (card: (typeof verified)[number]) =>
            card.rank !== undefined &&
            card.rank <= 5 &&
            !/[IF]/i.test(card.taxonFlags ?? "") &&
            artworkFor(card.tna, card) === group;
          return (
            Number(specific(b)) - Number(specific(a)) ||
            (specific(a) && specific(b) ? (a.rank ?? 99) - (b.rank ?? 99) : 0) ||
            fame(b.tna) - fame(a.tna) ||
            b.sites.length - a.sites.length
          );
        });
      selected.push(...picks.slice(0, 2));
    }
    for (const card of candidates) {
      if (!selected.includes(card)) selected.push(card);
      if (selected.length >= 12) break;
    }
    const namedCards = await addCommonNames(selected);
    const featuredCards = namedCards.map((card) => {
      const anchor = [...card.sites].sort((a, b) => a.lng - b.lng || a.lat - b.lat)[0];
      return {
        ...card,
        occurrenceCount: card.sites.length,
        // The map uses one deterministic representative point per featured taxon;
        // retain the full occurrence count without sending every coordinate twice.
        sites: anchor ? [anchor] : [],
      };
    });

    return Response.json(
      {
        cc,
        era,
        updatedAt: new Date().toISOString(),
        stale: false,
        dropped,
        total,
        records,
        recordsTotal: candidates.length,
        recordsCapped: candidates.length > records.length,
        cards: featuredCards,
      },
      {
        headers: {
          "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
        },
      },
    );
  } catch (error) {
    const name = error instanceof Error ? error.name : "";

    if (name === "SchemaError" || error instanceof SyntaxError) {
      logProxyFailure({
        route: "occs",
        reason: "schema_invalid",
        status: 502,
        durationMs: Date.now() - startedAt,
      });
      return Response.json(
        {
          error: "schema",
          message: "The Paleobiology Database returned an invalid occurrence response.",
        } satisfies ApiError,
        { status: 502 },
      );
    }

    if (name === "AbortError" || name === "TimeoutError") {
      logProxyFailure({
        route: "occs",
        reason: "timeout",
        status: 504,
        durationMs: Date.now() - startedAt,
      });
      return Response.json(
        {
          error: "timeout",
          message: "timed out!",
        } satisfies ApiError,
        {
          status: 504,
        },
      );
    }

    if ((error as DOMException).name === "AbortError") {
      logProxyFailure({
        route: "occs",
        reason: "timeout",
        status: 504,
        durationMs: Date.now() - startedAt,
      });
      return Response.json(
        {
          error: "timeout",
          message: "timed out!",
        } satisfies ApiError,
        {
          status: 504,
        },
      );
    }
    logProxyFailure({
      route: "occs",
      reason: "network_error",
      status: 502,
      durationMs: Date.now() - startedAt,
    });
    return Response.json(
      {
        error: "upstream",
        message: "upstream error!",
      } satisfies ApiError,
      {
        status: 502,
      },
    );
  }
}
