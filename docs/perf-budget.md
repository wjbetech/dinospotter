# Performance budgets

Updated 2026-12-06. These budgets distinguish real-user targets from Lighthouse and build-time checks. Preview simulations are useful for comparisons, but do not substitute for field data or a physical-device review.

## Release targets

- At the 75th percentile, segmented by mobile and desktop: LCP ≤2.5s, CLS ≤0.1 and INP ≤200ms. These are the current [Core Web Vitals good thresholds](https://web.dev/articles/vitals).
- Before field INP data is available, use Lighthouse TBT ≤200ms as a diagnostic proxy; it is not equivalent to INP.
- Keep warmed focused-country occurrence requests at or below 500ms p75 and API JSON responses at or below 250KiB.
- Keep compressed entry JavaScript and CSS at or below 250KiB. Keep the lazy globe and MapLibre JavaScript together below 300KiB gzip, and keep MapLibre out of the initial entry bundle.
- Keep the bundled places file below 100KiB. Focused-country outlines are fetched individually rather than loading all detailed boundaries at once.

## Automated checks

- [`scripts/check-budget.mjs`](../scripts/check-budget.mjs) checks the initial entry bundle, lazy globe bundle and places file.
- [`lighthouserc.json`](../lighthouserc.json) fails on LCP above 2.5s and CLS above 0.1. INP is a warning because navigation-only Lighthouse runs do not produce an interaction sample.
- API tests enforce schema, fallback and response-size behavior, including the 250KiB payload ceiling.

## Current evidence

The protected preview was measured with Lighthouse 12 on a 390×844 mobile-emulated viewport with simulated throttling. After the shell-space fix, three runs reported CLS 0 and LCP 0.80–1.03s. Warm TBT was 186–223ms and warm occurrence API time was 99–112ms; the first cold pass measured 1.12s TBT and 1.47s API time. Before the fix, CLS was 0.149 in all three runs.

A directly comparable three-run Lighthouse 12 mobile-emulated comparison of adjacent protected PR previews (390×844, same Vercel path) measured the unselected globe before and after skipping redundant initial map synchronization. Before: LCP 3.2–3.4s, TBT 2.92–2.99s and CLS 0. After: LCP 3.0–3.3s, TBT 2.12–2.58s and CLS 0. Median TBT fell from 2.98s to 2.57s (about 14%); MapLibre's measured script time fell from 4.23–4.45s to 3.12–3.70s, and total MapLibre long-task time fell from 3.31–3.39s to 2.48–2.93s. This confirms a measurable reduction on the deployed path, but remains far above the 200ms diagnostic target.

On the updated protected preview's selected-country route, all three runs returned HTTP 200 for the occurrence API and CLS 0. Lighthouse measured LCP 1.8–3.4s, TBT 0.96–1.96s, and API latency 34ms warm / 1.57s cold. This route does not use the initial-unselected-globe guard and serves as a separate cold/warm check; three runs remain too small to claim field performance.

Cold and warm Lighthouse 12 runs against the local production preview (390×844, simulated mobile throttling) expose a slower path than earlier cached measurements. Before the initial-state optimization, the unselected globe produced LCP 3.6–3.7s, CLS 0, and TBT 4.32s on the first run then 3.34s on the next two. MapLibre accounted for 5.1–6.4s of main-thread scripting in those reports. After skipping redundant projection, filter, paint and camera updates when the style already opens in globe mode, three runs reported LCP 3.5–3.6s, CLS 0 and TBT 3.08–3.15s. The protected-preview comparison above is the more representative deployed signal; both environments show the change helps, though local TBT remains much higher.

The focused-country route was also measured on the local full-stack `vercel dev` server: LCP 2.3–4.8s, CLS 0.81 and TBT 1.61–1.95s, with the occurrence API returning 200. These development-server results are not a release baseline: the cold run was notably slower and layout shifts were high. A selected-country run on Vite's static preview is invalid because that server has no API and returned a 504 once. Use the protected production preview for comparable selected-country Lighthouse results.

## Rejected startup probes

Three one-variable local production-preview probes did not improve on the post-sync-guard local TBT range of 3.08–3.15s: setting MapLibre to two workers produced 3.98–5.07s, delaying the focused-country boundary and city layers produced 3.33–4.14s, and capping the world GeoJSON source at zoom 5 produced 3.37–3.97s. These local Lighthouse runs are noisy and are directional only; none of these changes was retained. The lower zoom cap also risks reducing boundary detail when users zoom in.

A canvas-composited grain and relief texture successfully combined two fill layers into one for both the globe and selected-country views, with borders and callouts intact. Three Lighthouse runs at 412×823 measured candidate LCP 3.47–3.64s and TBT 2.98–4.29s. Three immediately following baseline runs measured LCP 3.55–3.63s and TBT 3.96–4.30s. Because run order and machine load confound this comparison, it does not establish a performance gain; the extra canvas setup was reverted and the experiment was not sent to the deployed preview.

On an interleaved local Lighthouse comparison at 412×823, suppressing the two country-label layers did not improve startup: median TBT was 3.12s with labels and 3.33s without; median LCP was 3.58s and 3.63s, respectively. The MapLibre-attributed script work remained about 4.7–5.1s. This rules against label placement as the dominant initial cost, so the temporary query toggle was removed.

MapLibre 6.21.0's [release notes](https://github.com/maplibre/maplibre-gl-js/releases/tag/v6.21.0) describe faster tile loading for large fill, line and circle layers. Testing it against 6.7.0 on the bundled country map did not confirm a benefit: 6.21.0 runs measured LCP 3.75–3.76s, TBT 6.78–8.11s and MapLibre-attributed script work 8.70–10.36s; the immediately following 6.7.0 baseline measured LCP 3.63–3.64s, TBT 3.53–3.99s and MapLibre script work 4.74–5.81s. These three-run local ranges are directional, but the larger result was consistent across all three runs. The 6.21.0 build also exceeded the existing globe bundle budget at 307,737 bytes against 307,200 bytes. The dependency was reverted to 6.7.0; the release upgrade was not sent to the deployed preview.

The unselected globe previously created empty `leaders` and `findspots` GeoJSON sources and layers. `renderCallouts` now waits for cards before creating them, while still clearing existing data on a return to the globe. The 27-journey Playwright suite passes, including selected-country and back-to-globe flows. A local Lighthouse follow-up measured TBT 3.88–4.54s and LCP 3.64–3.78s; a nearby 6.7.0 baseline was TBT 3.53–3.99s and LCP 3.63–3.64s. Variance obscures any small saving, so this avoids unnecessary empty map resources but is not counted as a measured startup improvement.

Starting the water-contour and land-relief image decodes alongside the country GeoJSON request, then adding the GeoJSON source as soon as it parsed, was intended to overlap independent startup work. Three local preview runs measured LCP 3.61–3.69s, TBT 4.13–4.25s and MapLibre script work 5.70–5.89s. Nearby baseline ranges overlap; the run order and variance do not establish an improvement. The parallel-loading change was reverted rather than retain extra async coordination without evidence of a meaningful gain.

The local Vite preview serves static JSON uncompressed, while the current protected Vercel preview serves it with Brotli. The 110m world geography is 458,581 bytes locally (about 72KB with local Brotli), the US 50m outline is 135,633 bytes (about 36KB compressed), and the places index is 75,120 bytes (about 9.7KB compressed). Vercel returned the world geography with `content-encoding: br` and a cache hit; initial US-boundary and occurrence requests were Brotli encoded but missed the edge cache. This explains much of the local/preview transfer and startup gap, though a stable cold-start comparison and physical-device measurements remain open.

The unselected explorer no longer requests the places index. Across three local production runs, it reduced the initial map load from 17 requests / 873,994 transferred bytes to 16 requests / 798,634 bytes (75,360 bytes less). Selecting a country loads the city labels once as before. The initial globe state also skips redundant style and camera synchronization; this measured a modest TBT reduction but did not improve LCP or close the MapLibre startup gap.

## Remaining validation

- Re-run directly comparable cold and warm Lighthouse measurements on the protected production preview, for both the globe and selected-country route. The static local preview lacks Brotli, edge caching and API functions; local full-stack development runs also show high layout shift and are not a release baseline. Continue profiling MapLibre startup work, which still dominates main-thread scripting.
- Review the selected-country journey on representative physical mid-range mobile hardware.
- Collect field LCP, CLS and INP by device class before declaring the production targets met.
