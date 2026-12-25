# WILDRUNE Test Plan

**Updated:** 2026-12-23  
**Branch under test:** `feature/v1-completion`  
**Rule:** A passing CI build is necessary but does not prove complete gameplay, visual acceptance, or physical Android compatibility.

## Automated checks

| Area | Current check | Acceptance evidence | Current status |
|---|---|---|---|
| Native C++20 | CMake build and CTest | Build succeeds; all registered tests pass | Passed in workflow run #284 (tested commit `87bada8`) |
| WebAssembly | Emscripten CMake build and Node smoke test | Module builds and exported gameplay behavior matches native expectations | Build passed in run #218; smoke test skipped after character gate failed |
| TypeScript | Strict compile of legacy harness and 3D runtime | No type errors | Passed in run #218 (tested commit `87bada8`) |
| Browser bundle | esbuild production bundle | Browser bundle and static assets assemble | Passed in run #218 (tested commit `87bada8`) |
| Character pipeline | `tests/character_pipeline_contract.py` checks stable body/clothing framing, per-variant diagnostics and face close-up views | Inspection renders expose full-body proportions and facial detail consistently | Latest pipeline run #19 is generating revised views; visual review pending | 
| Character assets | `tests/character_assets.mjs` validates both authored GLBs against manifest | Both files exist and contain required rig, skinning, animation and asset metadata | Blocked: final male/female GLBs absent |
| Save/load | Native core tests plus browser-level persistence tests | Valid saves restore exact state; rejected loads preserve prior state; restart remains usable when storage is unavailable | Core transactional rejection and movement-autosave source contracts are covered; browser interruption, storage-denial and device persistence tests remain pending |
| Puzzle contract | `tests/glyph_puzzle_contract.mjs` checks core sequence, button labels and clue mapping | UI clue and glyph meanings stay aligned with the gameplay core | Passed in workflow run #284 |
| Runtime progression/settings/customization/audio/inventory | `tests/runtime_progression_contract.mjs` checks route marker, reset visuals, graphics/audio preferences, autosave, appearance controls, audio synthesis, and inventory state/input behavior | Restoration, restart, settings, appearance, optional audio, and inventory remain consistent | Existing contracts passed in prior runs; latest inventory additions await workflow #309 |
| Gameplay integration | Browser automation across complete objectives and transitions | A new player can finish all three zones and the ending without softlocks | Full playthrough script now includes creature encounters, save round-trips and ten-transition heap/scene lifecycle checks; pending green CI on current SHA |
| Regression | Full workflow on each implementation commit | All required checks pass on exact candidate SHA | The latest workflow run #284 passed native tests, glyph and runtime contracts, WebAssembly build and smoke test, strict TypeScript checks, and browser bundling. It failed only at the intentional missing-character-asset gate, so no preview was published. The runtime contract now includes audio controls and synthesis checks. |

## Manual Android validation

Perform on the target Android phone and record browser/version, build SHA, date, and evidence.

- [ ] Landscape startup and orientation recovery.
- [ ] Joystick movement, camera orbit, pinch zoom, jump, sprint, contextual interaction.
- [ ] Multi-touch pointer cancellation and controls after app switching.
- [ ] HUD legibility, safe areas, touch target spacing and menu navigation.
- [ ] Cycle Low/Balanced/High graphics presets, verify resolution changes, and confirm the selected preset survives reload.
- [ ] Inspect each hairstyle in front, side and rear full-body views plus front/side face close-ups; reject any variant with incorrect silhouette, clipping or inconsistent framing.
- [ ] Switch male/female character models; cycle skin tone, hair color and both hairstyle variants; verify all appearance choices persist after reload and animate without clipping.
- [ ] All zone entrances/exits, objective completion, restoration and final ending.
- [ ] Complete the Veiled Grove restoration and confirm the next-region route marker appears; restart and confirm it is hidden again.
- [ ] Audio unlock after user gesture; toggle ambience and interaction sounds on/off; confirm the preference survives reload and unsupported audio does not block gameplay.
- [ ] In each region, approach the guide spirit and verify the contextual Talk action opens the correct region-specific three-stage dialogue with two choices per stage.
- [ ] Accept each regional restoration quest, reopen the guide, and verify the accepted dialogue path remains available after reload.
- [ ] Open the quest journal in each region; verify all objective descriptions and completion markers match gathered resources, puzzle state, discoveries and runestone restoration.
- [ ] Use Escape and Android Back to close the guide dialogue and quest journal; neither action should exit the game or leave a modal stranded.
- [ ] Start a New Game and verify previously accepted quest IDs do not carry into the new journey.
- [ ] Save, reload, corrupted-save recovery, browser refresh and interrupted session.
- [ ] Move for at least eight seconds and verify autosave restores a recent position after reload; confirm idle play does not cause repeated writes.
- [ ] Restore the runestone, restart the grove, and confirm plants, fireflies, lighting, fog and terrain colors return to the dormant state.
- [ ] Restart after local storage access is denied; the session should reset without an uncaught exception.
- [ ] Sustained frame-time/FPS, memory, thermal behavior and graphics setting comparisons.
- [ ] No blocking errors in browser console; no missing assets or failed network requests.

## Preview release gate

A preview may be published only after:
1. Native build and tests pass.
2. WebAssembly build and smoke tests pass.
3. Strict TypeScript checks and browser bundling pass.
4. Both final character assets pass validation.
5. Required gameplay integration checks pass for the current release scope.
6. The preview artifact is generated from the exact tested commit.

Physical-device checks must remain separately identified; CI cannot substitute for them. Never promote a preview to production without explicit approval.

## Current branch additions (2026-12-23)

- `tests/region_restore_integration.mjs` now saves and reloads through the browser save abstraction at both region boundaries and after the ending. Pending CI #440/#441; not yet evidence.
- `tests/main_menu_contract.mjs` now checks the completion screen's credits action and return path. Pending CI #440/#441.
- `tests/world_save_contract.mjs` now checks that unknown future schema versions in either save slot are never overwritten. Pending CI #441.
- `web/src/worldSave.ts` verifies the new primary after writing and refuses to write if either slot contains a future schema. Existing keys and the 45-word WorldCore ABI are unchanged.
- Character eye/hair visual thresholds are not yet set: there is no current accepted reference render from which to establish immutable thresholds. Do not invent thresholds or tune them after a reference render is approved. The next character method must first produce a reference candidate, then record thresholds once before automated visual acceptance.

- Reduced-motion persistence and browser checks for 44px touch targets and core text contrast were added in commits `261631d51cdb6a73fb815957470e10dedf6c3431` and `20e5e6a484ec797bc69665479e069806283d9775`. CI #446 is queued; no browser evidence is claimed.


## Economy and wardrobe acceptance (C2–C3)

- Gathering a wood/stone node or herb grants gameplay-earned crystals; regional quest completion and calming a creature also grant crystals.
- The three catalog outfits cost 15, 20 and 25 crystals. The first complete Grove playthrough must earn enough crystals to unlock all three; no real-money route exists.
- Automated tests cover insufficient-funds rejection, duplicate-purchase rejection, equip gating, persistence across reload, and backward-compatible loading of older schema-v1 saves without the optional cosmetics field.
- The browser playthrough buys all three outfits through the Wardrobe UI, checks the exact 60-crystal debit, and verifies unlock/equipped state after the next save/reload boundary.
- tests/no_real_money_contract.mjs scans runtime/UI source for payment providers, external checkout links and third-party runtime scripts. This check is mandatory and must remain green.


## Accessibility verification (G2–G3)

- The full browser playthrough injects pinned axe-core only into the test browser and runs it before every captured screen. Serious and critical violations fail CI.
- Visible button dimensions are measured at every full-playthrough capture; each must be at least 44×44 CSS pixels.
- The portrait screenshot run verifies computed font-size changes for large text, high-contrast mode, reduced motion, and 720×1576 responsive captures. Test-only axe injection is not part of the release bundle and makes no network requests.


## Lighting and weather acceptance (F1)

- The three named lighting presets are cycled from settings and applied to the active scene.
- Rain is enabled only in Ancient Reach (zone three), and only when the device is not low-memory and reduced motion is off.
- Unit tests cover all zone/low-memory/reduced-motion combinations. The full browser playthrough forces both normal and low-memory modes in zone three and verifies the 28-drop effect is created/cleared correctly.


## Three-region content acceptance (E1–E3)

- Each region's typed manifest is validated for terrain, vegetation, water, ruins, puzzle, runestone, discovery locations, guide spawn, lighting, ambience, and a dedicated music sequence.
- The browser playthrough records a save/reload round-trip at each zone boundary and checks scene disposal plus heap samples across ten transitions.
- The region scene-manager NullEngine contract enforces per-region mesh/triangle budgets and confirms prior-zone meshes are disposed before activation of the next zone.


## Audio lifecycle acceptance (F2)

- The first pointer gesture creates/resumes WebAudio; no AudioContext exists before that gesture.
- Footsteps use a generated noise buffer and interaction feedback uses oscillators. Menu and all three region tracks are synthesized locally.
- The audio preference is stored in settings v1. Muting ramps master gain to zero; unmuting restores the configured gain.
- The browser playthrough checks AudioContext state after the initial interaction and again after active gathering.


## Measured release budgets (I1)

- `tests/performance_budget_contract.mjs` scans the actual `build/site` artifact in the v1-gate job.
- It records uncompressed and gzip payload bytes, each character GLB's bytes and triangle count, embedded texture dimensions, and estimated active base-plus-hair GPU texture allocation.
- Fixed ceilings remain 50 MiB payload, 8 MiB per optimized character GLB, 60,000 triangles, 1024px largest texture dimension, and 32 MiB estimated active character texture memory. The test writes `build/evidence/performance-budget.json`.


## Break-it suite (I5)

- The full browser playthrough runs 50 inventory open/close cycles, 20 rapid crafting taps, pause/reload during a puzzle, a double-tap gather, backgrounding during gathering, a second tab against the same save, corruption of a live primary save, and WebGL context loss.
- The creature unit contract moves a chasing creature across a region boundary and confirms the old instance is disposed.
- The break-it contract ensures each scenario remains wired into the browser/unit suites. All cases must leave valid save/inventory state and no console/page errors.


## Commit-bound release build (J4)

- Vercel and CI both run scripts/build-release.sh. The script builds the C++20/WASM core, bundles the Babylon.js runtime, copies the self-hosted assets and ATTRIBUTIONS.md, and emits build/site/version.json.
- version.json contains the full 40-character VERCEL_GIT_COMMIT_SHA (Vercel) or GITHUB_SHA (CI). The v1-gate verifies the artifact SHA before the production smoke test.
- The release build defines __WILDRUNE_TEST_BUILD__=false and does not include DEV_CHARACTER_FALLBACK or browser test hooks.


## Character options and persistence (A2–A3)

- The actual CC0 character body texture is recolored in-browser: three skin tones and the three earned clothing colors are applied without recoloring the facial feature region. Hair uses three colors and two mesh hairstyles per body.
- The base character archive contains one face mesh/material arrangement and no alternate face geometry. The face-preset count is cut from three to one at the documented ladder floor; the default face and original eye texture remain.
- The browser playthrough selects appearance options, saves, reloads, continues, and compares gender, skin, hair color and hairstyle IDs.
