# DinoSpotter — map and fossil records roadmap

Updated 2026-12-06. This replaces the previous staged roadmap. It tracks work on the active application iteration and the remaining production-readiness improvements.

## Product outcome

Make DinoSpotter feel like a polished field atlas: the map stays clear, returning to the globe preserves geographic context, country and era filters describe the fossil sample accurately, names are understandable without losing species identity, and a long result set stays usable inside the side panel.

Keep the muted green atlas visual language, evidence from the Paleobiology Database (PBDB), responsive behavior, and source attribution. Do not turn unknown or broad records into more certain labels than the source supports.

## Current baseline and investigation notes

- The Explore map no longer shows the scale, MapLibre branding or a separate coordinate footnote. Source links remain available in Map sources, and the field guide explains present-day coordinates.
- The country-focus “Back to globe” action clears the country, zooms out around its previous center, and respects reduced motion. Its control uses shared app tokens.
- The record list now has a responsive maximum height, an internal scroll region and a keyboard-focusable region. Progressive loading observes that region, and loading, empty and error views stay inside it while filters and result summary remain outside.
- Category filters use PBDB taxonomy fields when present and disclosed name/artwork fallbacks otherwise. The visible options and counts are derived from the returned sample.
- Production PBDB sample check for Lithuania: Cenozoic returned 150 records, all of which the current category rules classify as invertebrates; the sampled names include insects and other arthropods. Mesozoic returned 44 records: 37 marine, 3 plant, 1 invertebrate and 3 other; all 12 map highlights were shark taxa. Paleozoic returned 351 records: 301 invertebrate and 50 other. This does not match the reported “plants/rocks” Cenozoic view, so reproduce the exact local UI/filter state and inspect the raw fields before changing classification. “Rock fossils” should not be treated as a biological fossil category unless the source actually describes a trace or organism.
- Local reproduction on 2026-12-06 matches those sample counts. `/explore?cc=LT&era=Cenozoic` exposes only Invertebrates (150); raw classes are Insecta (137) and Arachnida (13). Mesozoic exposes Marine life (37), Plants (3), Other / unclassified (3), and Invertebrates (1); all 37 marine records are Chondrichthyes. Selecting Marine life produces 37 rows and a matching “37 of 44” result summary. Paleozoic exposes Birds (1), Invertebrates (301), and Other / unclassified (49). The reported Cenozoic plants/rocks state was not reproduced; no lithology/rock field is present in these taxon records. Map callouts now follow active search and result filters; clearing filters restores the curated unfiltered picks. The API provides one compact map anchor per returned taxon instead of shipping full occurrence coordinates; the observed 44-record Lithuania response is 20.9 KB, and the 500-record API fixture stays below the existing 250 KiB limit.
- Cross-country local review: the United States Mesozoic sample is capped at 500 of 656 groups and includes 114 dinosaur groups; its category filter shows dinosaur map picks. Brazil’s Paleozoic sample has 316 groups and 34 plant taxa; its plant filter shows plant map picks. Browser fixtures now cover Lithuania across all eras, dinosaur-rich US Mesozoic, and plant-rich Brazil Paleozoic.
- Familiar labels, exact aliases and PBDB common names are available for featured taxa. The existing helper already feeds map callouts, record rows, specimen dialogs and saved finds. The first live sample review found “tyrant lizard king” for _Tyrannosaurus rex_, “ceratopsid” for Ceratopsidae, “snail” for Gastropoda, “porcupine” for Hystrix, “wild boar” for _Sus scrofa_, “zokor” for Myospalax, “rhinoceros” for Rhinocerotidae, “macaque” for Macaca, “gazelle” for Gazella, and “pig” for Sus. The API has no PBDB common names for many records, including the sampled Lithuanian Mesozoic sharks and Brazil Paleozoic plants.

## Stage 1 — Simplify the map frame and globe return

**Scope:** Concerns 1–4. Remove map clutter, retain required source information elsewhere, and make globe return preserve the selected location.

- [x] Remove the MapLibre metric scale from Explore and the MapLibre label/icon from the map frame. Check the MapLibre and Natural Earth notices in `apps/website/public/geo/ATTRIBUTION.md`; keep any required license/source links available in the site’s Map sources destination.
- [x] Remove the separate present-day-coordinate bar beneath the map and reclaim its space. Keep the modern-coordinate explanation in the field guide or another unobtrusive explanatory location so removing the bar does not make the map misleading.
- [x] On “Back to globe,” capture the focused country’s geographic center before clearing country selection. Return to globe projection at a world-scale zoom centered on that country; do not jump to `[0, 20]`.
- [x] Restyle the button with the shared app control tokens and Lucide arrow icon. Preserve a clear label, focus ring, hit target, and placement above map content.
- [x] After removing the coordinate bar, expand the desktop map viewport to nearly the full available screen height and align the globe-return control with the left callout edge. Preserve the existing tablet and mobile map sizing.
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

- [x] Review familiar names and PBDB common names for a representative set of species, genera and broad groups from several countries and eras. PBDB common names are helpful but sometimes broad (“snail”); they are absent for many groups. The species’ accepted scientific name must remain visible when a common name is broader.
- [x] Define one label rule: exact curated alias first, then curated familiar genus/group name, then PBDB common name, and finally the accepted scientific name. Capitalize PBDB common names for display; whenever a label differs from the accepted name, show the accepted name alongside it. Do not invent or infer a common name.
- [x] Apply the same primary and secondary names in map callouts, record rows and specimen dialogs. The shared helper already serves these surfaces and saved finds; browser coverage now checks the label consistency for _T. rex_ and _Allosaurus fragilis_.
- [x] Search across the primary label, accepted scientific name and PBDB common name. Deduplicate repeated aliases in the searchable text; the existing record list remains keyed by PBDB taxon ID so aliases do not create duplicate records.
- [x] Add unit and browser coverage for exact species, curated genus fallback, PBDB common-name fallback, broad groups, missing common names, and searching by familiar and scientific names.

**Acceptance:** A visitor can recognize the primary label, identify the exact accepted taxon when available, and find the record using either familiar or scientific terminology. All three UI surfaces agree.

## Stage 4 — Bound the record list inside the panel

**Scope:** Concern 6. Limit the vertical footprint of long result sets without making records difficult to reach.

- [x] Give the result-list region a viewport-aware maximum height and its own vertical scroll. Keep country/era controls, filter controls and result summary available while the list scrolls.
- [x] Point progressive loading at the list scroll container rather than the document viewport. Keep loading, empty, error and no-results states inside the list region; retain the sample-cap summary with the controls.
- [x] Keep keyboard focus visible as more rows load; make the results region keyboard-scrollable and verify End loads additional rows without moving the document viewport.
- [x] Set useful tablet and mobile list heights and avoid nested horizontal scrolling, clipped focus rings or map/list overlap.

**Acceptance:** A large-country result set no longer makes the page grow by hundreds of rows. Users can reach the final loaded record with wheel, touch and keyboard; controls remain usable; filters and selected-row state continue to work. The sample-cap message remains visible and accurate.

## Stage 5 — Refine the side-panel visual hierarchy

**Scope:** Concern 8. Improve the country and records panel after its content and scroll behavior are correct.

- [x] Review the current panel at desktop, tablet and mobile widths. The desktop review found excessive vertical filter weight and an irrelevant dinosaur-specific note on plant pages; tablet/mobile list measurements and state flows were checked in the browser suite.
- [x] Group controls and results into clear sections with concise labels, consistent spacing and stronger distinction between primary context, secondary filters and supporting metadata. Search and fossil group stay prominent; formation and interval live under an accessible disclosure.
- [x] Improve record-row scanability: make the familiar taxon name the first read, preserve accepted scientific identification, and group formation, age and occurrence count into quieter compact metadata.
- [x] Tune surface depth, borders, selected/focus states and control density using shared design tokens. Keep the muted green atlas palette and keep the map visually dominant.
- [x] Review loading, empty, error, no-results and saved states alongside populated rows so the panel feels like one coherent system. Loading, empty, error and no-results states occupy the same bounded list area; saved finds remain in the matching raised card treatment.

**Acceptance:** At a glance, visitors can tell which country and era they are viewing, how to narrow results, how many results match, and where the list begins. Typography and contrast remain readable at all target widths; the refreshed panel does not compete with the map or specimen dialog.

## Stage 6 — End-to-end review and release

- [x] Review the production preview at desktop width for US Mesozoic dinosaurs (114 matching groups), China Cenozoic mammals (varied familiar labels and artwork), Brazil Paleozoic plants and invertebrates, and Lithuania Cenozoic (150 insect/arachnid records). The Lithuania view showed only the Invertebrates category, consistent with the sampled taxa.
- [x] Verify the country “Back to globe” action on the production preview returns to the unselected globe state.
- [x] Run the existing end-to-end suite at tablet and mobile sizes: the suite covers the 768 px tablet specimen dialog, narrow mobile callout rail, responsive result-list height, map/list category synchronization, specimen details, and recovery states.
- [ ] Complete a focused preview walkthrough of search, row selection, specimen loading/error/retry, keyboard and focus behavior, and the share/map navigation flow.
- [ ] Review visual contrast, screen-reader names, reduced motion, map/list synchronization, and no-data/error recovery on the preview; record any remaining accessibility or visual defects.
- [x] Run `vp test`: 74 tests passed. Run the full Playwright suite in both serial and standard parallel modes: 29 tests passed in each run. Run `vp run website#build`: passed; the existing MapLibre chunk-size advisory remains.
- [ ] Resolve the local full-repository `vp check` formatting failure before considering the repository-wide check complete. It currently reports 71 formatted-file issues outside this roadmap update; CI `check` and `perf` both pass on PR #20.
- [x] Update this roadmap and PR #20 with the preview scenarios, validation evidence, and remaining Stage 6 work.

**Done when:** The map frame is clean and correctly attributed, globe return preserves geographic context, Lithuania and other category filters are evidence-based, names are understandable and specific, long lists stay contained, and the side panel is clear on desktop and mobile.

## New story — Prehistoric Life explorer ([issue #21](https://github.com/wjbetech/dinospotter/issues/21))

**Outcome:** A separate browse experience for recognizable prehistoric animals across all three eras, connecting species to documented fossil discoveries without presenting fossil sampling as a complete ancient range.

- [x] Add a dedicated Prehistoric Life route and main-navigation entry, separate from Explore.
- [x] Curate verified species across Paleozoic, Mesozoic and Cenozoic, with a familiar display name and accepted scientific name.
- [x] Add composable era filtering and search across familiar and scientific names; preserve both in the URL.
- [x] Selecting a species shows its age/context and a smaller interactive map of PBDB georeferenced occurrences.
- [x] Allow map points to reveal available locality, formation and age information; link source records where possible.
- [x] Keep API requests server-side, restricted to curated taxa, cached and bounded by record count, response size and timeout.
- [x] Preserve search and era state when returning from a species view; provide loading, no-mapped-finds, error and retry states.
- [x] Verify browse, selection, keyboard entry, mobile/tablet layout, map points and empty/retry recovery locally (34 browser scenarios; 80 unit tests).
- [x] Review the deployed PR preview and record the remaining merge evidence.

**Preview evidence (PR #22):** [T. rex preview](https://dinospotter-git-feat-prehistoric-life-e2cdc3-wjbetechs-projects.vercel.app/prehistoric-life?species=tyrannosaurus-rex) returns 70 mapped finds from the live occurrence endpoint (HTTP 200), displays locality rows and renders country borders and points in the compact map. Desktop preview has no horizontal overflow; mobile/tablet layout and keyboard activation pass browser checks. Full browser suite passes 34/34 serially.

**Map note:** Fossil find coordinates are plotted on the present-day map. They are not reconstructed ancient geography or a complete species range.

## Working rules

- Work in small, reviewable slices and keep this order unless new evidence changes the priority.
- Verify the behavior in the running application; a passing unit test alone does not establish the visual result.
- Preserve source attribution, scientific uncertainty, reduced-motion support and accessible keyboard behavior as part of implementation.
- Update the active PR and this roadmap as each stage is completed.
