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
