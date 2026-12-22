# WILDRUNE v1 Acceptance Ledger

Statuses: **Done with evidence**, **Done unverified**, **Pending my approval**, **Blocked**, **Not started**. A code foundation is not full feature acceptance.

## Repository and engineering
- [x] **Done with evidence** — Current code is on `feature/v1-completion`; all branches and open PRs checked. Open PRs #2/#3 remain on older gate branches and were not merged. Last code-verified checkpoint SHA `adfd5715a20ede0e6fbaa4be7715a7ee292d1821`; see `docs/STATUS.md`.
- [x] **Done with evidence** — Native C++ build and both CTest suites pass, including `wildrune_world_tests`; run #362: https://github.com/yzaeofficial/wild-rune/actions/runs/51151373158.
- [x] **Done with evidence** — Glyph puzzle contract passes, run #362; `tests/glyph_puzzle_contract.mjs`.
- [x] **Done with evidence** — Runtime progression contract passes, run #362; `tests/runtime_progression_contract.mjs`.
- [x] **Done with evidence** — Emscripten build and expanded Node WASM smoke pass, run #362; `tests/wasm_smoke.mjs` exercises all three region puzzles, runestone transitions, save round-trips at both boundaries and corrupt-import rejection.
- [x] **Done with evidence** — Strict TypeScript check and browser bundle pass, run #362; `.github/workflows/wasm-ci.yml`.
- [x] **Done with evidence** — Node 26.13.0, Babylon.js core/loaders 9.40.0, esbuild 0.28.2 and TypeScript 7.1.2 are pinned in `package.json`/`package-lock.json`; CI uses `npm ci`; run #325 passes through browser bundling: https://github.com/yzaeofficial/wild-rune/actions/runs/51109134916. Emscripten 7.0.5 is pinned in `.github/workflows/wasm-ci.yml`; Blender 4.2.3 and MPFB2 commit `30c159e4632ce72a6c0c6ec9650987cf432608cc` are pinned in `.github/workflows/character-toolchain.yml`.
- [ ] **Done unverified** — Three-region manifest contract checks all required data fields, unique puzzle types and declared budget ceilings; `tests/region_manifest_contract.mjs`, run #362. Actual rendered triangle/draw-call/texture/asset/build-size measurement and enforcement remain not started.
- [x] **Done with evidence** — Main menu actions, save-gated Continue, New Game reset, Settings and Credits; `tests/main_menu_contract.mjs`, build #366: https://github.com/yzaeofficial/wild-rune/actions/runs/51153505978.
- [x] **Done with evidence** — Credits panel lists the runtime/toolchain and CC0/CC-BY asset-pack sources and links to the full attribution record; same contract, build #370: https://github.com/yzaeofficial/wild-rune/actions/runs/51154760008.
- [x] **Done with evidence** — Character creation entry and persistent model/skin/hair/hairstyle controls; same contract and build #366. Final GLB customization still awaits authored assets.
- [x] **Done with evidence** — Text size, high-contrast settings and color-independent resource cues; `tests/accessibility_contract.mjs`, build #366.
- [x] **Done with evidence** — Staged loading screen with gameplay-core, scene, traveler and ready milestones; `tests/loading_contract.mjs`, build #368: https://github.com/yzaeofficial/wild-rune/actions/runs/51154074084.
- [ ] **Not started** — Fixed-seed Playwright playthrough from New Game to credits with boundary save/reload; the current WASM smoke covers core progression but not the browser UI.

## Characters

- [x] **Done with evidence** — Run #28 scene diagnosis recorded before face changes: no separate eye/brow/lash/teeth meshes; body material flattened; face morphology untuned; stale male hair object leaks into female build. See STATUS.md run #28 diagnosis and the run #28 diagnostics artifact.
- [x] **Done with evidence** — Blender 4.2.3 and pinned MPFB2 headless pipeline generates diagnostic scenes; run #31 on SHA 03a40e15d17127906ab178d3d8d9d3ccae83bfde: https://github.com/yzaeofficial/wild-rune/actions/runs/51139340797; artifact: https://github.com/yzaeofficial/wild-rune/actions/runs/51139340797/artifacts/17583282845.
- [ ] **Blocked** — Final male GLB with accepted face, hair, clothes, textures, rig and required clips (idle, walk, run, jump, fall, land, gather, interact, puzzle_use); `wildrune_male.glb` absent; run #362 fails at the intentional authored asset gate.
- [ ] **Blocked** — Final female GLB with accepted face, hair, clothes, textures, rig and required clips (idle, walk, run, jump, fall, land, gather, interact, puzzle_use); `wildrune_female.glb` absent; run #311 fails at authored asset gate.
- [x] **Done with evidence** — Local-only development mannequin fallback is gated by explicit DEV_CHARACTER_FALLBACK=1 and loopback hostname; web/src/devCharacter.ts, web/src/main3d.ts, tests/runtime_progression_contract.mjs; TypeScript/contracts passed in build #339. It cannot run on deployed hosts and does not bypass the authored GLB release gate.
- [ ] **Done unverified** — Existing model/skin/hair/hairstyle selection logic in `web/src/main3d.ts`; final model integration and complete options absent.
- [ ] **Done unverified** — Four diagnostic hairstyle variants per character and separate left/right sclera/iris material authoring are implemented in `scripts/characters/generate_dressed_inspections.py`; run #36 is rendering the second face cycle and contact sheets. Runtime GLBs and full customization are still absent.
- [ ] **Pending my approval** — Approve male contact sheet (front/side/three-quarter); diagnostic contact sheet generation is in run #36, but no final animated GLB sheet exists.
- [ ] **Pending my approval** — Approve female contact sheet (front/side/three-quarter); diagnostic contact sheet generation is in run #36, but no final animated GLB sheet exists.
- [ ] **Not started** — Integrate approved GLBs and verify deformation, animation blending, foot sliding and appearance persistence.

## Regions and progression
- [x] **Done with evidence** — C++20 WorldCore supports three region configurations, unique sequence/flow-routing/light-alignment puzzles, discoveries, restoration and transitions; native `wildrune_world_tests`, the region-manifest contract and the full three-region WASM smoke pass in build #362. This is engine-level evidence only; browser scene loading/unloading and visual region play remain unfinished.
- [ ] **Done unverified** — Veiled Grove scene, gathering, glyph puzzle, runestone and spirit logic exist in `web/src/main3d.ts`; complete region pass not done.
- [ ] **Not started** — Finish Veiled Grove objectives, discoveries, restoration feedback, exit and boundary save.
- [ ] **Not started** — Forgotten Hollow region and distinct puzzle type.
- [ ] **Not started** — Ancient Reach region and distinct puzzle type.
- [ ] **Not started** — Region transitions, unload-before-load, name cards and boundary saves.
- [ ] **Not started** — Per-region triangle, draw-call and texture budgets enforced in CI.
- [ ] **Not started** — Three runestones trigger final sequence, completion screen and credits.
- [ ] **Not started** — Continue loads completed save.

## Saves
- [ ] **Done unverified** — Existing local save validation and autosave foundations in `web/src/main3d.ts` and `engine/src/core.cpp`; not the complete required save system.
- [ ] **Not started** — Versioned full schema, migrations, checksums and last-known-good backup.
- [ ] **Not started** — Persist appearance, all region state, objectives, discoveries, current region and position.
- [ ] **Not started** — Corruption tests: truncated, bad checksum, unknown future version, missing fields; recoverable message and backup fallback.
- [ ] **Not started** — Injected mid-write failure proves last complete save loads.
- [x] **Done with evidence** — C++ WorldCore save state and WASM v2 ABI round-trip at both region boundaries and after completion; corrupted import is rejected transactionally in build #362. [Run #362](https://github.com/yzaeofficial/wild-rune/actions/runs/51151373158).
- [ ] **Not started** — Browser localStorage integration for the full multi-region schema, checksums, last-known-good backup, migrations and injected interrupted writes.

## UI and audio
- [ ] **Done unverified** — Existing HUD, pause, inventory, puzzle, graphics and audio controls in `web/index.html`, `web/styles.css`, `web/src/main3d.ts`; complete flow absent.
- [ ] **Not started** — Main menu New Game, Continue disabled without save, Settings and Credits.
- [ ] **Not started** — Character creation live preview, all options, confirm and persist.
- [ ] **Not started** — Loading screen with real load stages/progress.
- [ ] **Done unverified** — Camera-relative objective compass and distance guidance in `web/index.html`, `web/styles.css`, and `web/src/main3d.ts`; static contract assertions added to `tests/runtime_progression_contract.mjs`; pending latest CI run and visual/on-device review.
- [ ] **Not started** — Region transition card, completion screen and credits.
- [ ] **Not started** — Settings for graphics/audio/controls/text size; music, effects and mute.
- [ ] **Done unverified** — User-gesture audio unlock and procedural ambience/tones exist; footsteps/full environmental audio incomplete.
- [ ] **Not started** — Footsteps, environment and interaction/gathering/puzzle feedback; vibration only after phone verification.
- [ ] **Not started** — Real font/icon set, 44–48 px targets, contrast, colorblind safety and thumb-reach responsive pass.

## Android and release
- [ ] **Not started** — Instancing, chunking, culling, LOD and shadow-light budget for regions.
- [ ] **Not started** — Reference-phone p95 frame time ≤33 ms.
- [ ] **Not started** — 30-minute no-crash session.
- [ ] **Not started** — No memory growth across repeated transitions.
- [ ] **Not started** — Phone download size and time-to-playable measured.
- [ ] **Not started** — Owner completes PHONE-TEST.md with screenshots/logs.
- [ ] **Not started** — Owner lists tested browsers and other Android devices; all others marked untested.
- [ ] **Pending my approval** — M1 preview after approved character integration and all M1 checks; verify Vercel plan/allowance first.
- [ ] **Pending my approval** — M2 preview after three-region headless playthrough and boundary round-trips; request owner phone pass.
- [ ] **Pending my approval** — M3 preview after Android optimization and all acceptance evidence.
- [ ] **Pending my approval** — Merge to main and production deployment.
