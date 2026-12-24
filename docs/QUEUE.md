# WILDRUNE v1 work queue

Source of truth: `docs/V1-SPEC.md`. Queue order is mandatory. Update an item only when its spec tests pass on the cited SHA and CI run.

| Queue | Scope | Spec IDs | Status | Completing commit SHA | CI run |
|---|---|---|---|---|---|
| Q1 | CC0 character base, archive/source license verification, scene isolation | A1, A4 | NOT STARTED | — | — |
| Q2 | Customization options, persistence and all selectable variants | A2, A3, A5 | NOT STARTED | — | — |
| Q3 | Character animation clips, skeleton safety, foot-slide and deformation budgets | A6 | NOT STARTED | — | — |
| Q4 | Two creature types, behavior, rewards, lifecycle and reload encounter | B1–B3 | NOT STARTED | — | — |
| Q5 | Three zone content, hidden locations, guides, puzzle types, boundary saves and heap trend | E1–E3 | NOT STARTED | — | — |
| Q6 | XP/reward table, currency sources, three cosmetic unlocks, insufficient-funds behavior | C1–C3 | NOT STARTED | — | — |
| Q7 | Inventory/browser rollback, all six recipes, station gating, restoration animation/particles | D1–D3 | NOT STARTED | — | — |
| Q8 | Lighting presets, low-memory rain, WebAudio gesture lifecycle, region tracks and persistent audio settings | F1–F2 | NOT STARTED | — | — |
| Q9 | Screen reachability, accessibility/axe, 720×1576 screenshots, safe areas and self-hosted fonts | G1–G4 | NOT STARTED | — | — |
| Q10 | Canonical saves, autosave lifecycle, corruption/future/missing-field recovery, interrupted writes, ending and credits | H1–H5 | NOT STARTED | — | — |
| Q11 | Full headless playthrough, break-it suite, performance budgets and clean-cache verification | I1–I5 | NOT STARTED | — | — |
| Q12 | Release hygiene, PR gate, merge tag/PR, Vercel production deployment and production verification | J1–J4 | NOT STARTED | — | — |

## Execution rules

- Work one queue item at a time, in order. Write the proving test before implementing the feature.
- A queue item is not PASS until `scripts/verify-v1.mjs` passes every mapped spec item on the same commit SHA and the corresponding CI run is green.
- The full headless playthrough is the cross-cutting proof for New Game through credits and is required again at the completion gate.
- If two attempts at an approach fail, use the relevant cut ladder step and record it in `docs/STATUS.md`; never cut H, H5, G2, I1, J3 or J1–J4.
- Q12 cannot start its merge/deploy actions until the same-SHA completion gate in `docs/V1-SPEC.md` is satisfied.
- Do not delete or overwrite player saves. No paid services, plan changes, new accounts, real-money paths, domains or Git LFS.
