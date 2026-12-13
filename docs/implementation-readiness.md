# Public-beta readiness

Updated 2026-12-09. This document separates verified repository/deployment evidence from work still needed before inviting the public. The product stages and acceptance gates are in the [roadmap](roadmap.md); current aggregate monitoring procedures are in [observability.md](observability.md).

## Current product baseline

- The application is a Vite+ workspace: `apps/website` contains the MapLibre website, `packages/utils` contains shared PBDB and map helpers, and root `api/` functions proxy PBDB requests.
- Explore supports country and era selection, taxonomy-aware search/filtering, map/list synchronization, specimen details, bounded result scrolling and recoverable data states.
- Prehistoric Life is a dedicated route for 31 curated taxa spanning the Paleozoic, Mesozoic and Cenozoic, with at least 10 per era. Its occurrence API is server-side, bounded and limited to curated taxon IDs.
- Saved Finds uses browser-local storage. There are no user accounts or cross-device synchronization.
- Country outlines and fossil finds use modern borders and present-day coordinates. They are not ancient coastlines or a reconstructed species range. Geography is self-hosted; PBDB requests are proxied through bounded server functions.
- The visual direction is a muted-green field atlas. `docs/research/experience-patterns.md` records first-party museum and map-product references that inform future UI work without copying their signature design.

## Evidence on the current `master`

- PR #22, which added the cross-era Prehistoric Life explorer, is merged to `master` at commit `34ba56e`.
- The PR record reports 80 unit tests, 34 serial browser scenarios, successful `check` and `perf` CI jobs, successful builds and bundle-budget checks.
- Vercel records a production deployment in READY state for commit `34ba56e40173dc575dcdc0e2b1716609f793efc3`.
- READY confirms deployment completion only. A post-deploy smoke walkthrough of all four user-facing routes has not been recorded here.
- Production Web Analytics intake and API failure dashboards have not been verified after PR #22. No alerting or incident-response exercise is documented.

These facts describe the latest merge/deployment record, not a claim that the application is already public-beta ready.

## Open readiness work

| Area                            | Current evidence                                                                                                  | Remaining verification                                                                                                                         |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Full journeys                   | Explore, Prehistoric Life and Saved Finds exist; automated coverage includes recovery states                      | Walk through production entry, search, selection, share/back, save/reopen/remove and failure recovery                                          |
| Cross-route saved context       | Saved Finds is local to this browser; Prehistoric Life was added as a separate browse route                       | Confirm a saved-item model and reopen path shared across Explore and Prehistoric Life; explain storage limits and unavailable-storage behavior |
| Content breadth                 | 31 curated taxa, with occurrence coverage and source links                                                        | Audit taxonomy, artwork/provenance and curated expedition evidence across all eras; explain missing mapped occurrences honestly                |
| Mobile performance              | Existing budget and previous Lighthouse preview measurements are documented in [`perf-budget.md`](perf-budget.md) | Re-measure current `master` on a representative mid-range device and verify the relevant user interactions, not only navigation metrics        |
| Accessibility                   | Automated browser coverage exists for keyboard and responsive flows                                               | Manual keyboard, screen-reader, contrast, reduced-motion and touch review of complete journeys                                                 |
| Metadata and public information | Basic document title/description and source notes exist                                                           | Confirm public domain, canonical/share metadata, indexing policy, privacy/storage, contact/feedback and data/artwork rights                    |
| Operations                      | Privacy-filtered aggregate page views and bounded PBDB proxy logs exist in code                                   | Verify production signal intake, document owners/review cadence, confirm quotas and exercise a release rollback/upstream failure response      |

## Architecture and operating constraints

- Vercel project root is the repository root. `vercel.json` builds shared utilities and the website, publishes `apps/website/dist`, and deploys root `api/` functions.
- Use `vercel dev --listen 3000` for the configured full-stack local session. `vp run dev` alone starts the frontend and expects the Vercel server for `/api` requests.
- Keep PBDB access server-side. Retain bounded request counts, timeouts, response size, caching, source links and the current recovery behavior.
- Preserve the configured compressed bundle/API budgets and measure mobile map startup before adding dependencies or features.
- Browser-local saved content is not account-backed and is not synchronized across devices. Any future change to that promise requires a separate design and privacy review.
- No source-code license file is present. Choose one only if the repository is intended to be distributed as open source; document map/data/artwork terms independently.

## Local verification commands

Run from the repository root. Build shared utilities before the first website build because the package export uses generated `dist/` files.

```sh
vp install
vp run utils#build
vp check
vp test
vp exec playwright test --config apps/website/playwright.config.ts --workers=1
vp run --no-cache -r build
vp run website#check:budget
```

See the [public-beta roadmap](roadmap.md) for release gates. When a repository-wide check fails, record whether the failure is current, pre-existing, or caused by the active change rather than treating older CI as proof of the local state.
