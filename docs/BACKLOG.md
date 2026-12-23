# WILDRUNE v1 Backlog

Work in order. Parallel work may proceed while character production is underway. Commit meaningful tasks with passing relevant checks. No deployments outside M1–M3.

## 1. Final character production
- [x] Inspect latest CI inspection artifacts and current Blender/MPFB2 scripts; run #28 on SHA 2885575919d11e9cfba89ed9652329b7aca1e885, including scene diagnostics and visual contact sheet.
- [x] Record face/eye root cause before edits; see STATUS.md run #28 diagnosis.
- [x] Add explicit local-only development mannequin so region implementation can proceed; commit 28eda65a019b33d7cf61c4c48dfdec2eb6835f4d, verified by build #339.
- [ ] Finish reference-matched male/female face, hair, clothing, shoes, accessories, materials and textures.
- [ ] Implement v1 options: 3–4 skin tones, 4–6 hair colors, 4–6 hairstyles, 3 face presets, 2–4 clothing sets, 2 accessories.
- [ ] Author/verify idle, walk, run, jump, land, gather, interact and puzzle-use animations; no combat clips.
- [ ] Export optimized GLBs; validate skeleton, weights, deformation, clips, materials, named customization slots, budgets and licenses.
- [ ] Generate front/side/three-quarter contact sheets and idle/walk frames.
- [ ] Obtain owner approval for each character. Continue independent tasks while waiting.

## 2. Character integration (start when first model exists)
- [ ] Integrate approved GLBs behind existing character interface.
- [ ] Tune animation transitions/blends; fix foot sliding and clipping.
- [ ] Verify all appearance options and persistence.
- [ ] Keep current traveler until final models are approved.

## 3. The Veiled Grove (parallel)
- [ ] Finish objectives, discoveries, resource/puzzle/restoration feedback and exit.
- [ ] Add region boundary save and deterministic headless playthrough.
- [ ] Keep existing C++/WASM ABI stable.

## 4. Forgotten Hollow
- [ ] Add region data, terrain, vegetation, lighting, ambience, resources, spirit behaviors, new puzzle type, runestone, restoration, objectives and discoveries.
- [ ] Add entry/exit, region card, boundary save, unload-before-load and deterministic test.

## 5. Ancient Reach
- [ ] Implement the same region template with a distinct puzzle type and complete objectives/discoveries.
- [ ] Add transitions, boundary save, unload-before-load and deterministic test.

## 6. Progression and saves
- [ ] Versioned complete schema and explicit migrations.
- [ ] Persist appearance, all region state, objectives, discoveries, current region and position.
- [ ] Checksum, last-known-good backup and safe write/replace order.
- [ ] Corruption tests: truncated, bad checksum, unknown future version, missing fields.
- [ ] Mid-write interruption test; prove last complete save loads.
- [ ] Boundary state round-trip snapshots for all regions.
- [ ] Continue loads completed save.

## 7. UI and audio
- [ ] Main menu: New Game, Continue (disabled without save), Settings, Credits.
- [ ] Character creation live preview, all options, confirm/persist.
- [ ] Loading screen with actual stages/progress.
- [ ] Objectives panel and next-objective compass/map marker.
- [ ] Region card, pause, completion screen and credits.
- [ ] Settings: graphics, audio, controls, text size; music/effects/mute.
- [ ] WebAudio ambience, footsteps and interaction feedback unless licensed audio is approved; audio starts after gesture.
- [ ] Optional vibration only after phone verification.
- [ ] Real font/icon set, 44–48 px targets, contrast/colorblind safety, thumb reach and reference-phone responsive pass.

## 8. Performance and Android
- [ ] Add PERFORMANCE-BUDGET.md and CI triangle/draw-call/texture/asset/build-size checks.
- [ ] Instancing, chunking, culling, LOD; shadow-casting light budget.
- [ ] Phone p95 frame time ≤33 ms, 30-minute stability, memory trend, download size and load time.
- [ ] Complete PHONE-TEST.md with screenshots/logs and list tested browsers/devices.

## 9. Final verification
- [ ] Playwright run from New Game to credits with fixed seed and boundary save/reload.
- [ ] All native, WASM, contracts, browser, asset and budget checks pass.
- [ ] M1 preview after approved character integration; M2 after all three regions; M3 after Android/final acceptance.
- [ ] No merge to main or production deploy without explicit owner approval.
