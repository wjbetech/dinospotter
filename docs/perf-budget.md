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

Lighthouse CI on the local production build reported CLS 0, but its three selected-country runs had LCP 3.62–3.70s and TBT 1.92–2.21s, exceeding the LCP budget. MapLibre accounted for most script evaluation and long tasks. The local and protected-preview results differ materially and need investigation before using either as a user-wide performance claim.

## Remaining validation

- Reconcile local and preview cold-start results; investigate MapLibre startup work.
- Review the selected-country journey on representative physical mid-range mobile hardware.
- Collect field LCP, CLS and INP by device class before declaring the production targets met.
