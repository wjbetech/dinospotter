# Implementation readiness

Updated 2026-12-05. This page records operational constraints and current release risks. The product plan and task status live in the [roadmap](roadmap.md); visual and real-data review remain part of the release process.

## Current baseline

- The application runs as a Vite+ workspace: `apps/website` for the MapLibre website, `packages/utils` for shared PBDB and map helpers, and root `api/` functions for PBDB proxy requests.
- The website, field guide, browser-only saved finds, loading/error recovery, shared taxonomy artwork and self-hosted geography are implemented. Saved finds do not require accounts. The unselected globe defers its places index until a country is selected.
- `vp check` passes; `vp test` passes 67 tests across 15 files. The full Playwright suite passes 27 journeys serially, including deferred city-label loading and back-to-globe behavior; the globe-rotation assertion can miss its timing threshold when two workers compete.
- `vp run website#build` and `vp run website#check:budget` pass. The build emits a lazy MapLibre chunk-size advisory; the gzip budget remains below its configured limit.
- Mobile performance is still in review. Protected-preview runs after the shell stability fix reported CLS 0 and LCP 0.80–1.03s. Fresh local production Lighthouse runs now distinguish cold and warm starts: the unselected globe reports LCP 3.5–3.6s and TBT 3.08–3.15s after a modest initial-sync optimization. The local Vite preview lacks Vercel Brotli, edge caching and API functions; local full-stack development measurements also have high layout shift. A comparable protected-preview cold/warm run and physical-device review remain open. See [`perf-budget.md`](perf-budget.md) for methods and details.
- The current implementation is under draft [PR #19](https://github.com/wjbetech/dinospotter/pull/19).

## Recorded decisions

| ID  | Decision                                                                                                                       | Evidence and constraint                                                                                                                                                                   |
| --- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D4  | Self-host the light MapLibre style, Natural Earth country outlines and selected places. Do not rely on external basemap tiles. | All geography is pinned to Natural Earth v5.1.2 and verified against its source. Licensing and regeneration steps are in [`ATTRIBUTION.md`](../apps/website/public/geo/ATTRIBUTION.md).   |
| D5  | Use `vercel dev --listen 3000` from the repository root for full-stack local work.                                             | `vp run dev` starts the frontend only; its `/api` proxy expects the Vercel server on port 3000. `vercel.json` starts the configured website and API functions.                            |
| D6  | Keep PBDB requests behind the Vercel API and treat stale edge responses distinctly from session/seed fallback.                 | The proxy uses bounded upstream requests and edge caching. The client reads `x-vercel-cache: STALE`, while cached browser records and the US Mesozoic seed have separate degraded states. |
| D7  | Use Vite+ checks, Vitest, Playwright and Lighthouse CI as the automated quality gates.                                         | `lighthouserc.json` asserts LCP ≤2.5s and CLS ≤0.1; its navigation-only INP check is a warning because no interaction is sampled. Field/device validation is not replaced by CI.          |

## Fresh checkout and local checks

Run commands from the repository root. Build the shared package before the first website build because its package export points to generated `dist/` files.

```sh
vp install
vp run utils#build
vp check
vp test
vp exec playwright test --config apps/website/playwright.config.ts --workers=1
vp run --no-cache -r build
vp run website#check:budget
```

`vp run dev` starts the frontend only. For the configured full-stack session, use `vercel dev --listen 3000`. `vp run dev:all` starts the frontend, Vercel server and production preview together.

## Deployment contract

- Vercel project root is the repository root.
- `vercel.json` builds `utils` before `website` and publishes `apps/website/dist`.
- API functions remain under root `api/`; browser requests use relative `/api/*` routes and do not call PBDB directly.
- The map plots fossil findings over modern boundaries and present-day coordinates. It does not depict ancient coastlines or land positions.

## Remaining release risks

- Resolve the local/preview mobile cold-start performance gap and review on a physical mid-range device.
- Add privacy-conscious production error and usage visibility for broken routes and upstream failure rates.
- Complete production smoke, accessibility, source/content and human visual review as listed in the roadmap.
- The repository currently has no source-code license file; choose and document one before treating the code as reusable open source. Map data licensing is documented separately.
