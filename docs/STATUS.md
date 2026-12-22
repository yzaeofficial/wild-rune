# WILDRUNE v1 Status

**Updated:** 2026-12-23  
**Active work branch:** `feature/v1-completion`  
**Base:** `feature/character-reference-rebuild` at `3b0331338e1f767bacbfb3ca410b980668b79e35`

## Repository verification
- Repository access confirmed: https://github.com/yzaeofficial/wild-rune
- `main` is an older baseline (`193731404314e7d354e6fda7fd85bee43c6de2da`), not the current implementation.
- Current implementation is `feature/character-reference-rebuild` (`3b0331338e1f767bacbfb3ca410b980668b79e35`), 198 commits ahead of `feature/gate-4-art-quality` and not behind it.
- Checked all 10 branches: feature/character-creator-foundation, feature/character-lab, feature/character-morph-customization, feature/character-reference-rebuild, feature/gate-3-babylon-vertical-slice, feature/gate-4-art-quality, main, planning/gate-0-docs, planning/gate-2-architecture, vercel-preview.
- Open PRs checked: #2 (Gate 3, draft) and #3 (Gate 4, draft). Neither includes the newer character-reference branch work. No PR or main branch was changed.
- Created `feature/v1-completion` from the current implementation branch.

## Baseline tests
- Build workflow #311, commit `3b0331338e1f767bacbfb3ca410b980668b79e35`: https://github.com/yzaeofficial/wild-rune/actions/runs/51092395162
- Passed native configure/build/CTest, glyph contract, runtime progression contract, Emscripten configure/build, strict TypeScript check, browser bundle, and WebAssembly smoke test.
- Failed only at the intentional authored-character gate: `wildrune_male.glb` is absent (female GLB also absent). Preview publish was skipped. Do not bypass this gate.
- Character toolchain run #20, source commit `1c79d1990ea46569f599133ea0c21a146e007973`: https://github.com/yzaeofficial/wild-rune/actions/runs/51091348991. All steps passed, including Blender 4.2.3, MPFB2, base prototypes, asset-pack downloads and dressed inspection scene generation. This proves the headless pipeline runs, not that final models are accepted.
- Run #20 artifacts: dressed inspections 34,493,251 bytes; base prototypes 25,225,631 bytes. These are diagnostics, not final runtime assets.

## Implemented foundations (acceptance still separate)
C++20/WASM core; Babylon.js 3D Veiled Grove prototype; joystick/camera/sprint/jump presentation/interactions; gathering/glyph puzzle/runestone restoration/spirit logic; pause/resume; local save validation and movement autosave; graphics/audio settings; inventory panel; character selection and appearance logic; Blender/MPFB2 diagnostic pipeline; native, WASM, glyph, runtime and character-pipeline contracts.

## Open gates
1. Final male and female GLBs are absent; character CI gate correctly blocks artifact publishing.
2. Character inspection artifacts have not been approved by the owner.
3. Complete customization option set and approved model integration are unfinished.
4. Forgotten Hollow and Ancient Reach are not playable.
5. Full progression, region transitions, final sequence, completion/credits, and robust full save schema are unfinished.
6. Main menu, complete settings/character creation/loading/objectives flow are unfinished.
7. Deterministic Playwright end-to-end playthrough and performance/build-size budgets are absent.
8. Android physical-device evidence is absent; frame time, 30-minute stability, memory trend, download size and load time are unverified.
9. Vercel plan/deployment allowance has not been verified. No preview until M1/M2/M3 gates pass.

## Current task and next actions
**Current task:** final character production, with Veiled Grove completion in parallel.
1. Inspect latest character artifacts and improve Blender/MPFB2 authoring.
2. Produce reference-matched male/female models, materials, rigs and required non-combat animations.
3. Export optimized GLBs and validate skeleton, skinning, animation, named customization slots, budgets and licenses.
4. Generate front/side/three-quarter contact sheets with idle/walk frames. Obtain owner approval for each; do not mark approved without reply.
5. Keep current traveler in use until approval; continue region work independently.
6. Complete Veiled Grove; then Forgotten Hollow and Ancient Reach, boundary saves and deterministic playthrough.
7. Complete full save schema/migrations/checksum/backup, UI flow, credits and phone testing.
8. Deploy only at M1–M3 after checks pass. Reuse previews where possible; never deploy for small commits.

## Constraints
No merge to main, production deploy, paid service/API, new license decision, Git LFS, untested destructive save migration, combat, multiplayer, accounts, monetization, or other out-of-scope feature. Put deferred ideas in LATER.md. Physical-device claims require owner screenshots/logs.
