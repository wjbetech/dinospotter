# Production observability

Updated 2026-12-06. This runbook covers the privacy-conscious signals used to monitor DinoSpotter without adding accounts, session replay or third-party tracking.

## Signals

### Page usage

The production website uses Vercel Web Analytics for aggregate page views. The integration runs only in a Vercel production build, accepts only the `/` and `/explore` routes, strips query strings and fragments before an event is sent, and does not count history changes as new page views. A `strict-origin` referrer policy keeps referrers to the source origin. Local and preview builds do not initialize the analytics script. No custom events are sent, so search text, country/era state, fossil selections and locally saved finds are not analytics properties.

Vercel's analytics service describes its data as anonymous and aggregated and says it does not use third-party cookies or cross-site identifiers. Its documented event data can still include a short-lived request hash, timestamp, coarse location, device/browser information and referrer origin. See [Vercel Web Analytics privacy details](https://vercel.com/docs/analytics/privacy-policy). The footer provides a brief disclosure.

The project must have Web Analytics enabled in Vercel before view data is collected. Check the team's plan and event usage before enabling: the [Hobby tier includes 50,000 events](https://vercel.com/docs/analytics/limits-and-pricing) and pauses collection above its limit; Pro usage is billed per event. The integration code alone does not activate the project setting.

### API health

Vercel's built-in Function Observability provides request counts, status rates and duration by `/api/occs` and `/api/taxon`. Runtime Logs show route requests, status and duration. The API adds one JSON warning/error line for PBDB failures, with only these bounded fields: event name, proxy route, failure category, response status, upstream HTTP status when available, elapsed milliseconds, and failed optional-query count.

Failure categories are `rate_limited`, `upstream_http`, `schema_invalid`, `timeout`, `network_error` and `partial_enrichment`. The last category is a warning on a successful occurrence response when optional Mesozoic enrichment is incomplete. Request query values, country codes, fossil taxon IDs, raw upstream responses and exception messages are deliberately excluded from the custom log line. Normal Vercel request logs remain governed by Vercel's logging and retention behavior.

## Review workflow

1. In Vercel, review **Observability → Functions** for total invocations, error rates and duration on the two API routes.
2. In **Logs**, filter for `pbdb_proxy_failure`, then group or search by `route` and `reason`. Compare failure lines with total invocations to distinguish a few failed requests from an upstream incident.
3. In **Web Analytics**, compare aggregate views for `/` and `/explore`. Query state is intentionally unavailable, so do not infer country, era or selected-fossil popularity.
4. For a rate limit or outage, check PBDB availability and Vercel cache/runtime logs. Keep the UI's existing retry, session fallback and seed behavior; do not retry automatically beyond its bounded policy.

This setup provides dashboard visibility but does not configure alerts or external log drains. Vercel alert availability depends on plan and add-ons; no alert, paid add-on or third-party destination is required by this implementation.

## Verification status

- Unit tests cover URL redaction and the custom log field allowlist.
- Verify the dashboard collection and production log views after Web Analytics is enabled and the branch is deployed. Record the project setting and plan in the roadmap before marking this task complete.
