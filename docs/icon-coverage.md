# Fossil icon coverage

Run `vp run audit:icons UK BY RU` from the repository root to check selected countries across all three eras. Use `node scripts/audit-icons.mjs --all` for the full country list. The first full scan is lengthy and runs sequentially with a pause between requests. Successful responses are cached in `.icon-audit/`. Rerun after an interruption to reuse them. Add `--refresh` to the Node command to request fresh data.

Open `.icon-audit/report.json`. Each run replaces the report. Totals count a taxon once per country and era, including groups beyond the 500-record UI limit. The input is the same bounded PBDB sample as Explore, including supplemental dinosaur queries. It does not enumerate every PBDB occurrence. Dropped counts refer to rejected occurrence rows.

1. Check failures first. Partial samples cannot be compared reliably. A 429 stops the scan. Wait before resuming.
2. Missing SVG files and differences between record and callout artwork fail the command. Check that new evidence survives parsing, grouping and conversion to map leaders.
3. Review frequent combinations in `priorities`. Prefer an existing silhouette supported by class, order or family. For missing ranks, inspect the occurrence evidence before adding a rule. Leave ambiguous records on the neutral fallback.
4. Add positive and negative tests, then rerun against the cached samples. Coverage measures asset selection, not anatomical accuracy.
