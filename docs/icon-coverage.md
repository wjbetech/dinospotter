# Fossil icon coverage

## Worldwide sample on 13 December 2026

The follow-up pass on the same 126,101 country-era groups resolved 2,840 additional gaps, reaching 98.09% coverage. The remaining 2,407 fallbacks comprise 1,424 Paleozoic, 633 Mesozoic and 350 Cenozoic groups. Of these, 468 lack all four ranks and 1,939 have broad or unmapped ranks. No missing files, callout mismatches or request failures were detected.

After a worldwide audit, run `node scripts/refresh-icon-evidence.mjs` and `vp fmt packages/utils/src/icon-evidence.ts` to refresh PBDB taxon evidence. Review the diff, run tests and repeat the audit before committing. The script batches exact taxon IDs, skips new redirected IDs and stops if a previous match cannot be retrieved. Only rankless records use this snapshot. Browsing never triggers these requests.

Use genus endings to find candidates. Check the first word only and let recorded taxonomy take precedence. For example, _Psilophyton_ is a plant, _Spirophyton_ is a trace fossil and _Gordonophyton_ is classified as cyanobacteria in this sample. Spore-like endings can support a general microscopic icon without assigning a plant classification.

## Initial worldwide pass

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
