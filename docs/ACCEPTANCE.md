# WILDRUNE v1 Acceptance Ledger

Statuses: **Done with evidence**, **Done unverified**, **Pending my approval**, **Blocked**, **Not started**. A code foundation is not full feature acceptance.

## Repository and engineering
- [x] **Done with evidence** — Current code located on `feature/character-reference-rebuild`; all branches/open PRs checked; see STATUS.md; base SHA `3b0331338e1f767bacbfb3ca410b980668b79e35`.
- [x] **Done with evidence** — Native C++ build and CTest pass, run #311: https://github.com/yzaeofficial/wild-rune/actions/runs/51092395162.
- [x] **Done with evidence** — Glyph puzzle contract passes, run #311; `tests/glyph_puzzle_contract.mjs`.
- [x] **Done with evidence** — Runtime progression contract passes, run #311; `tests/runtime_progression_contract.mjs`.
- [x] **Done with evidence** — Emscripten build and Node WASM smoke pass, run #311; `tests/wasm_smoke.mjs`.
- [x] **Done with evidence** — Strict TypeScript check and browser bundle pass, run #311; `.github/workflows/wasm-ci.yml`.
- [x] **Done with evidence** — Node 26.13.0, Babylon.js core/loaders 9.40.0, esbuild 0.28.2 and TypeScript 7.1.2 are pinned in `package.json`/`package-lock.json`; CI uses `npm ci`; run #325 passes through browser bundling: https://github.com/yzaeofficial/wild-rune/actions/runs/51109134916. Emscripten 7.0.5 is pinned in `.github/workflows/wasm-ci.yml`; Blender 4.2.3 and MPFB2 commit `30c159e4632ce72a6c0c6ec9650987cf432608cc` are pinned in `.github/workflows/character-toolchain.yml`.
- [ ] **Not started** — CI triangle/draw-call/texture/asset/build-size budget enforcement; initial ceilings documented in docs/PERFORMANCE-BUDGET.md.
- [ ] **Not started** — Fixed-seed Playwright playthrough from New Game to credits with boundary save/reload.

## Characters

- [x] **Done with evidence** — Run #28 scene diagnosis recorded before face changes: no separate eye/brow/lash/teeth meshes; body material flattened; face morphology untuned; stale male hair object leaks into female build. See STATUS.md run #28 diagnosis and the run #28 diagnostics artifact.
- [x] **Done with evidence** — Blender 4.2.3 and pinned MPFB2 headless pipeline generates diagnostic inspection scenes, run #28 on SHA 2885575919d11e9cfba89ed9652329b7aca1e885: https://github.com/yzaeofficial/wild-rune/actions/runs/51133370018; artifact: https://github.com/yzaeofficial/wild-rune/actions/runs/51133370018/artifacts/17579243265.
- [ ] **Blocked** — Final male GLB with accepted face, hair, clothes, textures, rig and required clips (idle, walk, run, jump, fall, land, gather, interact, puzzle_use); `wildrune_male.glb` absent; run #311 fails at authored asset gate.
- [ ] **Blocked** — Final female GLB with accepted face, hair, clothes, textures, rig and required clips (idle, walk, run, jump, fall, land, gather, interact, puzzle_use); `wildrune_female.glb` absent; run #311 fails at authored asset gate.
- [x] **Done with evidence** — Local-only development mannequin fallback is gated by explicit DEV_CHARACTER_FALLBACK=1 and loopback hostname; web/src/devCharacter.ts, web/src/main3d.ts, tests/runtime_progression_contract.mjs; TypeScript/contracts passed in build #339. It cannot run on deployed hosts and does not bypass the authored GLB release gate.
- [ ] **Done unverified** — Existing model/skin/hair/hairstyle selection logic in `web/src/main3d.ts`; final model integration and complete options absent.
- [ ] **Not started** — 3 face presets, 4–6 hairstyles, 2–4 clothing sets, 2 accessories, 3–4 skin tones and 4–6 hair colors fully implemented.
- [ ] **Pending my approval** — Approve male contact sheet (front/side/three-quarter; idle/walk frames); final sheet not yet generated.
- [ ] **Pending my approval** — Approve female contact sheet (front/side/three-quarter; idle/walk frames); final sheet not yet generated.
- [ ] **Not started** — Integrate approved GLBs and verify deformation, animation blending, foot sliding and appearance persistence.

## Regions and progression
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
- [ ] **Not started** — Exact state round-trip at each region boundary.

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
