# Fossil icon coverage

## Worldwide sample on 13 December 2026

The same 2,625 cached queries covered 175 countries across three eras. Comparing commits `7f7e2fb` and `2ea407d` gives the following counts of groups using fallback artwork.

| Era       | Sampled groups | Before | After |
| --------- | -------------: | -----: | ----: |
| Paleozoic |         36,222 |  7,023 | 3,068 |
| Mesozoic  |         41,793 |  3,925 | 1,474 |
| Cenozoic  |         48,086 |  2,489 |   705 |
| Total     |        126,101 | 13,437 | 5,247 |

Coverage increased from 89.34% to 95.84%. Both runs completed without request failures, missing assets or record and callout mismatches. Of the remaining gaps, 1,187 lacked all four classification ranks and 4,060 had broad or unmapped ranks. Prioritize diagnostic orders within those groups before assigning artwork to a whole class.

## Running the audit

Run `vp run audit:icons UK BY RU` from the repository root to check selected countries across all three eras. Use `node scripts/audit-icons.mjs --all` for the full country list. The first full scan is lengthy and runs sequentially with a pause between requests. Successful responses are cached in `.icon-audit/`. Rerun after an interruption to reuse them. Add `--refresh` to the Node command to request fresh data.

Open `.icon-audit/report.json`. Each run replaces the report. Totals count a taxon once per country and era, including groups beyond the 500-record UI limit. The input is the same bounded PBDB sample as Explore, including supplemental dinosaur queries. It does not enumerate every PBDB occurrence. Dropped counts refer to rejected occurrence rows.

1. Check failures first. Partial samples cannot be compared reliably. A 429 stops the scan. Wait before resuming.
2. Missing SVG files and differences between record and callout artwork fail the command. Check that new evidence survives parsing, grouping and conversion to map leaders.
3. Review frequent combinations in `priorities`. Prefer an existing silhouette supported by class, order or family. For missing ranks, inspect the occurrence evidence before adding a rule. Leave ambiguous records on the neutral fallback.
4. Add positive and negative tests, then rerun against the cached samples. Coverage measures asset selection, not anatomical accuracy.
