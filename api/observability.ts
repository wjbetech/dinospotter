export type ProxyRoute = "occs" | "taxon" | "life-occurrences";
export type ProxyFailureReason =
  | "rate_limited"
  | "upstream_http"
  | "schema_invalid"
  | "timeout"
  | "network_error"
  | "partial_enrichment";

/** Emit only bounded diagnostic fields; never include request parameters or raw upstream text. */
export function logProxyFailure(event: {
  route: ProxyRoute;
  reason: ProxyFailureReason;
  status: number;
  durationMs: number;
  upstreamStatus?: number;
  failedQueries?: number;
}): void {
  const line = JSON.stringify({ event: "pbdb_proxy_failure", ...event });
  if (event.status >= 500) console.error(line);
  else console.warn(line);
}
