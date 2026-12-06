# DinoSpotter — map and fossil records roadmap

Updated 2026-12-06. This replaces the previous staged roadmap. Completed work remains in Git history and merged PRs; this document tracks the next work from the current production app.

## Product outcome

Make DinoSpotter feel like a polished field atlas: the map stays clear, returning to the globe preserves geographic context, country and era filters describe the fossil sample accurately, names are understandable without losing species identity, and a long result set stays usable inside the side panel.

Keep the muted green atlas visual language, evidence from the Paleobiology Database (PBDB), responsive behavior, and source attribution. Do not turn unknown or broad records into more certain labels than the source supports.

## Current baseline and investigation notes

- The Explore map adds a MapLibre metric scale, shows MapLibre branding/attribution, and renders a separate present-day-coordinate footnote beneath the map. These compete with the map and its surrounding layout.
- The country-focus “Back to globe” action clears the country and resets the camera to a fixed world center. It loses the selected country's position. Its styling is separate from the app's newer shared control treatment.
- The record list is progressively rendered in batches, but it has no bounded internal scroll region. Its intersection observer follows the document viewport.
- Category filters use PBDB taxonomy fields when present and disclosed name/artwork fallbacks otherwise. The visible options and counts are derived from the returned sample.
- Production PBDB sample check for Lithuania: Cenozoic returned 150 records, all of which the current category rules classify as invertebrates; the sampled names include insects and other arthropods. Mesozoic returned 44 records: 37 marine, 3 plant, 1 invertebrate and 3 other; all 12 map highlights were shark taxa. Paleozoic returned 351 records: 301 invertebrate and 50 other. This does not match the reported “plants/rocks” Cenozoic view, so reproduce the exact local UI/filter state and inspect the raw fields before changing classification. “Rock fossils” should not be treated as a biological fossil category unless the source actually describes a trace or organism.
- Local reproduction on 2026-12-06 matches those sample counts. `/explore?cc=LT&era=Cenozoic` exposes only Invertebrates (150); raw classes are Insecta (137) and Arachnida (13). Mesozoic exposes Marine life (37), Plants (3), Other / unclassified (3), and Invertebrates (1); all 37 marine records are Chondrichthyes. Selecting Marine life produces 37 rows and a matching “37 of 44” result summary. Paleozoic exposes Birds (1), Invertebrates (301), and Other / unclassified (49). The reported Cenozoic plants/rocks state was not reproduced; no lithology/rock field is present in these taxon records. Map callouts now follow active search and result filters; clearing filters restores the curated unfiltered picks. The API provides one compact map anchor per returned taxon instead of shipping full occurrence coordinates; the observed 44-record Lithuania response is 20.9 KB, and the 500-record API fixture stays below the existing 250 KiB limit.
- Cross-country local review: the United States Mesozoic sample is capped at 500 of 656 groups and includes 114 dinosaur groups; its category filter shows dinosaur map picks. Brazil’s Paleozoic sample has 316 groups and 34 plant taxa; its plant filter shows plant map picks. Browser fixtures now cover Lithuania across all eras, dinosaur-rich US Mesozoic, and plant-rich Brazil Paleozoic.
- Familiar labels, exact aliases and PBDB common names already exist. The policy needs a review for species specificity, consistency across map/list/specimen views, and search by both familiar and scientific names.

## Stage 1 — Simplify the map frame and globe return

**Scope:** Concerns 1–4. Remove map clutter, retain required source information elsewhere, and make globe return preserve the selected location.

- [x] Remove the MapLibre metric scale from Explore and the MapLibre label/icon from the map frame. Check the MapLibre and Natural Earth notices in `apps/website/public/geo/ATTRIBUTION.md`; keep any required license/source links available in the site’s Map sources destination.
- [x] Remove the separate present-day-coordinate bar beneath the map and reclaim its space. Keep the modern-coordinate explanation in the field guide or another unobtrusive explanatory location so removing the bar does not make the map misleading.
- [x] On “Back to globe,” capture the focused country’s geographic center before clearing country selection. Return to globe projection at a world-scale zoom centered on that country; do not jump to `[0, 20]`.
- [x] Restyle the button with the shared app control tokens and Lucide arrow icon. Preserve a clear label, focus ring, hit target, and placement above map content.
- [x] Respect reduced motion when animating from country view to globe view.

**Acceptance:** No scale, MapLibre logo/attribution, or footnote bar remains inside or under the Explore map; source credits remain discoverable. Returning from several different countries clears selected-country UI and URL state while showing the globe with the former country at its center. The transition works with reduced motion, mouse, touch and keyboard at desktop and mobile widths.

## Stage 2 — Verify country filters and fossil categories

**Scope:** Concern 5. Resolve the Lithuania mismatch with data evidence before changing rules.

- [x] Reproduce the reported Lithuania Cenozoic and Mesozoic views on the current local app. Record the URL, selected filters, visible rows and category counts. The reported Cenozoic plants/rocks view was not present in the current local sample.
- [x] Compare those views with `/api/occs` payloads and raw PBDB fields (`phylum`, `taxonClass`, `taxonOrder`, `taxonFamily`, flags and accepted name). The current records explain the observed categories; the reported mismatch is not reproduced.
- [x] Keep biological categories separate from lithology/rock terminology. Lithuania records contain taxonomy, not rock/lithology labels; uncertain taxa remain under “Other / unclassified,” while trace classification has existing name/artwork regression coverage.
- [x] Make category-option counts, filtered rows, map picks and result summary refer to the same country, era and result sample. Preserve clear URL/reset behavior when filters change.
- [x] Add Lithuania regression cases across all eras with taxonomy-backed and unclassified records. Verify category counts, row totals, map callouts, URL updates and reset behavior.
- [x] Add regression cases for a dinosaur-rich country and a plant-rich country; confirm the filtered callouts match each category in the running app.

**Acceptance:** Every shown category is supported by the source fields or an explicit, tested fallback. Selecting a category yields the displayed number of matching rows, including after era/country changes and reset. The Lithuania discrepancy is either fixed or explained by actual PBDB coverage without labeling fish, plants, or rocks incorrectly.

## Stage 3 — Make names easier to understand and still specific

**Scope:** Concern 7. Improve the naming rules after confirming the taxon data used by the filter work.

- [ ] Review familiar names and PBDB common names for a representative set of species, genera and broad groups from several countries and eras. Flag generic, awkward, mismatched or unsupported common names.
- [ ] Define one label rule: prefer a verified, understandable name when it preserves the identity of the returned taxon; keep the accepted scientific name visible wherever the familiar label broadens or differs; use the scientific name alone when no dependable familiar label exists.
- [ ] Apply the same primary and secondary names in map callouts, record rows and specimen dialogs. Do not invent common names or collapse a species to a genus-only label without showing the species name.
- [ ] Search across the primary label, accepted scientific name and verified common name. Keep duplicate aliases from producing duplicate records.
- [ ] Add unit and browser coverage for exact species, common-name fallback, broad groups, missing common names, and search by each displayed name.

**Acceptance:** A visitor can recognize the primary label, identify the exact accepted taxon when available, and find the record using either familiar or scientific terminology. All three UI surfaces agree.

## Stage 4 — Bound the record list inside the panel

**Scope:** Concern 6. Limit the vertical footprint of long result sets without making records difficult to reach.

- [ ] Give the result-list region a viewport-aware maximum height and its own vertical scroll. Keep country/era controls, filter controls and result summary available while the list scrolls.
- [ ] Point progressive loading at the list scroll container rather than the document viewport. Keep loading, empty, error and end-of-sample states inside the list region.
- [ ] Keep keyboard focus visible as more rows load; ensure scrolling a focused row into view does not scroll the entire page unexpectedly.
- [ ] Set a useful mobile list height and avoid nested horizontal scrolling, clipped focus rings or map/list overlap.

**Acceptance:** A large-country result set no longer makes the page grow by hundreds of rows. Users can reach the final loaded record with wheel, touch and keyboard; controls remain usable; filters and selected-row state continue to work. The sample-cap message remains visible and accurate.

## Stage 5 — Refine the side-panel visual hierarchy

**Scope:** Concern 8. Improve the country and records panel after its content and scroll behavior are correct.

- [ ] Review the current panel at desktop, tablet and mobile widths. Mark where the country/era context, filters, match count, result list and recovery states compete for attention.
- [ ] Group controls and results into clear sections with concise labels, consistent spacing and stronger distinction between primary context, secondary filters and supporting metadata.
- [ ] Improve record-row scanability: make the familiar taxon name the first read, preserve accepted scientific identification, and de-emphasize formation, age and occurrence count without sacrificing contrast.
- [ ] Tune surface depth, borders, selected/focus states and control density using shared design tokens. Keep the muted green atlas palette and keep the map visually dominant.
- [ ] Review loading, empty, error, no-results and saved states alongside populated rows so the panel feels like one coherent system.

**Acceptance:** At a glance, visitors can tell which country and era they are viewing, how to narrow results, how many results match, and where the list begins. Typography and contrast remain readable at all target widths; the refreshed panel does not compete with the map or specimen dialog.

## Stage 6 — End-to-end review and release

- [ ] Run the complete map-return, country/era, filter, search, record selection and specimen flows on the production preview.
- [ ] Check a large country, Lithuania across all eras, a country with substantial dinosaur coverage, a plant-rich country, and a sparse country at desktop, tablet and mobile widths.
- [ ] Review keyboard operation, screen-reader names, reduced motion, focus visibility, contrast, map/list synchronization and no-data/error recovery.
- [ ] Run `vp check`, `vp test`, the relevant Playwright suite, and a production build. Fix regressions before merging.
- [ ] Update this roadmap and the active pull request with observed outcomes, remaining limitations and screenshots or test evidence.

**Done when:** The map frame is clean and correctly attributed, globe return preserves geographic context, Lithuania and other category filters are evidence-based, names are understandable and specific, long lists stay contained, and the side panel is clear on desktop and mobile.

## Working rules

- Work in small, reviewable slices and keep this order unless new evidence changes the priority.
- Verify the behavior in the running application; a passing unit test alone does not establish the visual result.
- Preserve source attribution, scientific uncertainty, reduced-motion support and accessible keyboard behavior as part of implementation.
- Update the active PR and this roadmap as each stage is completed.
