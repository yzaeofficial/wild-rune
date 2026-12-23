# WILDRUNE v1 Status

## Active execution checkpoint (2026-12-23)

**Branch:** `feature/v1-completion`  
**Current HEAD:** `f13c326beeec20d1d74d58208fd3dffe4e3e2e9f`  
**Previous supplied HEAD:** `2885575919d11e9cfba89ed9652329b7aca1e885` (superseded).

### Current CI evidence
- Build #435 tested `f13c326beeec20d1d74d58208fd3dffe4e3e2e9f`. Native tests, gameplay contracts, region scene lifecycle/budgets, camera collision, player collision, terrain/ground tracking, keyboard/mouse controls, region runtime wiring, WorldCore adapter, save recovery, three-region progression, strict TypeScript and Babylon bundling passed. It stopped only at the intentional missing authored-character GLB gate; browser artifact upload was skipped. [Build #435](https://github.com/yzaeofficial/wild-rune/actions/runs/51294369103).
- Build #430 tested `c29a5a3378ca7d6d99dcca52759ed21e9379c345`; camera collision, regional player collision and ground tracking all passed. [Build #430](https://github.com/yzaeofficial/wild-rune/actions/runs/51292567871).
- Character toolchain #40 tested `645ad68b075aa599aedd4cdcfe79f08ca99c0c70`. Blender/MPFB2 setup, base prototypes, asset downloads, Python compilation and the updated layered-eye contract passed; dressed scene rendering remains in progress. No new contact-sheet artifact is available yet.
- Character toolchain #39 on `e0dff9af7610e2f651892909e459b3199830d91b` failed its older contract because it still required a brown-eye texture-map path. The current contract validates procedural iris/pupil/catchlight meshes and separate specular materials; #40 passed the corrected contract.
- Run #333 (ID `51122125835`) was cancelled during Emscripten SDK installation and has no artifacts. It is not scene-diagnostics evidence. The relevant historical scene diagnosis is run #28, recorded below.

### Character diagnosis and current changes
- Run #28 diagnostics found no separately authored eye/brow/lash/teeth meshes; a flattened replacement skin material; default face morphology; and a stale male hair object leaking into the female scene. The source evidence and diagnosis are retained in the historical section below.
- Run #36 produced diagnostic contact sheets on commit `dee2dfe61d7d02a2c6dc68618a4f5f0161e9a0f7`: [character inspection artifact](https://github.com/yzaeofficial/wild-rune/actions/runs/51149317094/artifacts/17586924135). These sheets showed pale, nearly featureless eyes and male fringe styles obscuring the eye line. They predate the current procedural eye overlays and must not be used for approval.
- Current face code creates separate sclera, brown iris, dark pupil and catchlight meshes/materials, parents overlays to the head bone, and scales geometry to measured eye width with depth-based offsets intended to avoid z-fighting. Implementation commit: `e0dff9af7610e2f651892909e459b3199830d91b`. Run #40 is rendering visual evidence.
- Four diagnostic hairstyle candidates per character are generated. Latest silhouette and face-clearance review is pending run #40. They are candidates, not accepted production hairstyles.
- Neither character is approved. Final runtime GLBs, required animation clips, deformation validation and owner contact-sheet approval remain release gates.

### Gameplay changes
- Third-person camera obstruction uses a scene raycast that excludes the player rig and clamps both desired and smoothed camera positions. Regression: `tests/camera_collision.mjs`; build #435 passed.
- Forgotten Hollow and Ancient Reach block movement through tree trunks and rock outcrops while preserving entry/open traversal and bounds. Regression: `tests/world_collision.mjs`; build #435 passed. The Veiled Grove retains its existing obstacle map.
- Ground tracking compares generated region terrain vertices with runtime ground-height queries and checks player Y follows ground plus jump height. Regression: `tests/ground_detection.mjs`; build #435 passed.
- Contextual interaction controls now have explicit target-selection, accessible-label, puzzle suspension and puzzle-close assertions. Keyboard/mouse support adds normalized WASD/arrow movement, Space jump, Shift sprint, mouse orbit and wheel zoom; focused UI controls retain native key behavior. Tests: `tests/runtime_progression_contract.mjs` and `tests/keyboard_mouse.mjs`; build #435 passed.
- Application save schema v1 is defined in [SAVE-SCHEMA.md](SAVE-SCHEMA.md). It is a design baseline only; the active browser save format has not been replaced and no player save was migrated.

### Owner decisions (defaults applied; approval still required where stated)
- Male and female contact sheets: pending owner approval; continue implementation without approval.
- Release price: free; commercial-use/redistribution-compatible assets only.
- Repository visibility: private by default; no visibility change made.
- Production publish and merge to `main`: not authorized.
- Reference-phone tests: owner-run on Infinix SMART 20; no phone pass claimed.

## Latest verified checkpoint (2026-12-23)

**Code-verified checkpoint:** adfd5715a20ede0e6fbaa4be7715a7ee292d1821.

- Build #370 tested this exact commit. Native build and both CTest suites passed; glyph and runtime progression contracts passed; Emscripten build, strict TypeScript, Babylon bundle and the expanded WASM smoke test passed. The smoke test completed all three region puzzle types, restoration and transitions, round-tripped both region boundaries and the completed save, and rejected a corrupted save without changing the prior 45-word state. The build then stopped at the intentional missing authored-character gate because `wildrune_male.glb` and `wildrune_female.glb` are not yet present. [Build #370](https://github.com/yzaeofficial/wild-rune/actions/runs/51154760008).
- Character toolchain #36 tests commit dee2dfe61d7d02a2c6dc68618a4f5f0161e9a0f7 and is still generating the final face-cycle inspection scenes and contact sheets. Blender/MPFB2 setup, asset downloads and both script contracts passed; render generation is still in progress and has not produced an artifact at this checkpoint.
- Run #31 remains the latest completed visual evidence: [character inspection artifact](https://github.com/yzaeofficial/wild-rune/actions/runs/51139340797/artifacts/17583282845). It proves four hairstyles per character and the first eye-geometry pass, but the eyes appeared too dark; the second face cycle is not yet visually verified.
- The C++20 WorldCore and versioned `wr2_*` WebAssembly interface are now present. The headless three-region progression test and region-manifest contract pass; main menu, character creation and accessibility contracts also pass in run #366. The browser runtime still renders only the Veiled Grove; scene switching/unload, region-specific visual puzzles and frontend full-world save integration remain unfinished.
- Game Development Studio's installed skill was reviewed, but its required local `game-dev` CLI and plugin-specific tools are not available in this environment. No substitute project or stack was introduced. Existing GitHub Actions/Blender workflows remain the verified toolchain.

**Repository review:** active work remains on `feature/v1-completion`. Open PRs #2 and #3 target older gate branches; neither was merged or changed.

## Historical checkpoint (superseded)

**Branch head at checkpoint:** 28eda65a019b33d7cf61c4c48dfdec2eb6835f4d.

- Build #339, exact commit 28eda65a019b33d7cf61c4c48dfdec2eb6835f4d: native build/CTest, glyph contract, runtime contract, Emscripten/WASM build, npm install, strict TypeScript compile, browser bundle, and WASM smoke all passed. The release pipeline then stopped at the intentional missing-authored-character gate; browser artifact upload and preview were skipped. [Run #339](https://github.com/yzaeofficial/wild-rune/actions/runs/51135629929).
- Build #338 on parent 2885575919d11e9cfba89ed9652329b7aca1e885 also passed through WASM smoke and stopped at the same required GLB gate. [Run #338](https://github.com/yzaeofficial/wild-rune/actions/runs/51133370509).
- Character toolchain #28 ran on exact commit 2885575919d11e9cfba89ed9652329b7aca1e885 and completed successfully. [Run #28](https://github.com/yzaeofficial/wild-rune/actions/runs/51133370018). [Dressed inspection artifact](https://github.com/yzaeofficial/wild-rune/actions/runs/51133370018/artifacts/17579243265) (35,090,922 bytes). [Base prototype artifact](https://github.com/yzaeofficial/wild-rune/actions/runs/51133370018/artifacts/17579698790).
- The diagnostic contact sheet contains full-body, rear, side, front-face and side-face renders for two hair candidates on both characters. The render framing fix is visually verified; no character is accepted.
- The older build run #333 (ID 51122125835, SHA f725a458a84e70e906a85e99c6f93ed65a0ca2d9) was cancelled during Emscripten SDK installation. It is not character diagnostics evidence; use run #28 for that purpose.

## Character face cycle 2 and four-style inspection (2026-12-23)

- Run #31 (character toolchain ID 51139340797) tested commit 03a40e15d17127906ab178d3d8d9d3ccae83bfde and passed. Artifact [dressed inspections](https://github.com/yzaeofficial/wild-rune/actions/runs/51139340797/artifacts/17583282845) includes full-body front/side/rear/three-quarter and front/side/three-quarter face views for four hairstyles on each character, plus Blender scenes and structured mesh/material diagnostics.
- The artifact verifies four hair meshes per character, each parented to its respective rig. The earlier female stale male hair object is gone. Both characters have separately named left/right eye geometry, eyebrow and eyelash meshes; skin retains its image texture, and each eye uses its own brown-eye texture.
- Render review: the eyes are visible and the former empty sockets are resolved, but the brown-eye texture appears nearly black across most of the visible eye. The first face cycle improved geometry but did not produce the intended clearly readable sclera/iris separation. Hair styles 1 and 3 also obscure part of the male eyes in front views.
- The second and final face cycle separates the four eye shells into left/right sclera and iris meshes, gives sclera an ivory PBR material, and confines the brown texture plus clearcoat/specular response to the smaller iris shell. Geometry classification uses evaluated shell bounds. This change is guarded by the character pipeline contract; CI render inspection is required before considering the technical face criteria met.
- No face morph-target changes are included in this cycle. Remaining silhouette/style work is left for owner contact-sheet feedback if the second render still looks insufficient. Neither character is approved.

## Run #28 face and scene diagnosis (recorded before face changes)

Evidence: run #28 job 157909714676, artifact report plus SCENE_DIAGNOSTICS and INSPECTION_FRAME log entries.

1. **No eye or facial-part geometry is authored.** The male base scene contains only WILDRUNE_male_BaseMesh (19,158 vertices) parented to WILDRUNE_male_Rig. No Eyes, Eyebrows, Eyelashes or Teeth mesh is present. The generator adds hair and clothes only; it never calls MPFB2's supported body-part asset loader for eyes/brows/lashes.
2. **The body material is flattened after rig creation.** The body is later assigned a single WILDRUNE_SKIN material by rename_object_materials(body,...). That helper clears all original material slots and adds one flat Principled BSDF material. This removes the skin material detail needed for a finished face.
3. **Face morphology is still default.** The generator sets gender, age, muscle, weight and height only; it does not set eye, nose, jaw, cheek, brow or other face targets. This explains the generic facial silhouette. It does not independently prove whether every dark eye pixel is a cavity versus a material issue; the missing separate eye mesh is definitive.
4. **The female build inherits a stale male hair object.** After building male then calling clear_scene(), the female afterBaseHumanAndRig diagnostics still contain WILDRUNE_HAIR_STYLE_1 (832 vertices, parent null) from the male scene. This is a scene-cleanup defect. Female hair is also duplicated/renamed as WILDRUNE_HAIR_STYLE_1.001 in the dressed scene, so the hairstyle name contract needs exact cleanup.
5. The body dimensions and camera frame heights are now stable (male 1.3941 m, female 1.4920 m in diagnostic coordinates), confirming the evaluated-bounds camera correction. This is a framing result only, not art acceptance.

**Conclusion:** the empty-looking eyes are primarily caused by absent separate eye geometry; the flat replacement skin material and untuned default face targets further reduce face quality. These findings were recorded before changing any face or eye assets. First face-fix cycle will add MPFB2-fitted eye/brow/lash assets and restore a detailed skin material; second cycle is reserved for render-driven corrections. Do not exceed two face-fix cycles in this pass.

## CI regression note (2026-12-23)

- Build #344 (commit 324a490) and #345 (commit 598de0f) both passed native CTest and glyph checks, then failed only on a whitespace-sensitive runtime contract assertion for the four hairstyle check. The implementation expression has no spaces around `=>`; the contract now matches the actual expression. Run #347 is queued against the test-only correction commit; verify before treating the workflow as green.

## CI build #353 findings (2026-12-23)

- Build #353 tested commit `3f76d983564834713b8f902628bf5e7d0ef075ad`. Native C++/WASM compilation succeeded; strict TypeScript stopped on two pre-existing integration errors exposed by the multi-region manifest: a stale `woodMesh` shadow reference after resource meshes moved to a map, and a TypeScript 7.1 unsafe `Object.fromEntries` cast for `REGION_BY_ID`. Both are corrected in the next commit; rerun the complete workflow before accepting the fixes.

## Character pipeline contract correction (2026-12-23)

- Character toolchain #34 (commit `3d8677ff057b454cf239dd5b4f1f926bc0365bc2`) compiled the updated Blender script but stopped on two static assertions that searched for literal left/right object names. The implementation intentionally builds those names from the side identifier; the contract now checks the actual naming expressions instead. Run #35 is still processing the earlier contact-sheet commit; the next character-toolchain run will verify the corrected contract and render script.

## WASM v2 smoke-test correction (2026-12-23)

- Build #355 compiled the C++20 core, native tests, WebAssembly module, strict TypeScript and browser bundle. The three-region WASM smoke reached save round-trip, then failed because Emscripten did not export `HEAPF32` for the test's typed-memory access. The runtime method is now explicitly exported in CMake; rerun the complete smoke before treating the v2 ABI as verified.

## WASM transactional-save assertion correction (2026-12-23)

- Build #355 confirmed the heap export fix was necessary, then exposed a test assertion that incorrectly expected `completed=1` at every region boundary. Earlier boundaries are intentionally incomplete. The test now re-exports the live state after rejecting a corrupted import and compares all 45 words with the pre-import snapshot, which verifies transactionality at every boundary without assuming completion.

## Current implementation state and active queue

- A local-only development character fallback was added in web/src/devCharacter.ts; it requires query DEV_CHARACTER_FALLBACK=1 on localhost/127.0.0.1/::1. Deployed hosts do not enable it, and the authored GLB release gate remains unchanged. CI #339 passes source compile/contracts and fails only on absent final GLBs.
- Character production continues with face cycle 1, hair variants, cleanup and evidence renders. Final GLBs, nine required animation clips, runtime deformation and owner visual approval remain open.
- Region work can proceed using the explicit local-only fallback. No non-local or release build may use that mannequin.
- docs/PERFORMANCE-BUDGET.md defines initial engineering ceilings; CI enforcement and phone measurement are still open.
- docs/ATTRIBUTIONS.md records the presently selected candidate asset sources and attribution obligations. No NC/ND/SA term is accepted for the current selected character assets; any newly proposed asset with such terms must be parked until owner license review.

### Open decisions/questions (defaults)

- **Vercel hosting allowance/plan not verified.** Default: use the existing plan only; do not upgrade or incur fees. Verify the owner's current plan before M1.
- **Face design defaults:** use natural brown eyes with visible sclera/iris/pupil and restrained clearcoat; preserve user-approved concept face silhouettes. No new facial design theme or skin-tone idealization is assumed.
- **Character visuals:** owner contact-sheet approval is required before either character is marked accepted; development proceeds without waiting.
- **Phone evidence:** owner tests on Infinix SMART 20 Android 16; every device/browser not reported remains untested.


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
- Build workflow #325, commit `c9107a018376d41817ed41a0853324aa99f6fef3`: https://github.com/yzaeofficial/wild-rune/actions/runs/51109134916
- Run #325 passed native configure/build/CTest, glyph and runtime contracts, Emscripten configure/build, npm install from pinned manifest, strict TypeScript checks, browser bundle and WASM smoke. It failed only at the authored male/female GLB gate; browser artifact upload and preview were skipped.
- The reproducible dependency lock is now committed as `package-lock.json` at `6132cd5eda75a3ad24aa118cde152662a03c6013`. Exact pins: Node 26.13.0, Babylon.js core/loaders 9.40.0, esbuild 0.28.2 and TypeScript 7.1.2. CI now uses `npm ci`.
- Passed native configure/build/CTest, glyph contract, runtime progression contract, Emscripten configure/build, strict TypeScript check, browser bundle, and WebAssembly smoke test.
- Failed only at the intentional authored-character gate: `wildrune_male.glb` is absent (female GLB also absent). Preview publish was skipped. Do not bypass this gate.
- Character toolchain run #20, source commit `1c79d1990ea46569f599133ea0c21a146e007973`: https://github.com/yzaeofficial/wild-rune/actions/runs/51091348991. All steps passed, including Blender 4.2.3, MPFB2, base prototypes, asset-pack downloads and dressed inspection scene generation. This proves the headless pipeline runs, not that final models are accepted.
- MPFB2 is now pinned to source commit `30c159e4632ce72a6c0c6ec9650987cf432608cc`; the existing four asset archives are SHA-256 verified in the character workflow.
- Character toolchain run #23, source commit `82dd1c6722bfa3c9db06a988ad7d2a77a7621853`: https://github.com/yzaeofficial/wild-rune/actions/runs/51108315774. At last check, base generation, asset download, Python compilation and the character pipeline contract passed; dressed inspection rendering was still running.
- Run #20 artifacts: dressed inspections 34,493,251 bytes; base prototypes 25,225,631 bytes. These are diagnostics, not final runtime assets.

## Implemented foundations (acceptance still separate)
C++20/WASM core; Babylon.js 3D Veiled Grove prototype; joystick/camera/sprint/jump presentation/interactions; gathering/glyph puzzle/runestone restoration/spirit logic; pause/resume; local save validation and movement autosave; graphics/audio settings; inventory panel; character selection and appearance logic; Blender/MPFB2 diagnostic pipeline; native, WASM, glyph, runtime and character-pipeline contracts.

## Visual inspection findings
- Character toolchain run #24 completed successfully and produced dressed inspection images plus Blender scenes. Artifact `wildrune-dressed-character-inspections` is available from https://github.com/yzaeofficial/wild-rune/actions/runs/51109747809. The report correctly says `runtimeReady: false`.
- Inspection of run #24 found hairstyle 1 rendered at tiny scale. CI diagnostics showed stale MPFB base-mesh bounds (height about 9.64) before the next variant updated them (height about 1.39). The pipeline now refreshes the dependency graph and reads evaluated mesh bounds before framing (commit `5ec71326a5e5f44b4cb7ec8138abe055030e3a96`); `tests/character_pipeline_contract.py` guards this (commit `01b3d66d9fa2ebabdf124b8a3f39809d00e7192a`). Run #26 is verifying this correction.
- The face close-ups also show empty/dark eye sockets. CC0 MakeHuman system eye/eyebrow assets are now recorded as candidates in `docs/CHARACTER-ASSET-SOURCES.md` (commit `97ebf4ef44c6c7d99dd41f2f490a629939451b44`); they are not integrated yet.
- Added a camera-relative objective compass and destination distance. It guides the player from remaining resources to the glyph console, runestone, and exit marker. Implementation: `web/index.html`, `web/styles.css`, `web/src/main3d.ts`; regression coverage in `tests/runtime_progression_contract.mjs`.
- Run #20's dressed inspection images were not acceptable as final character art: full-body views cropped the head/feet, facial detail was basic, and the hair/clothing candidates did not yet match the supplied references. No character is approved.
- Camera framing was corrected to fit portrait orthographic height in `scripts/characters/generate_dressed_inspections.py` (commit `ef70980b1fa0c6cab445b495afb7237b8f8a45d2`) and its regression contract updated (commit `a0c894482392bc1e24c5bd0eec3f90398b874657`). Run #321 passed all checks before the required missing-GLB gate: https://github.com/yzaeofficial/wild-rune/actions/runs/51108315562. The corrected renders still need visual inspection.

## Open gates
1. Final male and female GLBs are absent; character CI gate correctly blocks artifact publishing. The required GLB animation contract now includes idle, walk, run, jump, fall, land, gather, interact and puzzle_use.
2. Character inspection artifacts have not been approved by the owner.
3. Complete customization option set and approved model integration are unfinished.
4. Forgotten Hollow and Ancient Reach are not playable.
5. Full progression, region transitions, final sequence, completion/credits, and robust full save schema are unfinished.
6. Main menu, complete settings/character creation/loading/objectives flow are unfinished.
7. Deterministic Playwright end-to-end playthrough and performance/build-size budgets are absent.
8. Android physical-device evidence is absent; frame time, 30-minute stability, memory trend, download size and load time are unverified.
9. Vercel plan/deployment allowance has not been verified. No preview until M1/M2/M3 gates pass.

## Interface evidence (2026-12-23)

- Main menu has New Game, Continue (enabled only for a valid save), Settings and Credits. Character creation exposes model, skin tone, hair color and hairstyle controls using the existing persistent appearance settings. A staged loading screen reports gameplay-core, scene, traveler and ready milestones.
- Accessibility settings support Standard/Large text and persistent high-contrast mode. Resource HUD markers use distinct shapes and accessible names. The menu and accessibility contracts pass in build #366; loading-stage contract passes in build #368; credits changes pass the menu contract in build #370. These automated checks do not constitute a visual phone test.

## Current task and next actions
**Current task:** verify the second face cycle and contact sheets, while wiring the tested multi-region core into the Babylon runtime.
1. Finish run #36; inspect the four-shell eye diagnostics, front/three-quarter face renders, and generated contact sheets. Record results and request owner approval without marking approved.
2. Keep the release character gate strict; author required animations, GLB export, deformation and mobile budgets after face/appearance feedback.
3. Wire WorldCore v2 into the Babylon runtime; add one-region-at-a-time scene disposal/loading, per-region puzzle interaction and complete world saves.
4. Produce reference-matched male/female models, materials, rigs and required animations; do not ship diagnostic scenes as final GLBs.
5. Export optimized GLBs and validate skeleton, skinning, animation, named customization slots, budgets and licenses.
6. Generate final animated front/side/three-quarter sheets after the GLBs exist; obtain owner approval for each.
7. Keep the development-only fallback behind its loopback/explicit flag; never enable it in release builds.
8. Complete Veiled Grove; then Forgotten Hollow and Ancient Reach, unload-before-load transitions, boundary saves and deterministic browser playthrough.
9. Complete full save schema/migrations/checksum/backup, UI flow, credits and phone testing.
10. Deploy only at M1–M3 after checks pass. Reuse previews where possible; never deploy for small commits.

## Constraints
No merge to main, production deploy, paid service/API, new license decision, Git LFS, untested destructive save migration, combat, multiplayer, accounts, monetization, or other out-of-scope feature. Put deferred ideas in LATER.md. Physical-device claims require owner screenshots/logs.


## Run #36 eye geometry diagnosis (2026-12-23)

Artifact: [run #36 character inspection](https://github.com/yzaeofficial/wild-rune/actions/runs/51149317094/artifacts/17586924135).

Measured eye bounds from `dressed-prototype-report.json`:

| Character | Eye part | Dimensions (X/Y/Z) | Front Y minimum |
|---|---|---|---:|
| Male | Sclera | 0.030393 / 0.022299 / 0.029541 | -0.110322 |
| Male | Source iris shell | 0.029612 / 0.019837 / 0.028806 | -0.108043 |
| Female | Sclera | 0.030798 / 0.023845 / 0.029611 | -0.138550 |
| Female | Source iris shell | 0.029982 / 0.021448 / 0.028804 | -0.136356 |

The source iris shells are almost the same size as the sclera shells and sit about 0.0022 Blender units behind the sclera along the front-facing negative-Y axis. The front renders show only blank ivory sclera. This is a geometry occlusion/incorrect source-shell assumption, not a missing material slot: the report confirms the brown-eye texture is assigned to the source iris material.

Next evidence-based face fix: retain the fitted sclera, hide the incorrectly classified full-eye source iris shell, and author small explicit iris, pupil and catchlight geometry on the negative-Y eye surface. Parent the new details to the rig head bone so they follow head deformation. Validate bounds, visibility and front/three-quarter closeups for both characters. Also inspect and fix female camisole shoulder/strap gaps. Do not request owner approval until new contact sheets visibly pass.


## Latest execution notes
- Current eye overlay implementation commit: `e0dff9af7610e2f651892909e459b3199830d91b`; static contract assertions commit: `645ad68b075aa599aedd4cdcfe79f08ca99c0c70`.
- Run #37 root failure was an obsolete assertion requiring a brown-eye image map after the current implementation switched to authored procedural overlays. The test was rewritten to assert geometry sizing, depth-based offsets, separate material identities and specular response. This test-only correction still requires CI evidence on the exact current HEAD.
- No owner contact-sheet approval is recorded. No phone test has been run by the owner in this checkpoint.
