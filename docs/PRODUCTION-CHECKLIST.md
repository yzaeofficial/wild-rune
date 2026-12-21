# WILDRUNE Production Checklist

**Branch:** `feature/gate-4-art-quality`
**Updated:** 2026-12-22
**Rule:** DONE requires implementation plus the relevant verification evidence. A source-code change alone is not a device or visual acceptance pass.
**Preview cadence:** Each implementation batch is committed as one batch on this branch. A successful push runs native/WASM/TypeScript/bundle checks, publishes the browser artifact to `vercel-preview`, and triggers a separate Vercel Preview deployment. Never deploy an unverified batch or promote it to Production.

Status values: DONE, IN PROGRESS, BLOCKED, NOT STARTED.

## Gate 0 — Production foundation
- [x] Inspect repository, branches, C++ core, Babylon.js runtime and CI workflow. **DONE**
- [x] Preserve the existing C++20 gameplay core and WebAssembly interface. **DONE**
- [x] Add WILDRUNE art-direction and visual acceptance rules. **DONE**
- [x] Add browser runtime error, unhandled rejection, and WebGL context-loss reporting. **DONE; latest CI passed**
- [x] Establish the GLB asset manifest and browser artifact asset-copy path. **DONE IN CODE; pinned GLBs are staged by CI, not committed as large binary files**
- [ ] Add automated asset integrity, CC0 provenance, skeleton compatibility and size-budget checks. **IN PROGRESS — test and pinned downloads added; awaiting a clean CI pass**

## Gate 1 — Player character
- [ ] Approve traveler silhouette and costume. **IN REVIEW — imported base needs actual gameplay-camera review**
- [x] Integrate detailed human body, face, skin and layered travel clothing from pinned CC0 GLBs. **DONE IN CODE; CI pending**
- [x] Integrate shared 53-bone rig and skinning for body, hair, coat, trousers and boots. **DONE IN CODE; CI compatibility test pending**
- [x] Integrate idle, walk, run, jump, fall and land clips. **DONE IN CODE; animation feel and foot contact pending review**
- [x] Remove the primitive humanoid fallback. **DONE IN CODE; a failed asset load now reports a startup error**
- [ ] Add dedicated sprint, start/stop/turn and gather/inspect/activate clips. **NOT STARTED — sprint currently reuses run**
- [ ] Verify animation, clothing intersections, collision and camera-distance readability on Android. **BLOCKED — device screenshots/test evidence required**

## Gate 2 — World and environment
- [x] Replace raised tube trail with terrain-integrated ribbon path. **DONE; latest CI passed**
- [x] Use one shared terrain-height function for terrain mesh and player floor height. **DONE IN CODE; CI pending**
- [x] Add irregular deformation to canopy source geometry. **DONE IN CODE; CI pending**
- [ ] Create final authored terrain and blended ground materials. **IN PROGRESS — current terrain is procedural prototype**
- [ ] Create multiple production tree/vegetation families. **BLOCKED — current foliage is procedural prototype geometry**
- [ ] Create final rocks, roots, logs, ground cover and ruin kit. **NOT STARTED**
- [ ] Create final runestone and woodland spirit assets. **NOT STARTED**
- [x] Implement restoration changes across foliage, ground, lighting, fog and ambient effects. **DONE IN CODE; visual review pending**
- [ ] Verify all environment assets have licenses and source files. **NOT STARTED**

## Gate 3 — Controls and camera
- [x] Camera-relative joystick movement exists. **IMPLEMENTED; physical touch test pending**
- [x] Change horizontal camera drag sign. **IMPLEMENTED; direction test pending**
- [x] Switch visible gameplay action buttons to icon-only glyphs with accessible labels. **DONE IN CODE**
- [x] Add landscape request and portrait fallback overlay. **DONE IN CODE; Android browser verification pending**
- [x] Clear active touch state on pause, page hide and visibility change. **DONE IN CODE; CI pending**
- [ ] Verify two-thumb joystick plus camera drag on target phone. **BLOCKED — device test evidence required**
- [ ] Verify camera collision, sensitivity, follow smoothing and pitch limits. **NOT STARTED**
- [ ] Verify orientation lock behavior and fallback on target browser. **BLOCKED — device test evidence required**

## Gate 4 — Gameplay
- [x] C++ gameplay loop, resource gathering, glyph puzzle and restoration baseline exist. **DONE — vertical-slice baseline**
- [ ] Add production collision and terrain navigation. **IN PROGRESS — simple blocker checks and axis sliding implemented; full navigation remains**
- [ ] Add robust jump physics and landing feedback. **IN PROGRESS — presentation-level jump**
- [ ] Add inventory UI and resource feedback. **NOT STARTED**
- [ ] Add contextual interaction targeting and feedback polish. **IN PROGRESS**
- [ ] Add multi-zone world transitions. **NOT STARTED**
- [ ] Add progression and persistence regression tests. **IN PROGRESS — basic local save exists**

## Gate 5 — Audio and atmosphere
- [ ] Ambient soundscape and music. **NOT STARTED**
- [ ] Footsteps and surface-dependent movement audio. **NOT STARTED**
- [ ] Interaction, gathering, puzzle and restoration audio. **NOT STARTED**
- [ ] Audio settings and mobile lifecycle handling. **NOT STARTED**

## Gate 6 — Mobile performance
- [ ] Capture baseline on target Android phone. **BLOCKED — no device profile**
- [ ] Measure frame time, long frames, memory, loading and sustained behavior. **BLOCKED — no device profile**
- [ ] Optimize assets, draw calls, shadows, LOD and texture memory from measurements. **NOT STARTED**
- [ ] Test reload, app switching, resource disposal and memory recovery. **NOT STARTED**

## Gate 7 — Release verification
- [x] Native C++ build and tests pass on latest implementation commit. **DONE — GitHub Actions run 50855329109 passed**
- [x] WebAssembly build and smoke test pass on latest implementation commit. **DONE — GitHub Actions run 50855329109 passed**
- [x] TypeScript compile and browser bundle pass on latest implementation commit. **DONE — GitHub Actions run 50855329109 passed**
- [ ] Runtime browser smoke and gameplay regression pass. **IN PROGRESS — preview HTML, CSS, JS and WASM return successfully; interactive runtime still needs browser/device verification**
- [ ] Capture runtime screenshots at fixed camera positions. **BLOCKED — runtime screenshot evidence required**
- [ ] Test on Android landscape with touch controls. **BLOCKED — physical-device test required**
- [ ] Resolve all release-blocking defects. **NOT STARTED**
- [x] Publish preview for user testing. **DONE — latest preview is https://wildrune-55k250hj1-yzaeofficial.vercel.app/ (Vercel READY; HTML/CSS/JS/WASM HTTP checks passed)**
- [ ] Production release. **NOT AUTHORIZED — preview/testing only**

## Current implementation notes
- The traveler now uses pinned CC0 rigged GLBs. The previous primitive assembly and silent fallback have been removed; the character is integrated but not yet visually accepted.
- The forest still relies on repeated procedural instances. Irregular canopy deformation is an interim improvement, not final art.
- The asset manifest records source commit, per-file provenance, CC0 license, file size, triangle count and shared-rig requirements. CI stages and verifies the actual GLBs in the preview artifact.
- Do not mark the character art gate complete until the user reviews the actual third-person Android build and accepts the model, animations and fit.
- Keep the preview branch separate from production.
