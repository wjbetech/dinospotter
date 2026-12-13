# Geography attribution

## Fossil data

DinoSpotter uses fossil occurrence and taxonomy data from the [Paleobiology
Database](https://paleobiodb.org/), accessed through its data service. Individual
specimen and locality links lead back to PBDB records where available. The data
change over time and results can be served from a short-lived cache.

The [2026 PBDB user guide, sections 1.6.4–1.6.6](https://doi.org/10.5070/P9.62178),
describes publicly available PBDB data and visualizations as CC0 1.0 and
recommends citing the database. For a reproducible download, record the API URL
or query parameters and the date of retrieval. DinoSpotter displays live results
and does not currently preserve the retrieval date for each individual result.

## Map data and software

- Globe country outlines: Natural Earth 110m Admin 0 Countries, v5.1.2, public
  domain. [Pinned source](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_110m_admin_0_countries.geojson)
  and [terms](https://www.naturalearthdata.com/about/terms-of-use/). The bundled
  file contains 177 features; all 177 geometries were compared with this source
  and match exactly. The app keeps a smaller set of properties for country
  selection, labels and color encoding.
- Focused-country outlines: Natural Earth 50m admin-0 countries v5.1.2,
  public domain. [Source](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_50m_admin_0_countries.geojson)
  and [license](https://www.naturalearthdata.com/about/terms-of-use/). The app
  fetches only the selected country's outline; the globe keeps the smaller 110m
  dataset. Regenerate the 176 focused outlines with
  `node scripts/gen-country-details.mjs` from the repository root. Regeneration
  from the pinned source reproduced all 176 checked-in files byte-for-byte.
- Places: Natural Earth 50m populated places v5.1.2, public domain.
  [Source](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_50m_populated_places.geojson)
  and [terms](https://www.naturalearthdata.com/about/terms-of-use/). The bundled
  file contains 494 curated places and reproduces from its pinned source with
  only a trailing-newline difference.
- The 110m places file contained only Seoul for KR; the 50m extract supplies
  Seoul, Busan, Incheon, and Daejeon. This is the smallest tested scale meeting
  the capital + three other cities requirement for the KR proof.
- Regenerate with `node scripts/gen-places.mjs` from the repository root.
  The script retains capitals plus the three largest other named places per country,
  rounds coordinates to four decimals, and rejects output above 100KB.
- ISO2 codes are normalized to the app's GB → UK convention. Names are English
  where supplied by Natural Earth; populations describe the source dataset,
  not current population estimates.
- The local `styles/light.json` uses no external tile, sprite or glyph sources;
  map geography is served from the bundled GeoJSON above. MapLibre GL JS 6.7.0
  is BSD-3-Clause licensed (see its package `LICENSE.txt`). Source and license
  details are available from the site's persistent **Map sources** link; the
  map canvas does not show a separate attribution control.
