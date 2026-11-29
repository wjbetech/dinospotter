# Product language

Use these terms consistently in navigation, the map, record list and specimen
view. Prefer plain language; introduce scientific terms only when they help
identify the evidence.

| Term             | Meaning and use                                                                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Country          | Present-day country selected for exploring fossil records.                                                                                                   |
| Era              | One of Paleozoic, Mesozoic or Cenozoic.                                                                                                                      |
| Fossil record    | Evidence for an occurrence in the Paleobiology Database. Use “record” for an individual result.                                                              |
| Fossil group     | The taxon shown as a result. It may be a species, genus or broader group; do not call every result a dinosaur.                                               |
| Featured records | The limited selection shown in the workspace, currently ranked by recorded-site count. It is not a complete inventory or a ranking of scientific importance. |
| Recorded site    | A location associated with an occurrence record. Avoid “findsite” and “findspot” in user-facing text.                                                        |
| Formation        | A named geological rock unit, when the record supplies one. Say “Not recorded” when absent.                                                                  |
| Source           | The Paleobiology Database record that supports the displayed evidence. Link directly to it from the specimen view.                                           |

## Copy rules

- Explain that map locations use present-day coordinates next to the map.
- Describe the list as featured records, explain its recorded-site ranking and make its limited scope clear near the count.
- Say categories are estimated from names; allow groups to remain unclassified.
- Label record age, formation and recorded-site count as evidence fields. Do not
  imply a freshness date: the current feed does not provide one.
- Error messages should state what failed and offer an available action, such as
  retrying or changing the era. Empty search results should offer a new search or
  reset. Loading labels should identify fossil records.

## Approved state copy

- Loading: “Loading fossil records…”
- No records: “No fossil records found for {country} in the {era}. Choose another era to explore more records.”
- Search empty: “No featured fossil groups match. Try another search or reset your filters.”
- Live data unavailable: “The Paleobiology Database is unavailable. Try again to load fossil records.”
- Sample fallback: “The Paleobiology Database is unavailable. Showing sample records instead.”
- Record detail failure: “Additional details could not be loaded. Try again or view the source.”
- Map location note: “Fossil sites are shown at their present-day coordinates.”
