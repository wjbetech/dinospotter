# Stage 1 production baseline

## PR 25 review, 13 December 2026

The protected preview returned Home, Explore and Prehistoric Life HTML. US Mesozoic and T. rex occurrence endpoints returned 200. An invalid era returned 400. These are HTTP checks, not post-merge production sign-off.

On local Chromium with touch emulation at 820 × 1180, Get started opened Explore. Selecting the US, recovering from an empty search and opening T. rex worked. Escape returned focus to the record. Saving, reopening from Saved Finds and removing the find succeeded. Field Guide opened and the Prehistoric Life search led to a selectable T. rex locality. No horizontal overflow or page exceptions were observed at the final step.

The walkthrough exposed a missing collection link during map initialization. The selected locality now provides its own link and updates the existing live region. The map-failure test covers switching to a locality without a source. PBDB taxon 54833 and collection 11917 text endpoints returned 200 on the development network.

Additional browser checks cover loss of the decorative globe module and retrying the Prehistoric Life module at the original URL. The startup failure test now waits for the intercepted request failure rather than the entire load event.

Checked 2026-12-11 against `https://dinospotter.vercel.app` on a desktop browser. Vercel records production deployment `1a821c9` as READY. This is an initial walkthrough, not the full Stage 1 smoke or physical-device review.

## Observed journeys

- Home loaded with Explore, Prehistoric Life, Field guide and Saved Finds navigation.
- Explore loaded the globe and country selector. Selecting United States / Mesozoic loaded 500 sampled groups and multiple map callouts, including T. rex, Diplodocus and Stegosaurus.
- Opening T. rex showed the specimen dialog, accepted name, age, country, formation and a PBDB source link. Saving it displayed a matching entry under Saved Finds with its country, era and reopening URL.
- Prehistoric Life loaded 13 animals. Selecting T. rex updated the URL and displayed 70 mapped finds with a locality list. Selecting a locality revealed a PBDB collection link and age/context.
- In production, selecting Cenozoic and searching for mammoth yielded one animal and encoded both filters in the URL. Selecting it added the species to the URL; browser Back returned to the one-result list with era and search preserved.
- The saved T. rex entry reopened its US/Mesozoic specimen dialog and showed its saved state. Copy find link displayed “Link copied”; clipboard contents were not verified.
- The T. rex specimen and Prehistoric Life source destinations under PBDB's `/classic/` returned HTTP 403 from the review environment; PBDB's homepage, Navigator, taxon JSON endpoint and collection JSON endpoint returned HTTP 200. This may depend on access or upstream policy. Verify from another network and identify a usable human-readable record destination before replacing links or signing off source access.
- PR #25 replaces those classic links with explicitly labeled PBDB text data for the exact taxon or collection. On deployed preview commit `e194bc8`, the Explore T. rex dialog and Prehistoric Life species view both linked to taxon 54833, and the first mapped locality linked to collection 11917. Both destinations displayed their matching records in the browser. Text output is tabular rather than a formatted PBDB record page; a different network and production after merge remain unverified.
- On the same preview, a newly saved T. rex remained in Saved Finds after reload, reopened with the US/Mesozoic context, and its save toggle returned to the unsaved state after removal. This used the preview's browser-local storage and does not establish a physical-device result.
- A malformed Explore link with country `ZZ` previously displayed it as a country and requested records. Preview commit `00a91ac` returned to the country picker and removed the country and taxon from the URL, but displayed Mesozoic while the retained URL said Cenozoic. Preview `1ed6a95` displayed the picker with Cenozoic selected; a local browser test also verifies no occurrence request.
- Field Guide and Saved Finds links from another page previously lost their section anchor on Explore initialization. PR #25 preserves the anchor and scrolls to the rendered section; local browser checks cover both links, their current navigation state and visible destination. On preview `1ed6a95`, Saved Finds navigation reached its visible section with the anchor preserved.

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
- The results-panel keyboard regression now measures page position after focusing the panel, so focus-induced browser scrolling is not mistaken for scrolling caused by the End key. This keeps the internal-scroll check meaningful across environments.
- Simulated failures of the Explore globe module and country-outline request show a map-unavailable message while records remain usable. On Prehistoric Life, a failed outline request now leaves the loaded localities selectable and identifies the map failure separately from an occurrence-service failure. These checks do not cover every later WebGL or map-resource failure.

## Outstanding hands-on checks

Local Chromium scenarios dispatch a WebGL context loss event after startup. Explore should hide the inactive globe control and keep records available. Prehistoric Life should still allow locality selection. Physical GPU failures and deployed behavior remain unverified.

Phone feedback: the visitor reported that the site looked good overall, with awkward header navigation labels/layout, and requested a hamburger menu beside the title. PR #25 replaces the mobile navigation row with a collapsible menu; reviewed locally at phone widths. Device/browser details and a hands-on review of the updated version are still needed.

Run these on the current deployment and record device, browser, assistive technology, date and any failures:

1. **Screen reader:** navigate the home and Explore headings and controls; choose a country and era; hear loading and result updates; open a specimen, check its name and save state, close it with Escape and verify focus returns. Trigger an empty search and hear the recovery action. Repeat selection and locality details in Prehistoric Life.
2. **Physical phone or tablet:** load home and Explore on a real device; select a country and era; open and close a specimen; search and clear a no-results query; browse and select an animal and locality. Note the device, browser, network conditions, responsiveness and any clipping or interaction problems. Record measured performance separately from subjective impressions.
3. **Storage recovery:** retain the existing simulated read/write failure scenarios and supplement them with a screen-reader check of the disabled save control and failure announcement.

These checks are not yet complete. Viewport emulation and accessibility-tree inspection do not establish physical-device performance or spoken screen-reader behavior.

## Public-beta boundaries: current evidence and decisions still needed

| Area                | Evidence                                                                                                                   | Next decision or check                                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Domain and indexing | The Vercel production site responds at `dinospotter.vercel.app`; the document has a title and description.                 | Confirm intended public domain and indexing policy before adding canonical metadata, sitemap or robots rules.               |
| Privacy and contact | The footer describes aggregate analytics and browser-local saves.                                                          | Confirm a contact/feedback destination and publish a fuller explanation that matches actual analytics and storage behavior. |
| Sources and rights  | Geography sources, Natural Earth terms and MapLibre license are documented in Map sources; specimen sources identify PBDB. | Review PBDB data terms and each artwork asset's provenance; verify source access outside the current network.               |
| Operations          | Vercel hosts the website and proxy functions; logs and aggregate analytics are described in the observability runbook.     | Verify actual production intake, quotas and alert availability; name an incident owner and exercise rollback.               |

These are outstanding decisions, not completed release gates.
