# DinoSpotter — product roadmap

Updated 2026-12-06. This replaces the former ticket and mentor roadmap. Completed history lives in Git and pull requests.

## Product goal

Help a visitor discover fossil life in a place, understand the evidence, and follow the source. The map is the entry point; the fossil record is the product. DinoSpotter covers ancient life beyond dinosaurs and should say so plainly.

A production release must feel complete on desktop and mobile, remain useful when PBDB is slow, and never imply that featured results are a complete inventory or ancient geography.

## Current baseline

- MapLibre globe and country view with modern borders, cities, scale, up to eight map markers and twelve featured records.
- Three era choices, search over featured names and formations, illustrative category filters, taxon detail dialog, URL sharing and locally saved finds.
- Vercel proxy for PBDB occurrences and taxon details, local fallback, self-hosted geography, automated accessibility checks and a build budget.
- Current work is in draft [PR #19](https://github.com/wjbetech/dinospotter/pull/19).

## Problems to solve

1. **Understanding:** The map, list and dialog give too little explanation of a discovery. Age, location, formation, evidence, uncertainty and source need a clear hierarchy.
2. **Trust:** Twelve map highlights use PBDB occurrence records and selected dinosaur coverage rules; this could be mistaken for scientific importance or unique fossil localities. Fossil categories and artwork still have name-based fallbacks when PBDB ranks are absent.
3. **Exploration:** Three broad eras and twelve featured records do not provide a path into the wider evidence. Search only covers those featured records.
4. **Interface quality:** CSS has accumulated conflicting overrides. The map, list, dialog, guide and collection need a shared component system. The guide and collection are still sections on one long page.
5. **Map clarity:** Leader lines can cross; label density and framing vary by geography. Selected records need an obvious relation to their findspots at every viewport.
6. **Production confidence:** Local checks pass, but deployed country-route performance, real upstream failure behavior, interaction responsiveness and monitoring need verification.

## Release standard

A new visitor can select a country, choose a time interval, find a fossil, understand its age and provenance, open the PBDB evidence, save or share it, and recover from empty or failed data. Verify a large country, small country, island nation and sparse country at desktop and mobile widths. Keyboard and screen-reader journeys must cover the same actions.

## Stage 1 — Product and visual foundation

**Purpose:** Give the existing map and data a coherent product structure and a visual language strong enough to carry later features. This stage changes presentation and navigation; deeper data, taxonomy and map behavior belong to later stages.

### 1.1 Build a home page screen

- [x] Create a new initial screen with the Header and Footer.
  - [x] The area between the header and footer should have a rotating maplibre globe full width and height section with the colored land borders still present, rotating slowly, opacity lowered.
  - [x] A title overlay with a button 'Get Started'.

### 1.2 Define the visual system

- [x] Create a small, named palette for paper, surface, water, selected land, moss actions, borders, primary text, muted text, warning and focus. Check text and control contrast on actual map and panel surfaces.
  - [x] Work through the color scheme to ensure high contrast, visual depth and distinctiveness between sections and components, and overall theme matches the site. Rechecked text pairs against paper, card, inset, selected, callout and library surfaces; all meet 4.5:1 after darkening the warning token.
    - [x] Refine shared paper, surface, ink and moss colors and strengthen the raised-surface shadow.
- [x] Choose display and body typography roles; set shared sizes and line heights for page title, section title, record name, body, caption and map label. Remove unused font files and conflicting declarations.
  - [x] Keep interface type sizes in the responsive `rem` scale, with `clamp()` for display headings and shared Tailwind text utilities mapped to the same tokens. MapLibre cartographic labels retain their map-defined scale.
- [x] Set spacing, radius, border and elevation scales. Raised map, drawer and dialog surfaces use shared elevations; the specimen facts panel is inset and the library surface stays flat.
  - [x] Introduce a shared spacing scale and use it for the workspace gap; apply shared control and elevation tokens to the home action.
- [x] Build a compact component inventory covering header/nav, actions, fields, filters, record rows, map, status, specimen view, guide, collection and footer. Document ownership, current states and follow-up gaps in [`component-inventory.md`](component-inventory.md).
  - [x] Keep reusable component markup and behavior in focused modules; use Tailwind utilities for layout and simple interaction states, with shared tokens and token-backed CSS for map- and dialog-specific presentation.
  - [x] Move the shared header, navigation, share action and footer into component files with Tailwind utilities.
  - [x] Move the country picker, era filter and search controls into component-owned Tailwind styling; remove their superseded CSS selectors.
  - [x] Move fossil record rows and loading, empty and upstream status behavior into component-owned modules with shared token-backed styling.
  - [x] Remove the remaining overlapping legacy record and state selectors after visual review across countries.
- [x] Extract the field guide and saved-finds section renderers from `apps/website/src/ui/workspace.ts` into focused modules.
- [x] Consolidate the repeated rules in `apps/website/src/styles/tokens.css` into tokens and component sections. Keep map and fossil taxonomy colors as data encodings.
  - [x] Align component CSS and Tailwind utilities to the shared theme tokens; remove the accumulated duplicate override blocks.
  - [x] Move specimen dialog, footer, callout artwork colors and key workspace surfaces onto shared color, typography and spacing tokens.

**Review artifact:** A visual board or live component page with desktop and mobile examples. **Acceptance:** One token source controls the main UI; no later override blocks are needed to make a component look correct; contrast and focus are readable.

### 1.3 Design the core screens as a family

- [x] Design the unselected globe view with a clear invitation and a useful explanation of what DinoSpotter contains (this may be best placed on the new home page).
  - [x] Load the exploration globe on entry without an extra button press.
- [x] Design the selected-country workspace: country/time heading, map, up to eight quiet markers, featured record list, filters and a clearly selected fossil. Set a deliberate relationship between map and records. Current selection is synchronized across map callouts, featured rows and the specimen dialog; map leaders have been tuned for clearer connections.
- [x] Design a specimen view that can later accept richer evidence without a wholesale layout change. The field-plate layout groups the familiar and scientific names, PBDB taxonomic identification, recorded age range, country, formation, occurrence-record count, save/share actions and source link.
- [x] Design useful loading, no-results, no-records, upstream-error and saved-empty states with a recovery action where one exists. Loading uses six contextual skeleton rows; no-results can clear filters; no-records offers country and era changes; upstream errors offer retry; saved-empty links back into country exploration.
- [x] Review each design at wide desktop, 768px tablet and 360–390px mobile. Check map area, panel order, scrolling, sticky elements and dialog behavior.
  - [x] Review Germany Mesozoic and Iceland Paleozoic at 390px, including a populated list and an empty result.
  - [x] Adjust the mobile marker rail so it does not cover the map scale, then review tablet and selected specimen states.
  - [x] Review the specimen dialog's loading, error and retry states under simulated upstream failures at 390px and 768px.
    - [x] Make the specimen dialog fit its content with bounded scrolling and separate close and save controls.
    - [x] Review the resized specimen dialog at 768px and 390px, retaining the existing group SVG artwork.
  - [x] Recheck the live Denmark Mesozoic workspace at 768px and 390px, Madagascar at 360px, the home screen at 390px, and the selected specimen dialog at 768px and 390px. The callout rail stays clear of the map scale, the panel stacks below the map, the dialog remains in bounds, and page-level horizontal overflow is absent at 360px.
  - [x] Confirm the empty-data recovery route remains covered by the existing browser test; the live Madagascar Paleozoic endpoint returned records during this walkthrough, so no live empty state was observed.

**Review artifact:** Annotated screen captures or prototypes for these states. **Acceptance:** A user can identify the main action and current selection at a glance on each viewport; map and records do not obscure one another.

### 1.4 Edit the product language

- [x] Create a short vocabulary sheet for country, era, fossil group, recorded site, formation, featured records and source. Use the same terms in map, list, specimen view and guide. See [`product-language.md`](product-language.md).
- [x] Replace generic or misleading labels, including copy that suggests all results are dinosaurs or that twelve featured groups are a country's complete record.
- [x] Put brief provenance notes where they answer a real question: present-day coordinates by the map; occurrence-record selection and limited scope by the featured list; Paleobiology Database attribution by the evidence. Record ages and formations are labeled directly; the UI makes no data-freshness claim because the feed does not provide one.
- [x] Write specific empty and error messages with the next action. Review labels at narrow widths and with screen readers.

**Review artifact:** A copy deck covering every visible state. **Acceptance:** No unexplained specialist term blocks the main journey; caveats are concise and close to the claim they qualify.

### 1.5 Implement and accept Stage 1

- [x] Implement navigation, tokens, components and copy in small PR slices, reviewing the real app after each slice. Keep state and data contracts intact unless the design explicitly requires a change.
- [x] Run the repo checks, meaningful browser journeys and accessibility checks. Review screen captures for an unselected globe, a dense country, a sparse country, a selected specimen and mobile.
- [x] Complete a human visual walkthrough against the agreed design direction, fix the findings and record the remaining issues under the appropriate later stage.

**Acceptance review:** `vp check`, `vp test` (56 tests), production build, and the full Playwright suite (24 journeys) pass. The country-focus journey includes an axe check and keyboard specimen-dialog flow. The current responsive walkthrough reviewed the home at 390px, selected-country views at desktop, 768px, 390px and 360px, and the specimen dialog at 390px and 768px. The 360px document has no horizontal overflow; the mobile callout rail clears the map scale; the dialog stays within the viewport. Existing browser coverage verifies empty data, loading and upstream-error recovery; live Madagascar Paleozoic data was populated during this review. The known Stage 2 taxonomy and classification gaps remain tracked there.

**Owner sign-off:** Product owner approved the current direction and authorized continuation into Stage 2.

**Stage exit:** All four destinations have a purpose; the visual system is consistent; the core states are readable at 360px and desktop; keyboard focus, contrast and scrolling work; the user accepts the direction before Stage 2 expands functionality.

## Stage 2 — Reliable exploration

- [x] Make selected record state consistent across map, list and detail, including filtering and reset.
  - [x] Share selection across the map callouts, featured list and specimen dialog; expose the active record with `aria-current`.
  - [x] Keep a selected featured record in the eight-callout map set, clear it when filters remove its row, retain it when Reset restores that row, and clear it when country or era changes.
- [x] Use Natural Earth 50m outlines in country focus while retaining the compact 110m globe; fetch only the selected country and fall back to the base outline if detail data is unavailable.
- [x] Place markers and leaders using projected screen positions. Reduce avoidable crossings, keep names in bounds and quiet unrelated lines. Check dense, sparse, wide and island countries.
  - [x] Optimize line-to-callout assignment against MapLibre's live projected findspot coordinates; retain stable fallback placement outside the map renderer.
  - [x] Review China (wide, dense), Denmark (islands) and Iceland (sparse empty era) in the app; callouts remain within the frame and empty state has no stale overlays.
- [x] Expand the Mesozoic candidate pool using PBDB clade-filtered occurrences and use those verified groups for callout artwork, while keeping the featured list limited to twelve.
- [x] Prioritize named dinosaur species and genera in the featured Mesozoic records when PBDB supplies them, retaining broader finds where necessary.
- [x] Use PBDB common names when available, keep the accepted scientific species name visible, and use familiar aliases only for exact taxa; fall back to the scientific name when PBDB has no common name.
- [x] Redraw all twelve animal-group icons for the atlas. Review the shared artwork at compact marker and record-row sizes.
- [x] Expand taxonomy-backed artwork beyond the three dinosaur groups and prefer verified PBDB classifications where they are present.
  - [x] Carry PBDB phylum, class and order into record and callout artwork, with a fallback when the classification is too broad.
  - [x] Add family-aware mammal artwork for horses, deer, bovids, rhinos and pigs, plus rodent and primate profiles where the order is known.
  - [x] Resolve supported mammal family and dinosaur clade artwork when PBDB supplies those ranks without higher-rank fields; narrow pterosaur name matching to avoid unrelated genera.
  - [x] Map PBDB angiosperm, cycad, lycophyte and fern class labels to existing plant art; keep broad Saurischia unclassified at silhouette level.
  - [x] Centralize record filter categories in shared utilities; use PBDB family and rank evidence and keep broad, unclassified reptiles from being labeled as marine.
  - [x] Enlarge callout artwork and restore distinct fossil-group colors. Review Germany, Denmark, South Korea and the United States.
  - [x] Add specific artwork for PBDB-resolved brachiopods, bryozoans, anthozoans, echinoids, crinoids, asteroids, sponges, annelids, turtles, crocodilians and squamates; keep unrelated or unresolved groups on the neutral fossil fallback instead of showing a misleading trilobite.
  - [x] Use diagnostic bird orders and primate families when PBDB's broader class/order fields are missing or conflict; give specific plant orders precedence over broad or conflicting class values.
  - [x] Review live China Cenozoic, Germany Mesozoic and Madagascar Cenozoic records in the app. Confirm mammal families, ammonites, bivalves, ferns/horsetails, bryozoans, birds, turtles, crocodilians and echinoids resolve to the intended artwork.
- [x] Separate the twelve map-featured taxa from a broader PBDB record sample; return compact taxon summaries with a representative findspot and lazy-render the drawer in 48-row batches.
  - [x] Keep all occurrence coordinates on the twelve featured map cards; retain the PBDB occurrence-record count on broader list rows and specimen dialogs.
  - [x] Cap the compact broader sample at 500 taxa and label it as a PBDB sample, not a complete country inventory; verify the payload stays below the 250 KB response budget.
- [x] Add evidence-aware category, formation and geological interval filters with counts and shareable URL state; label name-based classifications as estimates.
  - [x] Derive category counts from PBDB taxonomy fields where present; clearly disclose fallback name-based groupings and keep unknown groups under Other.
  - [x] Populate formation and interval options only from returned sample records and show the number of records in each option.
  - [x] Preserve filters in copied URLs and specimen-dialog open/close; keep name and category on era changes, clear era-specific formation and interval, and clear all filters on country changes.
  - [x] Handle partial and older cached payloads that omit interval data without failing the record view.
- [x] Make country and era changes predictable in loading, cached, stale, empty, rate-limited and failed states.
  - [x] Read session snapshots immediately, keep them visible during a network refresh, and persist successful network responses without replacing cached records with empty initialization state.
  - [x] Distinguish loading, cached, stale, rate-limited, degraded fallback, empty and failed states; keep a retry action available when live records cannot be fetched.
  - [x] Respect the API's `Retry-After` value before enabling another request; when a refresh is rate-limited or fails, retain the last saved records.
  - [x] Preserve keyboard focus if a live data refresh replaces the map callout that opened the specimen dialog.

**Done when:** Selection is unambiguous, map clutter stays controlled, and sparse countries have a useful path.

## Stage 3 — Evidence-rich fossil content

- [x] Replace the generic large dialog with a specimen view prioritizing name, taxonomic status, age, location, formation, occurrence-record count and source. Reviewed at desktop and covered at desktop, 768px tablet and 390px mobile widths.
- [x] Use PBDB classification fields where available and audit art mapping against real results from several countries; leave unsupported ranks on generic fallback art.
- [x] Explain how map highlights are selected and distinguish occurrence-record counts from unique localities or scientific importance. Most picks use PBDB occurrence-record counts; Mesozoic dinosaur highlights balance major groups and favor named species or genera when available. Renamed the UI count from “sites” to “occurrence records” and retained backward compatibility for saved snapshots.
- [x] Build a field guide for fossil groups, geological time, PBDB records and the limits of modern-border maps. Added a scannable three-era timeline, plain-language coverage of the groups represented, a clear explanation of occurrence-record counts, modern-coordinate/border limitations and a direct PBDB source link; styled responsively in the atlas visual system.
- [x] Make saved finds robust without accounts: explain browser-only storage and site-data deletion, reopen and remove finds directly from the collection or specimen view, and report blocked reads and failed writes accessibly. Keep account sync out of scope unless user demand warrants it.

**Done when:** Visitors understand a find without leaving for basic context, and factual claims are traceable.

## Stage 4 — Data and performance hardening

- [x] Audit proxy limits, upstream timeouts, retries, cache headers, stale behavior, schema validation and response size across common and sparse countries. Era requests run in parallel with bounded optional dinosaur/name enrichment; 429 delays are normalized and manual retry remains user-driven. Validated occurrence/taxon payloads before mapping, enabled edge caching with an observable stale response, and compacted feature/list payloads while preserving counts. Live local checks: US Mesozoic 143 KB / 3.5s and Madagascar Cenozoic 93 KB / 3.1s, each returning 12 featured groups; response-size tests stay below 250 KiB.
- [ ] Measure deployed focused-country LCP, CLS, API latency and interaction responsiveness on mid-range mobile hardware. Set evidence-based thresholds using the existing budget as a baseline.
  - [x] Capture a three-run Lighthouse 12 mobile-emulated baseline on the protected Vercel preview (US, Mesozoic; 390×844, simulated throttling): LCP 0.80–2.97s, CLS 0.149 in every run, TBT 163–1,586ms, and cached occurrence API 105–209ms / about 15.4KB transferred. The first run is materially slower; keep cold-start and warm results distinct.
  - [x] Set initial targets: mobile and desktop field p75 LCP ≤2.5s, CLS ≤0.1 and INP ≤200ms; use Lighthouse TBT ≤200ms only as a pre-field-data interaction proxy. Keep the existing ≤250KiB API response budget and target a warmed focused-country request p75 ≤500ms. Core Web Vitals targets follow [web.dev guidance](https://web.dev/articles/vitals).
  - [x] Reserve responsive header and footer mount space to prevent the JavaScript-rendered shell from shifting the workspace. The built app's 390×844 retest reduced CLS from 0.149 to 0.000.
  - [x] Recheck the fix on the updated protected preview with three mobile-emulated runs: CLS 0, LCP 0.80–1.03s, warm TBT 186–223ms and warm occurrence API 99–112ms. The first cold pass was slower (TBT 1.12s, API 1.47s), so keep warm and cold results distinct.
  - [x] Add a Lighthouse CI regression assertion for CLS ≤0.1, alongside the existing LCP ≤2.5s assertion.
  - [x] Defer the places index until a country is selected. This removes one request and 75,360 locally transferred bytes (8.6%) from the unselected globe; city labels still load on country selection and are cached for the session. The regression is covered by Playwright.
  - [x] Skip redundant projection, filter, paint and camera updates during the initial unselected-globe sync. Three local production runs showed median TBT improve from 3.34s to 3.15s (about 6%), while LCP stayed around 3.6s. Keep investigating the remaining MapLibre startup cost.
  - [x] Compare the change on adjacent protected Vercel previews with three mobile-emulated runs each. Unselected-globe median TBT improved from 2.98s to 2.57s (about 14%), LCP from 3.3s to 3.2s, with CLS 0 on both; MapLibre long-task totals also fell. Selected-route API returned 200 (34ms warm, 1.57s cold). Details and limitations are in [`perf-budget.md`](perf-budget.md).
  - [x] Probe worker count, deferred focus layers, a lower world-source zoom cap, canvas-composited land textures, country-label suppression, parallel country/texture loading and MapLibre 6.21.0 individually. None established a reliable startup improvement; label suppression did not help, 6.21.0 was slower in this local comparison and exceeded the bundle budget, and the texture and parallel-loading results were confounded by run order. Findings are recorded in [`perf-budget.md`](perf-budget.md), and all probe code and dependency changes were reverted.
  - [x] Avoid adding empty leader/findspot GeoJSON sources and layers on the unselected globe. Country selection and globe-return journeys pass; local Lighthouse variance did not establish a TBT reduction, so this is recorded as removal of unnecessary idle resources rather than a performance win.
  - [ ] Continue reducing MapLibre startup work and validate representative physical mid-range mobile hardware. The updated protected-preview unselected-globe TBT remains 2.12–2.58s, far above the 200ms diagnostic proxy; selected-route TBT is 0.96–1.96s. Local preview lacks Brotli and edge caching. Device review and field Core Web Vitals remain open. See [`perf-budget.md`](perf-budget.md).
- [x] Verify exact geographic data versions, provenance, attribution and asset licenses. Pinned all Natural Earth files to v5.1.2, checked 177 globe geometries against source, reproduced 176 focused-country outlines byte-for-byte, and reproduced the 494-place dataset apart from its trailing newline. Confirmed the local style uses no external tiles and recorded MapLibre GL JS 6.7.0's BSD-3-Clause license in [`ATTRIBUTION.md`](../apps/website/public/geo/ATTRIBUTION.md).
- [x] Remove dead assets, obsolete code and stale documentation. Removed the unused Inter dependency and catalog entry, orphaned era/paleo spike helpers and starter exports/test, empty handoff placeholders, and generic package metadata. Replaced the Vite+ starter READMEs and refreshed the performance, readiness and issue-tracker guidance.
- [ ] Add privacy-conscious production error and usage visibility to detect broken routes and upstream failure rates.
  - [x] Add production-only aggregate page views for the home and explore routes; redact query strings and fragments, limit referrers to the origin, and disclose analytics in the footer. Do not emit custom interaction events.
  - [x] Emit bounded structured PBDB proxy failure categories and durations without country/taxon identifiers or raw upstream text; use Vercel's built-in request/function metrics for denominator and route health.
  - [x] Document privacy boundaries and the dashboard review workflow in [`observability.md`](observability.md).
  - [x] Confirmed the Vercel Hobby plan and enabled Web Analytics for the project (50,000 included events/month; intake pauses above the limit).
  - [x] Smoke-check the current PR #17 preview in Korea, Belgium and the US. The Belgium and US Mesozoic routes return 12 featured records, including Janavis, Megalosaurus, Iguanodon and Mantellisaurus in Belgium, and T. rex, Allosaurus, Diplodocus, Apatosaurus and Stegosaurus in the US. The older `48cc41c` preview returned 500 from both fossil API routes; the `.js` helper imports fixed the current preview.
  - [ ] After root PR #17 is merged and deployed, confirm production pageview intake and review PBDB proxy failure logs in Vercel.

**Done when:** Preview performance meets agreed thresholds, failures are observable, and upstream outages have a documented recovery path.

## Stage 5 — Launch and iteration

- [x] Accept the full discovery, evidence, save and share journeys on a production preview at desktop and mobile widths.
  - Verified the current PR preview at 1280×720 and 390×844: country and era changes, search and no-results recovery, specimen evidence, save persistence, share/copy links, keyboard activation and Escape focus restoration, and back-to-globe.
  - Mobile check confirmed the marker rail stays clear of the map scale and the specimen dialog fits within the viewport. Checked US and Belgium records, including sparse and dense result sets.
- [ ] Complete keyboard, screen-reader, contrast, map-alternative and reduced-motion reviews.
- [ ] Review SEO and share metadata, source attribution, content accuracy, support/contact path and deployment settings.
- [ ] Choose and declare a source-code license before presenting the repository as reusable open source; keep the internal utility package private until then.
- [ ] Resolve the draft PR into a reviewable release scope; merge and deploy after these checks and human visual review.
- [ ] Choose subsequent features from observed searches, behavior, load times and errors. Consider comparisons, collections and deeper time navigation when they improve the core journey.

**Done when:** Production smoke checks pass, the release has an owner and rollback path, and the next iteration follows observed use.

## Working rules

- Work in reviewable slices. Mark a task complete only when its behavior is visible and checked.
- Keep the muted green atlas direction while allowing the visual system to evolve.
- Tie factual claims to PBDB data or clearly labeled editorial content.
- Update this roadmap and the active PR when scope or evidence changes. It guides priority without freezing better ideas.
