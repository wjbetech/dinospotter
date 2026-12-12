# Stage 1 journey contracts

Updated 2026-12-11. These contracts turn the roadmap's proposed flows into reviewable implementation targets. Existing behavior and future work are called out separately. They are not a record of user confirmation or completed screen-reader/device review.

## Explore a place

**Entry:** home, navigation, or a shared `/explore` URL. The country, era, selected taxon, search and filters may be encoded in the URL; a fresh visit starts without a country.

1. Choose a country and era. While records load, show the selected context and a loading state. When loaded, present a map and a navigable list with a count that describes the returned sample.
2. Search or filter. Update results, count and map selection together. If nothing matches, explain that the current sample has no match and offer Clear filters without clearing the country and era.
3. Select a callout or list record. Open a named specimen dialog with the accepted name, age, available evidence and a source link. Closing the dialog restores focus to the initiating control when available.
4. Save or share the find. A saved entry stores its country, era and taxon in this browser; a shared link carries the current relevant URL state.
5. Back to globe clears the selected country and returns to globe scale around the previous country. Reduced-motion preferences apply.

**Recovery:** preserve the selected scope on request errors and offer retry; identify cached or fallback data when used. If specimen details fail, retain the known record and offer Retry details. If local storage is unavailable, explain why saving cannot proceed. Unknown country codes return to the picker without a fossil request, retaining the valid selected era. If the Explore map module or initial country outlines fail, explain that the list remains available and offer a page reload; other later map failures and malformed-link cases need further verification.

## Browse prehistoric life

**Entry:** navigation or a shared `/prehistoric-life` URL. Era, search query and selected species are URL state.

1. Browse all eras or choose an era and search by familiar or accepted name. A no-match state offers a clear way to revise the search or era.
2. Select an animal to see its familiar and accepted names, era, source and mapped occurrences. Selecting a locality in the list or map shows its available context and source.
3. Browser Back should return to the prior selection while retaining the relevant search and era. A shared species URL should open the same selected animal.

**Recovery:** show loading while fetching occurrences; distinguish no mapped finds from request failure; offer retry without discarding the selected species. If map setup fails after occurrences load, retain the selectable locality list and identify the map failure. A save action and a direct country/era handoff to Explore are proposed Stage 2 work, not current functionality.

## Return to saved finds

**Entry:** Saved Finds navigation on Explore. Existing saves are local to the current browser and are not synchronized across devices.

1. Show the local-storage explanation and saved records with recognizable names and context. An empty list explains how to save a find.
2. Reopen a saved entry in its country, era and taxon context, or remove it. A failed read or write must be explained without implying success.
3. If browser storage is cleared, the saved entries are lost. Cross-route species saves, named collections, expedition progress and undo are proposed work and require their own acceptance checks.

## Guided expedition — proposed

**Entry:** a curated card in Prehistoric Life. Explain the theme, length and source before starting. Each stop has a short interpretation, evidence and an optional map/species action. Visitors can continue, exit or resume locally saved progress; if storage fails, the current visit remains usable. Completion offers a relevant next route. Content, state persistence and recovery remain to be designed and validated.

## Verification still required

- Production smoke of share links, saved-entry reopen/remove, source destinations and browser Back across journeys.
- Live screen-reader testing of announcements, focus order and recovery; physical-device performance and touch review.
- Product confirmation of the proposed navigation, cross-route saving and expedition choices before treating them as decided.
