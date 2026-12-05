# Performance budgets

Updated 2026-12-05. These budgets distinguish real-user targets from Lighthouse and build-time checks. Preview simulations are useful for comparisons, but do not substitute for field data or a physical-device review.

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

Fresh Lighthouse 12 runs against the local production preview (same viewport and simulated throttling) report CLS 0 and LCP 1.7–1.8s on both the unselected explorer globe and selected-country route. Selected-country TBT was 0.82–0.90s across three runs, well above the 200ms diagnostic target. Local TBT varied substantially between later runs, so this is not a stable device-level result. The trace attributes about 2.5 seconds of script evaluation to MapLibre across 17 long tasks.

The local Vite preview serves static JSON uncompressed, while the current protected Vercel preview serves it with Brotli. The 110m world geography is 458,581 bytes locally (about 72KB with local Brotli), the US 50m outline is 135,633 bytes (about 36KB compressed), and the places index is 75,120 bytes (about 9.7KB compressed). Vercel returned the world geography with `content-encoding: br` and a cache hit; initial US-boundary and occurrence requests were Brotli encoded but missed the edge cache. This explains much of the local/preview transfer and startup gap, though a stable cold-start comparison and physical-device measurements remain open.

The unselected explorer no longer requests the places index. Across three local production runs, it reduced the initial map load from 17 requests / 873,994 transferred bytes to 16 requests / 798,634 bytes (75,360 bytes less). LCP remained 1.7–1.8s and TBT remained around 0.9s, so this change reduces avoidable transfer without solving MapLibre's blocking work. Selecting a country loads the city labels once as before.

## Remaining validation

- Re-run a directly comparable cold and warm production-preview measurement; the local Vite preview differs because it does not apply Vercel's Brotli compression or edge cache. Investigate MapLibre startup work, which still dominates the local trace.
- Review the selected-country journey on representative physical mid-range mobile hardware.
- Collect field LCP, CLS and INP by device class before declaring the production targets met.
