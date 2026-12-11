# Stage 1 production baseline

Checked 2026-12-11 against `https://dinospotter.vercel.app` on a desktop browser. Vercel records production deployment `1a821c9` as READY. This is an initial walkthrough, not the full Stage 1 smoke or physical-device review.

## Observed journeys

- Home loaded with Explore, Prehistoric Life, Field guide and Saved Finds navigation.
- Explore loaded the globe and country selector. Selecting United States / Mesozoic loaded 500 sampled groups and multiple map callouts, including T. rex, Diplodocus and Stegosaurus.
- Opening T. rex showed the specimen dialog, accepted name, age, country, formation and a PBDB source link. Saving it displayed a matching entry under Saved Finds with its country, era and reopening URL.
- Prehistoric Life loaded 13 animals. Selecting T. rex updated the URL and displayed 70 mapped finds with a locality list. Selecting a locality revealed a PBDB collection link and age/context.

## Still to check

- Search, filter, share, back navigation, saved-item reopening/removal and source destinations across the main journeys.
- No-results, missing map data, API failure, retry and unavailable-storage paths; production failures must be simulated safely rather than disrupting the live service.
- Tablet and mobile layouts, keyboard and screen-reader interaction, reduced motion and a representative physical-device performance baseline.
- Production analytics intake, operational ownership, public-facing privacy/contact information, indexing intent and content/artwork rights.

The current navigation still includes Field guide as a top-level link. The roadmap's proposed navigation and expedition/field-notebook flows remain design proposals, not implemented or user-confirmed behavior.

## Mobile and recovery follow-up

- At a 390 × 844 emulated viewport on production, the US map, horizontal callout rail and T. rex specimen dialog rendered; the dialog was scrollable and could be closed.
- An unmatched Explore search showed an explanation and Clear filters; clearing restored the results and URL. The Prehistoric Life empty search likewise restored its 13 entries on clearing.
- The Explore summary incorrectly reported 12 items on the map when a search had zero matches. PR #25 removes the unreliable map count; the filtered result and sampling counts remain.
- Local browser fixtures exercised loading, cached/stale data, rate limiting, upstream failure and retry, and Prehistoric Life failure → retry → no mapped finds. These simulated responses do not establish how production behaves during a real outage.
- The mobile review used desktop browser emulation. Physical-device performance, screen-reader use, storage failure and a complete tablet walkthrough remain open.

## Tablet and storage follow-up

- On the local full-stack server at an emulated 820 × 1024 viewport, the US Mesozoic map and T. rex specimen dialog rendered. The dialog exposed its name and controls in the browser accessibility tree and Escape dismissed it. This is not a live screen-reader review.
- The existing tablet dialog scenario passed. Two simulated storage scenarios passed: unavailable reads show an explanation and disable saving; refused writes report failure without changing saved state.
- Firefox was pointed at local ports while no server was listening. `vercel dev --listen 3000` was started and the home page and fossil occurrence API returned HTTP 200. Browser-specific rendering still needs confirmation in Firefox.
- PR #25's earlier Vercel preview deployment failed after reporting TypeScript diagnostics during API bundling; the next deployment for commit `2a06e65` completed successfully. The cause of the intermittent failure is not established.
- Existing browser checks passed for keyboard focus return from the specimen dialog, empty states, tablet layout and axe checks in the covered views. A live screen-reader session remains outstanding; automated checks and accessibility-tree inspection are not a substitute.
