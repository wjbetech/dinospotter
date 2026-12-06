import { expect, test, vi } from "vite-plus/test";
import { logProxyFailure } from "./observability.ts";

test("logs bounded proxy diagnostics without request identifiers", () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});

  logProxyFailure({
    route: "taxon",
    reason: "upstream_http",
    status: 502,
    upstreamStatus: 503,
    durationMs: 184,
  });

  const logged = JSON.parse(error.mock.calls[0]?.[0] as string) as Record<string, unknown>;
  expect(logged).toEqual({
    event: "pbdb_proxy_failure",
    route: "taxon",
    reason: "upstream_http",
    status: 502,
    upstreamStatus: 503,
    durationMs: 184,
  });
  expect(logged).not.toHaveProperty("countryCode");
  expect(logged).not.toHaveProperty("taxonId");
  error.mockRestore();
});
