# DinoSpotter — public beta and repeat-visit roadmap

Updated 2026-12-13. This roadmap replaces the previous feature-stage roadmap. The product goal is to make DinoSpotter trustworthy and useful for public visitors, with enough curated discovery to reward exploration and give people a good reason to return.

The roadmap is tracked in [issue #23](https://github.com/wjbetech/dinospotter/issues/23). Research on museum and map-exploration patterns is in [experience-patterns.md](research/experience-patterns.md).

## Product promise

Explore where fossil finds have been recorded, browse recognizable prehistoric life across the Paleozoic, Mesozoic and Cenozoic, understand the limits and sources of the evidence, and keep a small field notebook in this browser.

“Repeat visits” is a hypothesis to validate, not a claim that an app feature will create retention. Do not add streaks, arbitrary scores, daily-content obligations, accounts or social features to this beta. Let useful saved context and short, optional expeditions earn a return visit.

## Current foundation

- The Explore experience has country/era selection, taxonomy-aware search and filters, map/list synchronization, specimen details, bounded result scrolling, recovery states and present-day fossil coordinates over modern borders.
- Prehistoric Life is a separate cross-era browsing route with a curated set of 31 taxa, search, era filtering and a bounded occurrence map.
- Saved Finds works in browser-local storage. The site has a muted-green atlas identity, shared design tokens, self-hosted geography and server-side PBDB proxies.
- PR #22 is merged to `master`. Its recorded verification is 80 unit tests, 34 serial browser scenarios, passing CI `check` and `perf`, successful builds and passing bundle budgets.
- A Vercel deployment for the current master commit is recorded as READY. That status is not a production journey smoke test.

## Experience architecture

### Primary routes and navigation

Keep the main navigation focused on **Explore**, **Prehistoric life**, and **Saved finds**. The Field guide remains a contextual reference from the footer or relevant evidence notes, rather than a competing primary task. Guided expeditions should initially be curated entry cards inside Prehistoric Life, not a fourth top-level destination.

| Route                                      | Visitor purpose                                                        | Primary action                                          | Useful next step                                                                 |
| ------------------------------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Explore                                    | Find fossil groups by present-day country and geological era           | Choose a country, era, then inspect map or list results | Open a record, save it, share the scoped map, or browse related prehistoric life |
| Prehistoric life                           | Find a recognizable animal from any of the three eras                  | Search or browse a curated animal and its evidence      | Inspect mapped occurrences, open Explore in context, or save the animal          |
| Saved Finds (`/explore#saved-finds` today) | Return to things the visitor chose to keep                             | Reopen a saved record or collection                     | Continue an expedition, remove an item, or resume the original map context       |
| Field guide (`/explore#field-guide` today) | Understand time periods, sources, coordinate limits and evidence terms | Follow a concise topic or source link                   | Return to the map or relevant record                                             |

### Core visitor journeys

The flow map below is a **proposal for review**, not a claim that behavior has been approved or built. Stage 1 must confirm the paths and identify any changes before implementation.

1. **First discovery:** direct visit/shared URL → choose country and era → search/filter or select on the map → matching callouts, count and list update together → open a record → inspect age, source and coordinate precision → save or share the scoped URL. If there are no matches, show the active filters and a clear reset; if the request fails, keep the selected scope and offer retry or the existing fallback.
2. **Recognizable animal:** open Prehistoric Life → search or browse an era → choose a species → read its familiar and accepted names → inspect mapped finds. If occurrence data is empty, explain that no mapped finds are available; if loading fails, allow retry without losing search/era state → save or open related Explore context.
3. **Short guided expedition (proposed):** choose an optional era expedition → review its topic, length and sources → start → inspect a stop's interpretation and evidence → continue, pause, or leave → on completion, offer related map/species choices. Store progress only in this browser and allow resume; unavailable storage should leave the expedition usable for the current visit.
4. **Return visit:** open Saved Finds in the same browser → see the local-storage explanation and saved entries → reopen saved record/context or resume expedition → remove an item, undo where supported, or clear the notebook with confirmation. If storage is unavailable, explain the limitation without blocking exploration.
5. **Shared/recovery paths:** a visitor arriving at any supported URL can use back/reset without losing unrelated search context. A malformed or stale selection resolves to a safe route state. Every journey includes loading, empty/no-map-data, network/API error and retry behavior; map results have a keyboard-accessible list alternative.

## Delivery stages

Each stage is a reviewable release slice. Scope changes require updating this roadmap and issue #23. The proposed content targets below are initial planning assumptions to be checked against source coverage and manual review before curation begins.

### Stage 1 — Establish the public-beta baseline and complete journey contracts

**Outcome:** one accurate readiness picture, agreed user journeys and explicit acceptance checks before adding more features.

- [x] Reconcile readiness, observability and roadmap documents against `master`; keep shipped evidence separate from pending checks. Performance measurements remain historical evidence in [`perf-budget.md`](perf-budget.md) and still need a fresh-device baseline.
- [x] Verify primary journeys, shared URLs, source links and simulated recovery on production after PR #25. See [Stage 1 findings](stage-1-baseline.md).
- [x] Exercise local map recovery for missing modules, failed outlines and simulated WebGL context loss after startup. Repeated context-loss simulations on production.
- [x] Confirm current beta navigation and browser-local saves. Cross-page saving is planned. Expedition flows remain proposals in [journey contracts](journey-contracts.md).
- [x] Exercise the emulated tablet journey across Home, Explore, specimen details, Saved Finds, Field Guide and Prehistoric Life, including locality evidence without a working map.
- [x] Document PBDB data attribution and the 2026 user guide's CC0 and citation guidance. Individual artwork provenance remains under review.
      Stage 1 is wrapped up for now by the owner's decision. The remaining work is deferred, not verified or complete. See [Stage 1 findings](stage-1-baseline.md) for existing evidence.

#### Deferred Stage 1 backlog

- [ ] Complete spoken screen-reader checks and measured physical-device performance testing.
- [ ] Finish [artwork provenance and rights review](artwork-provenance.md), recording evidence or replacing assets whose origins cannot be established.
- [ ] Publish suitable privacy and feedback information, and verify the chosen indexing policy before a public beta.
- [ ] Verify production analytics intake after the follow-up fix is deployed, hosting quotas and alert availability, and rehearse rollback.

The owner approved the production domain, browser-local saves, GitHub Issues for feedback, and repository-owner incident and rollback responsibility. Deferring these checks permits Stage 2 work to begin and does not signify public-beta readiness.

### Stage 2 — Make discovery and saved context work as one application

**Outcome:** visitors can move between maps, species and saved finds without losing context or hitting dead ends.

- [x] Define a shared saved-item model for Explore records and Prehistoric Life taxa, including source identity, display and scientific names, era, country/context and a safe reopen destination. Legacy Explore storage remains readable.
- [x] Add notebook-style pages with keyboard-operable controls, reduced-motion support and optional page sounds off by default.
- [x] Add save/remove actions to Explore record rows, specimen details and Prehistoric Life species details, with confirmation and notebook undo.
- [x] Save and remove Prehistoric Life animals alongside existing Explore finds in browser-local storage, and reopen both from the Field Notebook.
- [x] Add save and remove controls to Explore record rows and era/type filters to the notebook.
- [x] Review and refine notebook entries, filtering and page controls at desktop and emulated phone widths. Confirm keyboard focus after removal and reduced-motion behavior in browser tests.
- [x] Provide an undo action after removing a notebook entry, including the last entry. Restoring an entry uses an idempotent write to avoid accidentally removing a find restored in another tab.
- [x] Make Saved Finds a field notebook with era/type filters, context reopening, individual removal, undo and explanations of browser-local persistence and unavailable storage.
- [x] Keep map, selected record, list selection, filters and URL synchronized across Explore and Prehistoric Life; provide a list-first alternative when map interaction is unavailable. Prehistoric Life now preserves the selected locality as `occ` in shareable URLs and restores it through Back/Forward.
- [x] Complete the automated loading, empty, no-map-data, error, retry and reset audit across desktop and narrow-screen flows. See [Stage 2 recovery audit](stage-2-recovery-audit.md); live-device behavior remains a separate human check.
- [x] Audit automated recovery coverage and add regression checks for specimen history navigation and late responses. See [Stage 2 recovery audit](stage-2-recovery-audit.md) for remaining gaps.
- [x] Keep country selection, map focus and filters synchronized through Back and Forward, and ignore late results after returning to the globe. Verify with browser regression tests.
- [x] Preserve unavailable filters from shared URLs as visible, clearable selections, and recover from malformed fossil response structures with a retry state.
- [x] Make every returned Prehistoric Life locality available in the list and retain the selected locality through map failure and retry.
- [x] Check notebook paging, filter recovery, animal saving and Explore row saving with a keyboard. Run automated accessibility checks on the notebook and animal controls, including an emulated phone with a failed map.
- [x] Apply accessible names, keyboard/focus behavior, reduced-motion support and live status updates across the saved/discovery journeys; run axe checks on the full Prehistoric Life collection, retry error and mobile list-fallback states.

**Gate:** met for the current scope. Automated desktop/narrow-screen journeys, synchronization, keyboard flows and simulated recovery pass. Human spoken screen-reader and physical-device checks are carried into Stage 5 launch review.

**Status:** complete for the current scope. A dedicated Field Notebook route is a backburner idea, not a Stage 2 blocker.

### Stage 3 — Add curated breadth and a low-pressure reason to return

**Outcome:** Prehistoric Life offers enough verified variety to browse, and expeditions make the catalogue discoverable without replacing free exploration.

- [ ] Audit taxonomy, familiar names, accepted names, era, evidence links, artwork mapping and PBDB occurrence coverage for every candidate. Exclude candidates whose identity or rights cannot be established.
- [x] Include at least 10 species per era with individual silhouettes and [PBDB location evidence](collection-evidence.md).
- [x] Build the first short expedition: a four-stop Cambrian seas trip with PBDB-backed occurrences, museum/university interpretation, uncertainty notes and a clear next action.
- [x] Add the Mesozoic expedition: six familiar dinosaurs with PBDB-verified fossil records across Jurassic and Cretaceous landscapes, with museum/park references.
- [x] Add the Cenozoic expedition: six familiar Ice Age mammals with PBDB-verified fossil records across four continents, museum interpretation and explicit coordinate caveats.
- [x] Connect all three trips’ stops to matching species details and fossil map contexts; save progress locally with pause, resume, completion and an unavailable-storage fallback.
- [ ] Review the mobile and desktop field-trip experience end to end for all three expeditions, including progress recovery and route exit.
- [ ] Keep direct search, browse and map exploration available; expeditions remain optional and should not gate the catalogue.
- [ ] Review content for readable common display names alongside accepted scientific names, accurate age language, source citations and honest uncertainty.

**Gate:** content review signs off taxonomy and sources for every entry; all three expeditions can be completed on mobile and desktop, saved/resumed, and exited into another useful route. Automated route coverage is in place; full cross-device review remains open.

### Stage 4 — Establish a professional, coherent interface direction

**Outcome:** the existing atlas identity feels deliberate and works across the app, while new patterns are informed by real product references.

- [ ] Use the reference research as pattern input, not templates: curated entry points, map/list synchronization, concise evidence context and clear transitions between browsing modes.
- [ ] Prototype the Explore workspace, species detail, field notebook and expedition stop as a coherent set before extending component styling.
- [ ] Preserve muted greens and field-atlas character while improving type hierarchy, spacing, contrast, map/card balance, empty/loading states and responsive behavior.
- [ ] Use a consistent icon family, specimen artwork rules and source/evidence presentation; remove decorative elements that reduce map or record clarity.
- [ ] Compare the prototype against the existing product at 3 screen classes and the core journeys; carry forward only changes that improve task completion and comprehension.

**Gate:** reviewed desktop/tablet/mobile screens share one visual system, key information is scannable, and no visual pattern blocks the map, evidence or saved-state workflows.

### Stage 5 — Harden for a public beta

**Outcome:** the site communicates its limits, meets its operational budgets and has a safe response when external data or the deployment fails.

- [ ] Verify the production domain, HTTPS, canonical URLs, titles/descriptions, social share previews, sitemap/robots policy and route-level metadata. Add only the indexing rules that match the product’s public intent.
- [ ] Publish clear privacy/storage, attribution/source, coordinate-limit and contact/feedback information. Review licensing for data and artwork; add a source-code license only if the project is intentionally distributed as open source.
- [ ] Close the measured mobile performance gap against existing budgets on representative devices; reduce globe/map startup cost if needed and record before/after measurements.
- [ ] Review accessibility and responsive behavior with automated checks plus manual keyboard, screen-reader and touch passes; resolve launch-blocking defects.
- [ ] Verify bounded PBDB requests, caching, response sizes, timeouts, stale/error behavior and source links in production; avoid exposing request-specific visitor choices in analytics or logs.
- [ ] Confirm aggregate analytics intake and API failure visibility, set an owner and review cadence, and decide whether available alerting is sufficient for the beta.
- [ ] Write and exercise a deployment smoke checklist and rollback procedure; confirm hosting limits and provide a feedback route.

**Gate:** production checks are observed rather than inferred from CI; privacy/data disclosures match behavior; a failed release or upstream outage has a documented recovery path.

### Stage 6 — Learn from a small public beta

**Outcome:** improvements follow visitor evidence rather than adding speculative features.

- [ ] Invite a small group of visitors and run 5–8 short usability sessions covering country discovery, recognizable-animal browsing, save/reopen and expedition completion.
- [ ] Ask visitors to explain what a map point, fossil age and saved item mean; fix scientific interpretation and navigation misunderstandings first.
- [ ] Review only privacy-conscious aggregate signals: route-level use, expedition starts/completions, save actions and error rates. Do not collect search terms or exact country/specimen selections as analytics properties.
- [ ] Compare observed task completion and visitor feedback with the product hypotheses. Do not claim retention lift from a small beta; decide whether return visits are meaningful only after an appropriate observation window.
- [ ] Turn findings into a prioritized post-beta backlog with evidence, user impact, acceptance checks and a release owner.

**Gate:** the next release priorities cite observed problems or validated opportunities; no retention or scientific-coverage claim exceeds the evidence.

## Measure what the product promises

- **Discovery:** visitors can reach a relevant country, era or species and understand what the map is showing.
- **Completion:** each core journey reaches a useful next action; monitor error and abandonment points without recording sensitive query state.
- **Return utility:** visitors can find and reopen their saved context, and can resume an expedition in the same browser.
- **Trust:** source/provenance, modern-coordinate limits, uncertainty and browser-local storage behavior are visible at the decision point.
- **Quality:** performance budgets, accessibility checks, successful production smoke, and PBDB failure recovery remain release gates.

The target is reliable task completion and useful exploration. Repeat visits are an outcome to measure later, not a feature checkbox.

## Working rules

- Ship one testable slice at a time, on a feature branch, with the roadmap and active PR updated together.
- Prefer user-observable evidence over implementation claims. CI is necessary but does not substitute for production smoke, physical-device checks or human review.
- Preserve accepted taxonomy, source attribution, uncertainty, reduced-motion behavior and keyboard access as product requirements.
- Keep browser-local storage clearly labeled. Do not promise cross-device persistence without an account/sync design.
- Keep the existing present-day map honest: fossil findings are not reconstructed ancient geography or a complete species range.

## Backburner

- [ ] Build a dedicated `/notebook` route where visitors can browse saved finds in a more playful, tactile notebook experience, with clear page navigation, saved-item context and direct reopen actions. Preserve browser-local storage, keyboard/touch access and reduced-motion behavior; optional page sounds stay off by default. Revisit after the active discovery and beta-readiness stages.
