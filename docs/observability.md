# Production observability

Updated 2026-12-09. This runbook describes the privacy-conscious monitoring implemented for DinoSpotter and separates code behavior from production verification. Public-beta readiness and release gates are in the [roadmap](roadmap.md).

## Signals in the application

### Aggregate page usage

The website includes Vercel Web Analytics only for a Vercel production build. The analytics helper accepts `/`, `/explore` and `/prehistoric-life`, removes query strings and fragments before sending a page-view event, and does not count history changes as new page views. Local and preview builds do not initialize the analytics script. No custom events are sent, so search terms, country/era state, fossil selections and locally saved finds are not analytics properties.

Vercel describes Web Analytics as anonymous and aggregated, without third-party cookies or cross-site identifiers. Its documented event data can still include a short-lived request hash, timestamp, coarse location, device/browser information and referrer origin. See [Vercel Web Analytics privacy details](https://vercel.com/docs/analytics/privacy-policy). The site should explain its analytics and browser-local storage behavior in public-facing privacy information before a public beta.

Production 7fd32a6 disables automatic tracking without requesting an initial page view. The follow-up production build queued one explicit path-only view in Chromium and Firefox. Automated browsers are filtered. After deployment, use a regular browser to verify one request per fresh document, no additional requests on filter changes and matching dashboard intake.

### API health

The three PBDB proxy routes are `/api/occs`, `/api/taxon` and `/api/life-occurrences`. Vercel Function Observability can provide request counts, status rates and duration; Runtime Logs contain platform request records. Application code emits bounded JSON warning/error lines for PBDB proxy failures.

The custom log allowlist includes event name, proxy route, failure category, response status, upstream HTTP status when available, elapsed milliseconds and failed optional-query count. It excludes request query values, country codes, fossil taxon IDs, raw upstream responses and exception messages. Normal Vercel request logs remain subject to Vercel logging and retention behavior.

Failure categories include `rate_limited`, `upstream_http`, `schema_invalid`, `timeout`, `network_error` and `partial_enrichment`. `partial_enrichment` is a warning on an otherwise successful occurrence response when optional enrichment is incomplete.

**Verification status:** tests cover URL redaction and the custom log field allowlist. Production function dashboards and failure logs have not been reviewed for the latest deployment. Alerts are not configured or documented.

## Review workflow

1. In Vercel, review **Observability → Functions** for invocation volume, errors and duration on `/api/occs`, `/api/taxon` and `/api/life-occurrences`.
2. In **Logs**, filter for `pbdb_proxy_failure`, then group by `route` and `reason`. Compare failure events with total requests to distinguish isolated failures from upstream incidents.
3. In **Web Analytics**, inspect aggregate page views for `/`, `/explore` and `/prehistoric-life`. Query state is intentionally unavailable; do not infer country, era or selected-specimen popularity.
4. For a rate limit or outage, check PBDB availability, cache behavior and Vercel runtime logs. Keep the UI's bounded retry and fallback behavior; do not add unbounded automatic retries.
5. Record the date, deployment commit, observation and follow-up action in the release review. Do not paste request-level personal or query data into public issue trackers.

This setup provides code-level signals and dashboard paths, but it does not configure alerts, external log drains or a staffed incident response. Confirm plan limits and choose an owner/review cadence before public promotion.
