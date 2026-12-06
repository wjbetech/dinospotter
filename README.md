# DinoSpotter

DinoSpotter is a fossil field atlas for exploring Paleobiology Database records by present-day country and broad geological era. It connects a world map to a focused fossil record, with plain-language names, taxonomic artwork, evidence details and source links.

## Explore

- Open the globe, choose a country and switch between the Paleozoic, Mesozoic and Cenozoic.
- Search and filter a PBDB sample, then select a record to inspect its age, formation, classification and occurrence count.
- Use the field guide for context or save finds in this browser without creating an account.

The map uses modern country borders and plots fossil coordinates at their present-day locations. It is a navigation aid, not a reconstruction of ancient geography. Featured records are a curated view of PBDB data, not a complete inventory or a measure of scientific importance.

## Run locally

From the repository root, install the workspace dependencies and build the shared utility package:

```sh
vp install
vp run utils#build
```

Start the Vite website with:

```sh
vp run dev
```

This starts the frontend. For a full-stack local session with the Vercel PBDB API routes, start Vercel Dev from the repository root instead:

```sh
vercel dev --listen 3000
```

Vercel uses the root `vercel.json` configuration to start the website and API routes. `vp run dev:all` is also available when you want the Vite frontend, Vercel API server and production preview in one terminal.

## Verify changes

Run these commands from the repository root:

```sh
vp check
vp test
vp exec playwright test --config apps/website/playwright.config.ts --workers=1
vp run --no-cache -r build
vp run website#check:budget
```

When changing `packages/utils`, rebuild it with `vp run utils#build` before checking a fresh checkout or building the website. The browser suite uses mocked API responses; live PBDB access is not required for it.

## Project structure

- `apps/website/` — MapLibre exploration workspace, field guide, saved finds and browser tests.
- `api/` — Vercel functions that validate and cache PBDB occurrence and taxon responses.
- `packages/utils/` — shared PBDB normalization, taxon labels and categories, fossil artwork selection and map-layout helpers.
- `docs/` — product context, roadmap, design system, performance budgets and release readiness.

## Data and licensing

Country outlines and city labels are bundled from Natural Earth v5.1.2; attribution and regeneration details are in [`apps/website/public/geo/ATTRIBUTION.md`](apps/website/public/geo/ATTRIBUTION.md). The map style has no external tile source. MapLibre GL JS is BSD-3-Clause licensed. The repository does not currently declare a license for its application source code.

The active work and remaining release checks are tracked in the [roadmap](docs/roadmap.md). See [`CONTEXT.md`](CONTEXT.md) for the product vocabulary and [`docs/implementation-readiness.md`](docs/implementation-readiness.md) for current local and deployment notes.
