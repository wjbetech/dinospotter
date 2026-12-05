# UI component inventory

Reviewed against the application source on 2026-12-05. This inventory records the
current owners, visible interaction states and known gaps for the Stage 1 UI.
Source paths in the tables are relative to `apps/website`.

## Component map

| Component                 | Owner                                                                       | Current states and behavior                                                                                                                                                                                                                                    | Follow-up                                                                                                                             |
| ------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Header and navigation     | `src/ui/shell/header.ts`                                                    | Responsive layout; active destination; hover and keyboard focus; share action only appears in Explore.                                                                                                                                                         | Share feedback is attached by the application bootstrap rather than owned by the header.                                              |
| Footer and links          | `src/ui/shell/footer.ts`                                                    | Responsive layout; hover and keyboard focus; context-aware Back to map link.                                                                                                                                                                                   | None identified for the current scope.                                                                                                |
| Country picker            | `src/ui/country-listbox.ts`                                                 | Prompt is disabled until a country is chosen; native selected value and focus treatment.                                                                                                                                                                       | No explicit busy state; the current country stays available during data refresh.                                                      |
| Era selector              | `src/ui/era-strip.ts`                                                       | Radio group with one selected era; hover and keyboard focus; selection updates URL and data.                                                                                                                                                                   | Era controls remain available during loading so users can change direction.                                                           |
| Search and filters        | `src/ui/search-controls.ts`, `src/ui/workspace.ts`                          | Labeled search, category, formation and interval fields; live result summary; Reset; URL state.                                                                                                                                                                | No separate disabled/loading appearance; the controls remain usable while results load.                                               |
| Fossil record row         | `src/ui/cards.ts`, `src/ui/selection.ts`                                    | Default, hover, keyboard focus and selected (`aria-current`) states; opens specimen dialog.                                                                                                                                                                    | Not applicable: rows are actions, not disabled controls.                                                                              |
| Map and fossil callouts   | `src/components/globe/index.ts`, `src/components/globe/leaders.ts`          | Globe/country projection, map interaction, up to eight positioned callouts, selected callout and leaders; mobile rail behavior. Reviewed at desktop, 768px, 390px and 360px; mobile rail stays clear of the scale and the page does not overflow horizontally. | MapLibre canvas loading/failure has no dedicated in-map recovery panel; occurrence-data recovery is represented in the records panel. |
| Map scale and attribution | MapLibre controls initialized by `src/components/globe/index.ts`            | Scale responds to current projection/zoom; MapLibre attribution remains visible.                                                                                                                                                                               | Renderer-owned controls; no independent application state.                                                                            |
| Loading skeleton          | `src/ui/skeleton.ts`                                                        | Contextual loading message, six placeholder rows, `aria-busy` and hidden decorative skeletons.                                                                                                                                                                 | No user action while the initial request is pending; country and era navigation remain available.                                     |
| Data status banner        | `src/ui/badge.ts`                                                           | Loading, cached, stale, rate-limited, degraded and error; retry; countdown and disabled retry while waiting.                                                                                                                                                   | None identified for the current data contract.                                                                                        |
| Empty and recovery panel  | `src/ui/state-panel.ts`, mounted by `src/main.ts` and `src/ui/workspace.ts` | No records, no matching records and saved-empty variants; country/era navigation or Clear filters actions.                                                                                                                                                     | The error variant is available for future use; upstream request errors currently use the status banner.                               |
| Specimen dialog           | `src/ui/modal.ts`                                                           | Open/close, focus return, detail loading/ready/error with retry, saved/unsaved, share feedback and source link. Reviewed at 390px and 768px; content remains in bounds and scrolls when needed.                                                                | Storage failure currently reports inline button text; there is no separate alert panel.                                               |
| Field guide               | `src/ui/field-guide.ts`                                                     | Guide content, era descriptions and provenance notes.                                                                                                                                                                                                          | None identified for the current scope.                                                                                                |
| Saved finds               | `src/ui/saved-finds.ts`                                                     | Saved list, saved-empty recovery panel, storage-change updates and country navigation action.                                                                                                                                                                  | Storage failure handling remains a Stage 3 item.                                                                                      |
| Home screen               | `src/main.ts`, `src/components/globe/index.ts`                              | Invitation and primary action; rotating globe when motion is allowed; reduced-motion behavior.                                                                                                                                                                 | The home section and its copy are assembled in the application entry module.                                                          |

## Styling and state conventions

- Keep each reusable component's markup and behavior in its owning module.
- Use Tailwind utilities for layout and straightforward interaction states. Use
  shared theme tokens for color, type, spacing, borders and elevation.
- Keep token-backed component CSS for visuals that need renderer coordination,
  complex composition or reusable state selectors, including the map, leaders,
  specimen dialog and state panels. Avoid duplicating token values in utilities.
- Give interactive elements native semantics where possible. Selected navigation,
  records and callouts expose their state accessibly; asynchronous messages use
  status/live-region semantics; decorative artwork is hidden from assistive tech.
- Provide a visible focus style for every keyboard-operable control. Use disabled
  only when the action truly cannot proceed; do not disable exploration controls
  merely because fossil data is loading.

## Review checklist

- [x] Header/nav, links, picker, era selector, filters, record rows, callouts,
      loading, data-status, empty/recovery, specimen, guide/collection and home are
      mapped to their current owners.
- [x] Existing selected, focus, hover, loading, error, empty, saved and retry
      states are recorded; disabled states are noted where they apply.
- [x] Extract the field guide and saved-finds section renderers from
      `src/ui/workspace.ts` into focused modules.
- [x] Complete the Stage 1 wide desktop, tablet and mobile visual walkthrough;
      see the review notes in `docs/roadmap.md` §1.3. Empty-data recovery is
      covered by the browser suite; the live source returned records in this pass.
