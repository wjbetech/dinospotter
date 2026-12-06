# DinoSpotter utilities

This private workspace package contains the shared TypeScript types and helpers used by the website and Vercel API functions. It handles PBDB response normalization, taxon naming and grouping, record ranking, map callout placement, and country and city data.

The package exports built files from `dist/`; build it from the repository root before building the website:

```sh
vp run utils#build
```

Run the shared test suite from the repository root with `vp test`.
