import { PREHISTORIC_TAXA } from "../packages/utils/dist/index.mjs";
import { logProxyFailure } from "./observability.js";

const MAX_RECORDS = 120;
const CACHE_CONTROL = "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400";

type RawOccurrence = Record<string, unknown>;

function value(record: RawOccurrence, key: string): string | undefined {
  const raw = record[key];
  if (typeof raw !== "string" && typeof raw !== "number") return undefined;
  const normalized = String(raw).trim();
  return normalized || undefined;
}

function numberValue(record: RawOccurrence, key: string): number | undefined {
  const raw = record[key];
  if (typeof raw === "string" && !raw.trim()) return undefined;
  const parsed = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : NaN;
  return Number.isFinite(parsed) ? parsed : undefined;
}

function shortText(input: string | undefined, max = 180): string | undefined {
  if (!input) return undefined;
  const text = input.replace(/\s+/g, " ").trim();
  return text.length > max ? text.slice(0, max - 1).trimEnd() + "…" : text;
}

export async function GET(request: Request): Promise<Response> {
  const startedAt = Date.now();
  const url = new URL(request.url);
  if ([...url.searchParams.keys()].some((key) => key !== "tid")) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  const tid = url.searchParams.get("tid") ?? "";
  const taxon = PREHISTORIC_TAXA.find((candidate) => candidate.tid === tid);
  if (!taxon) return Response.json({ error: "invalid_taxon" }, { status: 404 });

  const query = new URL("https://paleobiodb.org/data1.2/occs/list.json");
  query.search = new URLSearchParams({
    taxon_id: tid,
    show: "coords,loc,strat",
    limit: String(MAX_RECORDS),
  }).toString();

  try {
    const response = await fetch(query, { signal: AbortSignal.timeout(8000) });
    if (response.status === 429) {
      logProxyFailure({
        route: "life-occurrences",
        reason: "rate_limited",
        status: 429,
        upstreamStatus: 429,
        durationMs: Date.now() - startedAt,
      });
      const retryAfter = response.headers.get("Retry-After") ?? "2";
      return Response.json(
        { error: "rate_limited", retryAfterSeconds: Number(retryAfter) || 2 },
        { status: 429, headers: { "Retry-After": retryAfter } },
      );
    }
    if (!response.ok) {
      logProxyFailure({
        route: "life-occurrences",
        reason: "upstream_http",
        status: 502,
        upstreamStatus: response.status,
        durationMs: Date.now() - startedAt,
      });
      return Response.json({ error: "upstream" }, { status: 502 });
    }

    const json: unknown = await response.json();
    if (
      typeof json !== "object" ||
      json === null ||
      !Array.isArray((json as { records?: unknown }).records) ||
      !(json as { records: unknown[] }).records.every(
        (record) => typeof record === "object" && record !== null && !Array.isArray(record),
      )
    ) {
      throw new Error("SchemaError");
    }

    const rawRecords = (json as { records: RawOccurrence[] }).records;
    const records = rawRecords.flatMap((record) => {
      const lat = numberValue(record, "lat");
      const lng = numberValue(record, "lng");
      if (
        lat === undefined ||
        lng === undefined ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
      )
        return [];

      const collectionId = value(record, "cid");
      const occurrenceId = value(record, "oid");
      return [
        {
          id: occurrenceId ?? String(lat) + "," + String(lng),
          lat,
          lng,
          countryCode: value(record, "cc2"),
          region: value(record, "stp"),
          locality: shortText(value(record, "ggc")),
          formation: value(record, "sfm"),
          interval: value(record, "oei") ?? value(record, "ori"),
          ageOlderMa: numberValue(record, "eag"),
          ageYoungerMa: numberValue(record, "lag"),
          sourceUrl: collectionId
            ? "https://paleobiodb.org/classic/basicCollectionSearch?collection_no=" +
              encodeURIComponent(collectionId.replace(/^col:/, ""))
            : undefined,
        },
      ];
    });

    const payload = {
      tid,
      taxonName: taxon.scientificName,
      records,
      capped: rawRecords.length >= MAX_RECORDS,
      recordsReturned: records.length,
      updatedAt: new Date().toISOString(),
    };
    const body = JSON.stringify(payload);
    if (new TextEncoder().encode(body).byteLength > 240 * 1024) {
      logProxyFailure({
        route: "life-occurrences",
        reason: "schema_invalid",
        status: 502,
        durationMs: Date.now() - startedAt,
      });
      return Response.json({ error: "response_too_large" }, { status: 502 });
    }
    return new Response(body, {
      headers: { "Cache-Control": CACHE_CONTROL, "Content-Type": "application/json" },
    });
  } catch (error) {
    const schemaError = error instanceof Error && error.message === "SchemaError";
    const timedOut =
      error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    const status = schemaError ? 502 : timedOut ? 504 : 502;
    const reason = schemaError ? "schema_invalid" : timedOut ? "timeout" : "network_error";
    logProxyFailure({
      route: "life-occurrences",
      reason,
      status,
      durationMs: Date.now() - startedAt,
    });
    return Response.json(
      { error: schemaError ? "schema" : timedOut ? "timeout" : "upstream" },
      { status },
    );
  }
}
