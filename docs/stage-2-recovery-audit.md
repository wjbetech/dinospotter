# Stage 2 recovery and navigation audit

Reviewed 13 December 2026 against PR #27. Automated scenarios exercise controlled failures, not live service outages.

| Journey          | Checked behavior                                                                                                                | Evidence                                                 |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Explore records  | Loading, empty, no matches and reset, 429 countdown, stale/session data, upstream error and retry                               | `data-states.spec.ts`, `workspace.spec.ts`, `f5.spec.ts` |
| Explore map      | Initialization failure, missing country outlines and simulated WebGL context loss leave record lists usable                     | `data-states.spec.ts`                                    |
| Explore history  | Back and Forward restore era and specimen after an open dialog; a delayed prior request cannot replace the current selection    | `history-recovery.spec.ts`                               |
| Prehistoric Life | Empty search, occurrence failure and retry, no mapped finds, missing outlines and simulated WebGL loss preserve locality access | `prehistoric-life.spec.ts`                               |
| Notebook         | Empty collection, filters and reset, save/reopen/remove/undo, unavailable storage and cross-tab restoration                     | `notebook.spec.ts`, `workspace.spec.ts`                  |

Country-switch tests also check that Back and Forward restore the picker, map focus and previous search. Returning to the globe invalidates a pending country request.

Shared filters missing from the current sample remain visible and can be cleared. Malformed fossil response structures enter the retry state instead of reaching the record renderer. Both cases have browser regression checks.

The Prehistoric Life locality list now includes every returned locality in its scrollable list. Selection remains marked and its details remain available after simulated map failure and retry; the API can still cap the returned sample.

`notebook-accessibility.spec.ts` checks keyboard paging and focus at page boundaries, filter recovery, animal saving and Explore row saving when the map is unavailable on an emulated phone. Automated axe checks cover the notebook and animal detail heading. These checks do not establish what a screen reader announces.

The combined saving journey was exercised in Chromium and Firefox with controlled data: save an Explore record and an animal, filter the notebook, reopen the record and confirm its saved state. The animal detail also tracks save and remove changes from another tab. Notebook, navigation and targeted accessibility scenarios passed in Firefox, including an emulated phone viewport.

The simulated scenarios cover desktop browsers and selected narrow viewports. A saved Explore record absent from the current sample now offers a return to available records. Continue broader keyboard, physical-device and spoken screen-reader review, including announcements during history changes. Map and URL synchronization remains open until those cases are assessed.
