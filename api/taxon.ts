import { taxonUrl, toTaxonDetail } from "../packages/utils/dist/index.mjs";
import { logProxyFailure } from "./observability.ts";

function retryAfterHeader(value: string | null): string {
  if (!value) return "2";
  const seconds = Number(value);
  const delay = Number.isFinite(seconds) ? seconds : (Date.parse(value) - Date.now()) / 1000;
  return Number.isFinite(delay) && delay >= 0
    ? String(Math.max(1, Math.min(3600, Math.ceil(delay))))
    : "2";
}

export async function GET(_req: Request): Promise<Response> {
  const startedAt = Date.now();
  const idParam = new URL(_req.url).searchParams.get("id") ?? "";
  const rawId = idParam.replace(/^txn:/, "");

  if (!/^\d+$/.test(rawId)) {
    return Response.json({ error: "invalid request", message: "bad id" }, { status: 400 });
  }

  try {
    const pbdbRes = await fetch(taxonUrl(rawId), {
      signal: AbortSignal.timeout(8000),
    });

    if (pbdbRes.status === 429) {
      logProxyFailure({
        route: "taxon",
        reason: "rate_limited",
        status: 429,
        upstreamStatus: 429,
        durationMs: Date.now() - startedAt,
      });
      const retryAfter = retryAfterHeader(pbdbRes.headers.get("Retry-After"));
      return Response.json(
        {
          error: "rate_limited",
          message: "rate limited!",
          retryAfterSeconds: Number(retryAfter),
        },
        {
          status: 429,
          headers: {
            "Retry-After": retryAfter,
          },
        },
      );
    }

    if (!pbdbRes.ok) {
      logProxyFailure({
        route: "taxon",
        reason: "upstream_http",
        status: 502,
        upstreamStatus: pbdbRes.status,
        durationMs: Date.now() - startedAt,
      });
      return Response.json(
        {
          error: "upstream",
          message: "upstream error!",
        },
        {
          status: 502,
        },
      );
    }

    const json: unknown = await pbdbRes.json();
    const records =
      typeof json === "object" &&
      json !== null &&
      Array.isArray((json as { records?: unknown }).records)
        ? (json as { records: unknown[] }).records
        : [];
    const record = records[0];

    if (
      typeof record !== "object" ||
      record === null ||
      Array.isArray(record) ||
      !(record as Record<string, unknown>).oid
    ) {
      logProxyFailure({
        route: "taxon",
        reason: "schema_invalid",
        status: 502,
        durationMs: Date.now() - startedAt,
      });
      return Response.json(
        {
          error: "schema",
          message: "The Paleobiology Database returned an invalid taxon response.",
        },
        { status: 502 },
      );
    }

    return Response.json(toTaxonDetail(record as Record<string, unknown>), {
      headers: {
        "Cache-Control": "public, max-age=60, s-maxage=60, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    if ((error as DOMException).name === "AbortError") {
      logProxyFailure({
        route: "taxon",
        reason: "timeout",
        status: 504,
        durationMs: Date.now() - startedAt,
      });
      return Response.json(
        {
          error: "timeout",
          message: "timed out!",
        },
        {
          status: 504,
        },
      );
    }

    if (error instanceof SyntaxError) {
      logProxyFailure({
        route: "taxon",
        reason: "schema_invalid",
        status: 502,
        durationMs: Date.now() - startedAt,
      });
      return Response.json(
        { error: "schema", message: "The Paleobiology Database returned invalid taxon JSON." },
        { status: 502 },
      );
    }

    logProxyFailure({
      route: "taxon",
      reason: "network_error",
      status: 502,
      durationMs: Date.now() - startedAt,
    });
    return Response.json(
      {
        error: "upstream",
        message: "upstream error!",
      },
      {
        status: 502,
      },
    );
  }
}
