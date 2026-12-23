# WILDRUNE V1 Progress Ledger

Updated: 2026-12-23
Branch: `feature/v1-completion`
Current HEAD before this update: `0b98b696337c122103b8cfdd5b956a3a4ff3b46a`
Current milestone: **M1**
Next item: **Fix character eye geometry using the Run #36 measured bounds.** The headless WorldCore + Babylon integration test now completes all three regions, puzzles, restorations, scene disposal and boundary save/import round-trips. The Run #36 report shows source iris shells are almost full-size eye shells and sit behind the sclera; add explicit iris/pupil/catchlight overlays parented to the head bone, then fix female camisole gaps and re-render evidence. Do not request owner approval on current sheets.

Status meanings: **Done**, **Partial**, **Missing**, or **Unverified**. Unverified includes owner-only approvals and physical-device evidence.

## Evidence checkpoint

- CI #412 tested `0b98b696337c122103b8cfdd5b956a3a4ff3b46a`: native build, CTest, all contracts, region lifecycle/budgets, WorldRuntime and save tests, **WorldCore + Babylon three-region integration playthrough**, strict TypeScript, browser bundle and WASM smoke passed. It stopped only at the intentional authored-character gate because final male/female GLBs are absent. [Run #412](https://github.com/yzaeofficial/wild-rune/actions/runs/51224881144). Earlier test-only failures and syntax corrections are retained in branch history.
- Character pipeline evidence and face-cycle state are documented in `docs/STATUS.md`. Previous completed visual artifact is run #31, not final approval. Current second face-cycle render status must be checked from the character workflow before claiming new evidence.
- `docs/ACCEPTANCE.md` remains the detailed acceptance ledger. This file is the session-by-session operational source of truth.

## Checklist and evidence

| Area | Checklist item | Status | Evidence / paths / output |
|---|---|---|---|
| Engineering | Feature branch and repository state checked | Done | Branch `feature/v1-completion`, HEAD above; open PRs #2/#3 are older and untouched; branch API checked 2026-12-23. |
| Engineering | Native C++ build | Done | CI #373: Configure native build and Build native core succeeded. `CMakeLists.txt`, `engine/`. |
| Engineering | Native tests, both CTest suites | Done | CI #373: Run native tests succeeded. `engine/`, `tests/`. |
| Engineering | Glyph puzzle contract | Done | CI #373: `node tests/glyph_puzzle_contract.mjs` succeeded. |
| Engineering | Runtime progression contract | Done | CI #373: `node tests/runtime_progression_contract.mjs` succeeded. |
| Engineering | Three-region manifest contract | Done | CI #373: `node tests/region_manifest_contract.mjs` succeeded. |
| Engineering | Emscripten/WASM build | Done | CI #373: Configure WebAssembly and Build WebAssembly module succeeded. |
| Engineering | Expanded three-region WASM smoke | Done | CI #373: `node tests/wasm_smoke.mjs build/wasm/wildrune.js` succeeded; see `tests/wasm_smoke.mjs`. |
| Engineering | Strict TypeScript and browser bundle | Done | CI #373: strict `tsc` commands and esbuild bundle succeeded; see `.github/workflows/wasm-ci.yml`. |
| Engineering | Toolchain versions pinned | Done | `package.json`, lockfile, `.github/workflows/wasm-ci.yml`, `.github/workflows/character-toolchain.yml`; pinned Node 26.13.0, Emscripten 7.0.5, Blender 4.2.3 and MPFB2 commit. |
| Engineering | Region geometry budgets measured/enforced | Partial | CI #400 NullEngine measurement: Veiled Grove 18,386 triangles / 99 mesh upper-bound; Forgotten Hollow 12,366 / 57; Ancient Reach 13,178 / 59. `tests/region_scene_manager.mjs` enforces declared triangle and mesh-count ceilings. Actual GPU draw calls, texture memory and runtime timings remain unmeasured. |
| Engineering | Main menu New Game/Continue/Settings/Credits | Done | CI #373 menu contract passed; `tests/main_menu_contract.mjs`, `web/index.html`, `web/src/main3d.ts`. |
| Engineering | Credits attribution disclosure | Done | CI #373 menu contract passed; `docs/ATTRIBUTIONS.md`, `web/index.html`. |
| Engineering | Character creation entry and current customization controls | Partial | Contract passes; final GLBs and complete live-preview options absent. `web/src/main3d.ts`, `tests/main_menu_contract.mjs`. |
| Engineering | Text size/high contrast/color-independent cues | Done | CI #373 accessibility contract passed; `tests/accessibility_contract.mjs`, `web/`. |
| Engineering | Staged loading milestones | Done | CI #373 loading contract passed; `tests/loading_contract.mjs`, `web/index.html`. |
| Engineering | Fixed-seed browser UI playthrough New Game to credits with reload | Missing | WASM smoke is core-only; browser Playwright flow absent. |
| Characters | Run #28 root-cause diagnosis | Done | `docs/STATUS.md` Run #28 diagnosis: absent eye/brow/lash geometry, flattened skin material, untuned face morphology, stale hair object. |
| Characters | Blender/MPFB2 diagnostic pipeline | Done | Character workflow #31 and artifact linked in `docs/STATUS.md`; `scripts/characters/generate_dressed_inspections.py`. |
| Characters | Male final authored GLB with required animations | Missing | `wildrune_male.glb` absent; CI #373 intentional authored-asset gate failed. |
| Characters | Female final authored GLB with required animations | Missing | `wildrune_female.glb` absent; CI #373 intentional authored-asset gate failed. |
| Characters | Dev-only mannequin fallback isolated from release | Done | `web/src/devCharacter.ts`, `web/src/main3d.ts`; loopback-only explicit query flag; release gate unchanged. |
| Characters | Model/skin/hair/hairstyle runtime selection | Partial | Selection logic exists in `web/src/main3d.ts`; final model integration and complete options missing. |
| Characters | Four diagnostic hairstyles and eye shell authoring | Unverified | Generator changes in `scripts/characters/generate_dressed_inspections.py`; latest second face-cycle render/contact sheets need run/artifact inspection. |
| Characters | Male contact sheet owner approval | Approval | Awaiting final contact sheet; owner approval required. |
| Characters | Female contact sheet owner approval | Approval | Awaiting final contact sheet; owner approval required. |
| Characters | Approved GLB integration, deformation, blending, foot sliding, persistence | Missing | Depends on final authored assets and approval; runtime integration not complete. |
| Regions | C++ WorldCore three-region progression | Done | CI #373 native CTest and WASM smoke pass; `engine/include/wildrune/world.hpp`, `engine/src/world.cpp`, `tests/world_tests.cpp`. |
| Regions | Veiled Grove current scene foundation | Partial | Existing scene/gameplay in `web/src/main3d.ts`; not full region acceptance. |
| Regions | Veiled Grove objectives/discoveries/restoration/exit/boundary save | Missing | Browser-region completion and headless browser playthrough absent. |
| Regions | Forgotten Hollow full browser region | Missing | Region definition exists; runtime scene and gameplay integration incomplete. |
| Regions | Ancient Reach full browser region | Missing | Region definition exists; runtime scene and gameplay integration incomplete. |
| Regions | Region scene builder and disposal contract | Done | CI #378 `node tests/region_scene_contract.mjs` succeeded; `web/src/regionScene.ts`, `tests/region_scene_contract.mjs`. |\n| Regions | Single-active-region lifecycle and geometry budget test | Done | CI #387 passed `tests/region_scene_manager.mjs`: activation, previous-region disposal, idempotent activation, final disposal and declared triangle/draw-call ceilings. `web/src/regionSceneManager.ts`, `tests/region_scene_manager.mjs`. |\n| Regions | WorldCore v2 browser adapter | Partial | CI #393 passed `tests/world_runtime_contract.mjs`; `web/src/worldRuntime.ts` wraps region state, target queries, interactions, puzzles, transitions and 45-word save import/export. `main3d.ts` now uses it for Grove movement/progression, but region scene transitions and puzzle-type UI remain incomplete. |
| Regions | Runtime region switching, unload-before-load, cards and boundary saves | Partial | Live `main3d.ts` transitions through `RegionSceneManager`; Grove assets and prior managed scenes are disposed. CI #412 integration test completed all three WorldCore regions with Babylon NullEngine, scene changes and boundary save/import round-trips. Actual browser UI playthrough and owner-device validation remain unverified. |
| Regions | Per-region budgets enforced in CI | Missing | No measured geometry/render budgets. |
| Regions | Three runestones trigger ending, completion and credits | Partial | CI #412 headless integration completed all three runestones and WorldCore completion state. Runtime shows completion screen with credits action; final narrative/credits polish and browser playthrough remain. |
| Regions | Continue restores completed save | Unverified | Menu gating exists; full browser multi-region restore not demonstrated. |
| Saves | Existing local validation/autosave foundations | Partial | `web/src/main3d.ts`, `engine/src/core.cpp`; not full schema. |
| Saves | Versioned browser world-save envelope, checksum and last-known-good backup | Partial | CI #393 passed `tests/world_save_contract.mjs`; live `main3d.ts` now calls `saveWorld` and `loadWorld` using WorldRuntime export/import. `web/src/worldSave.ts` handles schema v2, FNV-1a checksum, backup-before-primary replacement and corruption fallback. Full appearance/region objective integration still incomplete. |
| Saves | Persist appearance, regions, objectives, discoveries, current region/position | Missing | WASM core state is not yet fully integrated with browser localStorage. |
| Saves | Corruption cases and backup recovery | Missing | Truncated/checksum/future-version/missing-field recovery tests absent. |
| Saves | Mid-write failure keeps last complete save | Missing | Failure injection absent. |
| Saves | C++/WASM boundary and completed-state round trips | Done | CI #373 WASM smoke passed; `tests/wasm_smoke.mjs`. |
| Saves | Browser localStorage full-schema integration | Missing | Not implemented/tested end-to-end. |
| UI/audio | HUD/pause/inventory/puzzle/graphics/audio controls | Partial | Existing code in `web/index.html`, `web/styles.css`, `web/src/main3d.ts`; complete user flow not verified. |
| UI/audio | Main menu actions and save-gated Continue | Done | CI #373 `tests/main_menu_contract.mjs`. |
| UI/audio | Character live preview, all options, confirm/persist | Partial | Basic controls exist; final GLBs and full preview flow absent. |
| UI/audio | Real staged loading screen | Done | CI #373 `tests/loading_contract.mjs`. |
| UI/audio | Camera-relative objective compass | Unverified | Source and contract assertions exist; no visual/on-device evidence. |
| UI/audio | Region transition card/completion screen/credits sequence | Partial | Dedicated region-entry card, completion screen, credits handoff and return-to-title controls now exist in `web/index.html` and `web/src/main3d.ts`. Visual review and full playthrough remain unverified. |
| UI/audio | Complete graphics/audio/controls/text settings | Partial | Graphics/audio and accessibility foundations exist; controls and complete settings flow not verified. |
| UI/audio | Gesture-unlocked procedural ambience and tones | Partial | Existing WebAudio in `web/src/main3d.ts`; full audio set absent. |
| UI/audio | Footsteps/environment/interaction audio and vibration | Missing | Footsteps and full ambience absent; vibration waits for phone verification. |
| UI/audio | Typography, iconography, 44-48px targets, contrast, colorblind and thumb-reach pass | Unverified | Accessibility contract passes; visual and device review absent. |
| Android | Instancing/chunking/culling/LOD/shadow budget | Missing | No measured optimization pass. |
| Android | Reference-phone p95 frame time <=33ms | Unverified | No owner-device measurements. |
| Android | 30-minute no-crash session | Unverified | No owner-device test. |
| Android | No memory growth across repeated transitions | Unverified | No device telemetry/test. |
| Android | Download size/time-to-playable measurement | Missing | No recorded measurement. |
| Android | Owner phone acceptance checklist | Missing | `docs/PHONE-TEST.md` exists but owner execution/evidence absent. |
| Android | Tested browser/device matrix | Missing | Owner test results not supplied; all devices beyond CI remain unverified. |
| Release | M1 preview | Approval | Must wait for approved characters, M1 checks and hosting allowance review. |
| Release | M2 preview and phone test request | Approval | Must wait for all-region browser playthrough and boundary save evidence. |
| Release | M3 final preview | Approval | Must wait for Android measurements and all acceptance evidence. |
| Release | Merge/main/production deployment | Approval | Production deployment requires explicit owner approval; no production deployment authorized. |

## Exact build and test commands

Run from repository root in the pinned CI environment (Node 26.13.0, Emscripten 7.0.5, CMake available):

```bash
cmake -S . -B build/native -DCMAKE_BUILD_TYPE=Release
cmake --build build/native --parallel 2
ctest --test-dir build/native --output-on-failure
node tests/glyph_puzzle_contract.mjs
node tests/runtime_progression_contract.mjs
node tests/region_manifest_contract.mjs
node tests/main_menu_contract.mjs
node tests/accessibility_contract.mjs
node tests/loading_contract.mjs
node tests/region_scene_contract.mjs
emcmake cmake -S . -B build/wasm -DCMAKE_BUILD_TYPE=Release
cmake --build build/wasm --parallel 2
npm ci --ignore-scripts --no-audit --no-fund
mkdir -p build/site build/legacy
npx tsc --strict --target ES2022 --module ES2022 --moduleResolution bundler --rootDir web/src --outDir build/legacy web/src/main.ts web/src/wildrune.d.ts
npx tsc --strict --noEmit --target ES2022 --module ES2022 --moduleResolution bundler web/src/main3d.ts web/src/wildrune.d.ts
./node_modules/.bin/esbuild web/src/main3d.ts --bundle --minify --format=esm --platform=browser --target=es2022 --external:./wildrune.js --outfile=build/site/main.js
cp web/index.html web/styles.css build/site/
cp -a web/assets build/site/assets
cp build/wasm/wildrune.js build/wasm/wildrune.wasm build/site/
node tests/wasm_smoke.mjs build/wasm/wildrune.js
node tests/character_assets.mjs build/site/assets/characters web/assets/characters/manifest.json
```

The final character command is expected to fail until both approved authored GLBs exist. Do not bypass or weaken this release gate. CI source of truth: `.github/workflows/wasm-ci.yml`.

Character pipeline: `.github/workflows/character-toolchain.yml`; inspect its workflow_dispatch inputs and run only when required to produce current contact sheets.

## Open decisions waiting for owner

1. Approve the final male character contact sheet.
2. Approve the final female character contact sheet.
3. Later, complete the M2 Android phone acceptance checklist on the owner's device.
4. Hosting/preview allowance must be checked before M1 preview. No paid plan or service may be added without approval.
5. Production deployment/merge remains explicitly unauthorized.

No new dependency, paid service, save-format migration or architecture change is currently proposed.

## Last session

- Created this ledger because `docs/PROGRESS.md` did not exist at branch HEAD.
- Re-inspected `docs/ACCEPTANCE.md`, `docs/STATUS.md`, `package.json`, `.github/workflows/wasm-ci.yml`, current branch and recent Actions runs.
- Confirmed branch HEAD `97352addc9ff3b97f66a25b2a610384182422b46`.
- Confirmed run #373 tests that exact SHA. All automated steps through WASM smoke passed; the intentional character asset gate failed because both final GLBs are absent.
- Reconciled CI #378: automated steps through WASM smoke passed; the intentional authored-character gate failed because the final GLBs are absent. The manager lifecycle test was not run because its source and CI step were absent from the effective tree.\n- Restored `web/src/regionSceneManager.ts`, the lifecycle/geometry budget test and CI step using the actual current tree as the base. Run #379 caught a TS annotation in an `.mjs` test; removed it.\n- Added `web/src/worldRuntime.ts` typed adapter and contract test for v2 region state, interaction, transition, and memory-safe save import/export.\n- Added `web/src/worldSave.ts` schema-v2 local storage envelope, checksum validation, backup recovery and interrupted-write preservation; added a contract test. The adapter and storage layer are not integrated into the live game yet.\n- Added `migrateLegacyGroveSave` to convert validated Grove v1 data into the 45-word WorldCore v2 state while retaining the original record; inconsistent legacy state is rejected.\n- Migrated the live Grove runtime's movement, progression, and save/load to WorldCore v2. Autosave movement baseline now reads from the new world state. The original Grove save key is retained after migration.\n- Updated `tests/runtime_progression_contract.mjs` for the new runtime adapter and save flow. CI #393 passed native tests, all contracts, region lifecycle/budgets, adapter/save tests, strict TypeScript, browser bundling and three-region WASM smoke. It failed only at the intentional missing-character GLB gate.\n- Next: integrate `RegionSceneManager` into the live runtime, enable region transitions and unload-before-load, and add Hollow/Reach-specific puzzle controls and objectives. Character sheets are not approval-ready.
