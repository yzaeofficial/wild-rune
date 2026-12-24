# WILDRUNE v1 Status

## Latest verified checkpoint (2026-12-24)

- **Branch:** `feature/v1-completion`; latest code SHA: `ca2986b14f1fcbc6cff0a9eadb3ac752adf31f06`.
- **CI #497 core:** **passed** on the exact SHA. Native C++/CTest, WASM build/smoke, strict TypeScript, Babylon bundle, save/progression contracts, region integration and geometry budgets passed.
- **CI #497 browser:** **passed** on the exact SHA. Headless Chrome completed responsive UI screenshot capture and dimension verification. This job is a UI smoke test, not a complete three-region-to-ending playthrough. No physical Android test is claimed.
- **Canonical save v1:** application save schema now stores WorldCore state, player region/position, character appearance, 24-slot inventory, accepted/completed quest IDs, restored/unlocked zones, progression and herb respawn deadlines. Checksummed primary/backup storage, future-version protection, corruption fallback and interrupted-write recovery are covered by contracts. Runtime migration/restore wiring is covered by a separate static contract; full interactive migration/recovery browser tests remain open.
- **Progression:** gathering grants 5 XP per one-time resource node; discoveries grant 15 XP; runestone restoration grants 100 XP and 25 earned currency. XP maps to ten levels. Level and currency are shown in the HUD and persisted in save v1. Herb regrowth cannot be farmed for repeatable XP. Accepted restoration quests now grant an additional 50 XP and 15 crystals on the one-time runestone restoration event; progression and runtime contracts passed CI #497. Cosmetic currency spending remains unimplemented.
- **Guide/quest implementation:** each region uses its existing guide spirit as a non-combat guide NPC, with three dialogue stages and two choices per stage. Quest acceptance persists in canonical save v1; the journal derives objective completion from live WorldCore/inventory state.
- **Audio:** original WebAudio themes cover the main menu and all three regions. Ambient wind/drone and interaction/footstep effects remain synthesized. Automated music contracts pass; actual browser playback and mobile audio behavior remain unverified.
- **Inventory/gathering:** 24 slots, 20-item stacks, nine item definitions, six recipes, one Grove crafting station, station-gated crafting, reserved runestone materials, flat tile glyphs, six herb nodes and validated persistent 45-second herb regrowth timers.
- **Character candidate:** Quaternius Universal Base Characters Standard remains a CC0 candidate only. Its actual archive/license has not been downloaded and inspected; no final model is integrated. Character-render CI remains skipped for this reason.
- **Still open:** final authored character GLBs/animations and visual approval; non-combat creature encounters; quest completion rewards and three cosmetic unlocks; full inventory/crafting edge-case QA; settings/accessibility audit; complete browser playthrough through the ending; audio playback QA; P1/P2 previews and owner phone tests.
- **Release state:** no preview or production deployment, no merge to `main`, and no publish authorization.

## Current implementation checkpoint (2026-12-24)

- **Branch:** `feature/v1-completion`; code SHA tested by CI #472: `d00f06b453c7cd5b57a28136ac8b10e1310260f5`.
- **CI #472 core:** passed. This includes native/WASM, strict TypeScript and browser bundle; inventory model/UI/save contracts; crafting station/recipe contract; herb gathering/respawn contract; three-region manifest/scene/lifecycle/integration; camera/player collision; terrain ground tracking; lighting and rain contracts; and unchanged 100 draw-call geometry ceiling.
- **Inventory and crafting:** 24-slot, 20-stack inventory; add/remove/transfer; six recipes; one Veiled Grove crafting bench; station-only crafting; runestone materials are reserved from crafting; inventory is embedded in the WorldCore v2 save envelope with checksum and recovery.
- **Gathering:** wood/stone resource nodes feed inventory; two instanced herb nodes per region yield two herbs and regrow after 45 seconds. Herb timer currently resets after a full page reload; persistent timer state remains a follow-up.
- **Environment:** water, ruins, terrain, trees, rocks, paths, hidden discovery meshes, three lighting presets, and Ancient Reach rain are implemented. Geometry budget remains 100 draw calls per active region.
- **Still open:** canonical application save schema v1, item tile icons, herb respawn persistence, browser screenshot/playthrough acceptance, full NPC/quest progression, final CC0 character base, complete audio tracks, ending/credits QA, P1/P2 previews, and owner phone tests.
- **CI follow-up:** browser job for #472 is queued; character-render is skipped because the verified CC0 character base is not integrated. No preview or production deployment has been created.


## Inventory runtime and persistence checkpoint (2026-12-24)

- **CI #467 core:** passed on exact code SHA `1dfc883e2fd7db538462738ec5132bed8d2ee6a8`. Inventory model, UI contract, WorldCore save/recovery, strict TypeScript, browser bundle, native/WASM, region lifecycle, lighting and rain contracts passed.
- **Inventory model:** 24 slots; 20 items per stack; wood, stone, herb and six crafted-item definitions; bounded add/remove/slot removal/transfer operations; six recipes; station-gated crafting model; validated serialization.
- **Inventory UI:** 24-slot four-column grid; material counts; select-source/select-target full-stack transfer; remove-one control; accessible slot labels and selection announcements.
- **Persistence:** inventory is now embedded in the existing WorldCore v2 save envelope with an independent checksum and read-back verification. Older saves without inventory remain loadable and seed the current region's gathered wood/stone. This is a transitional extension, not the canonical application schema v1.
- **Still unfinished:** live herb nodes/respawn, world crafting station, crafting UI/runtime, and complete application schema v1. The inventory UI currently shows herb count but herb gathering is not yet connected.
- **Browser job:** still running; no screenshot or browser playthrough pass is claimed. Character-render remains skipped until a verified CC0 character base is installed.


## Verified environment build checkpoint (2026-12-24)

- **CI #462 core:** passed on exact code SHA `ccd93c5eb6fe1ff53f22bdfc02d073bddc8bc2f3`. Native tests, region lifecycle/geometry budgets, camera/player collision, ground tracking, touch/keyboard controls, WorldCore v2 browser adapter, save backup/corruption recovery, three-region integration, strict TypeScript compilation, browser bundle, WASM smoke test, lighting-cycle contract and rain-effect contract all passed.
- **Browser job:** queued after core success; screenshot/playthrough acceptance is not yet claimed. Character-render remains skipped because no verified active CC0 base is installed.
- **Environment features:** three slow-cycling lighting presets with persisted toggle; 28 instanced rain streaks restricted to Ancient Reach and disabled for low-memory/reduced-motion configurations. Rain instances are disposed on region changes.


## CI correction checkpoint (2026-12-24)

- Run #460 failed only because the lighting contract asserted the old one-line clock call after the implementation combined the lighting and rain updates in a pause-aware block. The code path remained pause-gated; the assertion was corrected in `2751be827673415c6375448029f10bdb6c9a9b95` to match the combined block. Run #461 is testing the corrected contract and the new rain contract.
- No lighting visual acceptance or rain runtime acceptance is claimed until the current CI and browser checks complete.


## Active execution checkpoint (2026-12-24, lighting and rain implementation)

- **Latest code SHA:** `b7c66756d140817d150b2c2f99b188f4f6254eaa` on `feature/v1-completion`.
- **Lighting:** three runtime presets (Dawn, Daylight, Dusk), two-minute cycle interval, settings toggle, persisted preference, pause-aware clock. CI #459 core passed on prior lighting-only code SHA `0a8d4c8db6f27468474813a7eab7bd9c88c98050`; its lighting contract, native/WASM build, TypeScript and browser bundle passed. Browser job was still installing Chromium at the time of the next code push; no screenshot/browser pass is claimed.
- **Rain:** bounded 28-instance rain streak effect added only in Ancient Reach. It is disabled for devices reporting 2 GB RAM or less, small JS heap limits, and reduced-motion preference. Instances/material are disposed when region changes. CI #460 is queued for this addition; no rain acceptance is claimed yet.
- **Character:** no production character base integrated; Quaternius Standard archive has not yet been downloaded and inspected for its bundled license.
- **Release:** no preview, owner phone test, production publish, or merge to `main` has occurred.


## Active execution checkpoint (2026-12-24, environment geometry pass)

- **Code SHA tested:** `b9b791c34164ea106a7ae10ac7cd37f0cfc56f52`; documentation-only HEAD will advance separately.
- **CI run #457 core:** passed on the code SHA above. The single-active-region lifecycle and geometry-budget test passed with the original 100 draw-call ceiling; region manifest, scene construction/disposal, camera/collision, touch controls, WorldCore/Babylon three-region integration, TypeScript, browser bundle, browser-script syntax and WASM smoke checks passed. Browser screenshot job is queued; character-render remains skipped because no verified CC0 base is integrated.
- **Ruins:** two-pillar/lintel structures now exist in all three regions, with broken variants in the first two and a more intact archive arch in the third. The decorative fallen-stone mesh was removed after run #456 measured 101/100 draw calls; run #457 passed the unchanged budget.
- **Water:** all three bounded water surfaces remain verified by run #453 core.
- **Character/release gates:** no final character approval, P1/P2 preview, owner phone test, production publish, or merge to `main` has occurred.


## Active execution checkpoint (2026-12-24, ruin budget correction)

- **Branch code HEAD:** `b9b791c34164ea106a7ae10ac7cd37f0cfc56f52` on `feature/v1-completion`.
- **Water:** run #453 core passed on `14ba8cc5c91ce6ef02050e260c776664d559285a`; water surfaces passed the three-region integration test. Its browser job was cancelled before Chromium install completed when the next feature commit superseded it. Acceptance item 4.7 is recorded as Done with evidence.
- **Ruins:** procedural arch structures are now defined for all three regions. Run #454 exposed a nested-object regex defect in the manifest test; run #456 passed the manifest and scene contracts but failed the draw-call ceiling at 101/100. The correction in `b9b791c34164ea106a7ae10ac7cd37f0cfc56f52` removes one decorative fallen-stone mesh per region, preserving the two-pillar/lintel structure and the unchanged 100 draw-call ceiling. Run #457 is testing this correction; no ruin acceptance is claimed yet.
- **Character:** no production character base is integrated. The Quaternius CC0 candidate remains uninspected; legacy MPFB2 remains diagnostic-only.
- **Release:** no preview, owner phone test, production publish, or merge to `main` has occurred.


## Active execution checkpoint (2026-12-24, water pass)

- **Code HEAD tested:** `14ba8cc5c91ce6ef02050e260c776664d559285a` on `feature/v1-completion`.
- **CI run #453:** core job passed on this exact SHA. The three-region WorldCore + Babylon integration playthrough passed, including region activation, scene disposal, save/reload boundaries, and assertions that each region creates its defined non-pickable water surface. Native tests, WASM build/smoke, strict TypeScript, browser bundle, camera/collision/touch/save contracts, and JavaScript syntax check also passed. Browser screenshot job is queued; no screenshot result is claimed yet.
- **Water implementation:** two ponds and one river are defined in `web/src/regions.ts`; `web/src/regionScene.ts` creates flat water surfaces with region-specific material, bounds validation and cleanup. Automated coverage is in `tests/region_manifest_contract.mjs`, `tests/region_scene_contract.mjs`, and `tests/region_restore_integration.mjs`.
- **Superseded CI runs:** #450 and #451 completed their core jobs successfully but their browser jobs were cancelled by later branch pushes; #452 was also cancelled by the next correction. Run #449 remains the earlier browser Chromium timeout. Run #453 is the first run testing the final water implementation and corrected manifest assertion.
- **Character gate:** no production character assets have been integrated. Quaternius Universal Base Characters remains a CC0 candidate only; the free Standard archive and its license have not been downloaded or inspected. Legacy MPFB2 remains quarantined and diagnostic-only.
- **Release:** no preview deployment, owner phone test, production publish, or merge to `main` has occurred.


## Active execution checkpoint (2026-12-24)

- **Branch:** `feature/v1-completion`; code HEAD before this documentation-only checkpoint: `d89917a720dc2eef2fb1e51f09815c74be7c9df2`.
- **CI repair:** commit `30a533c7ad12dfe50987150a05f8a5110580c607` split the workflow into core, browser and character-render jobs. Run #449 tested `101d578f789b117b3c5e2278fbc3e66d9bb6bbfd`: core passed; browser failed because pinned Chromium installation exceeded its 8-minute step timeout. The browser screenshots were not produced. Run #450 is testing the follow-up workflow correction; it is still in progress and no result is claimed.
- **Latest CI correction:** commit `d89917a720dc2eef2fb1e51f09815c74be7c9df2` increases the browser job timeout to 35 minutes and Chromium install timeout to 15 minutes, uploads core/browser/character JSON summaries after writing them, and fixes the moved legacy MPFB script path. The full repository tree was verified after the commit.
- **Character direction:** legacy MPFB2 generation is quarantined under `tools/characters/legacy-mpfb/` and is not a release path. No current character is approved or release-ready.
- **CC0 base candidate:** Quaternius Universal Base Characters is documented on its official page as CC0, rigged and game-ready; the free Standard archive is listed as 122 MB, while the 600 MB Source archive is paid and excluded. This is research only: the Standard archive has not yet been downloaded, inspected, or checksum-recorded, so no model is integrated and no license acceptance is claimed.
- **Release status:** no preview deployment, owner phone test, production publish, or merge to `main` has occurred.


## Active execution checkpoint (2026-12-23)

### Latest changes on this branch
- Commit `a4cfe114563b2b3e0646c056c7aca3b7945456e1`: the three-region integration test now persists each boundary and the ending through `saveWorld` / `loadWorld`; the menu contract checks the completion-to-credits return path. The workflow no longer cancels an in-progress build when a newer branch push arrives.
- Commit `b884624a6376a4bc003922c842ac14881c4ca904`: `saveWorld` refuses to overwrite a primary or backup envelope from a newer schema and verifies the newly written primary. Added future-schema preservation tests. Its CI run #441 was cancelled before starting; no test result is claimed.
- Commit `fd68f911a0db203b501e42606887d1d5038086cf`: added an opt-in performance overlay with FPS, rolling frame p50/p95 and JS heap usage where available. Added a 720×1576 screenshot and a contract test. CI #443 was cancelled before starting; no test result is claimed.
- Commit `587fc7f5b9b3c7629dcc48ba6b5f67f66f484822`: switched Playwright to install only the headless Chromium shell and corrected screenshot filenames. CI #444 was cancelled before starting.
- Commit `261631d51cdb6a73fb815957470e10dedf6c3431`: added a persistent reduced-motion setting and CSS motion suppression, raised small HUD/close buttons to 44×44 px, and added browser checks for touch-target dimensions and core text contrast. CI #445 was cancelled before starting.
- Commit `20e5e6a484ec797bc69665479e069806283d9775`: fixed reduced-motion persistence and removed TypeScript-only syntax from the browser test. CI #446 is queued; no result is claimed.
- The previous WorldCore save key and 45-word ABI remain unchanged. No player-save migration or key deletion was performed.


**Branch:** `feature/v1-completion`  
**Current code HEAD at this checkpoint:** `20e5e6a484ec797bc69665479e069806283d9775`.

### Current CI evidence
- Build #437 tested `37fb2bf50fdb7b3015cd608a917d5b14becedb06`. Native/gameplay/region/collision/control-settings/keyboard/save/TypeScript/bundle steps passed; the workflow failed at the intentional missing-authored-character GLB gate. [Build #437](https://github.com/yzaeofficial/wild-rune/actions/runs/51295147905).
- Build #416 tested `e4adfec1fa00bca9aaef3d333dd61fc2459c1b4b`. Native build, CTest, WASM build/smoke, TypeScript and bundle all passed; its only failed step was the missing `wildrune_male.glb` / `wildrune_female.glb` release gate. It has no artifacts. [Build #416](https://github.com/yzaeofficial/wild-rune/actions/runs/51226086214).
- Build #435 passed contextual interaction, puzzle input suspension, keyboard/mouse controls and browser bundling before the same character gate. [Build #435](https://github.com/yzaeofficial/wild-rune/actions/runs/51294369103).
- Character toolchain #40 (run ID `51290775849`, commit `645ad68b075aa599aedd4cdcfe79f08ca99c0c70`) reached the dressed-scene inspection render but was cancelled at its 35-minute job limit. No contact-sheet or face-close-up artifact was uploaded. This was the second visual inspection cycle; no third face/eye fix cycle will be started.
- Character toolchain #39 failed the older eye texture-map contract. The current procedural eye-geometry/material contract passed in #40 before the render timeout.
- Screenshot pipeline #439 was cancelled without artifacts. Build #440 tests commit `a4cfe114563b2b3e0646c056c7aca3b7945456e1` and is still at pinned Chromium installation; build #441 for `b884624a6376a4bc003922c842ac14881c4ca904` is queued. Neither has screenshot artifacts yet.
- Run #333 was cancelled during Emscripten SDK installation and has no scene-diagnostic artifacts. Run #28 remains the source of the original scene diagnosis.

### Character gate
- Run #28 found no separate eye/brow/lash/teeth meshes, a flattened skin material, default face morphology and a stale male hair object in the female scene.
- Run #36 produced [historical character inspection sheets](https://github.com/yzaeofficial/wild-rune/actions/runs/51149317094/artifacts/17586924135). They showed pale, nearly featureless eyes and male fringe styles obscuring the eye line. These sheets predate the current eye overlays and are **not approval material**.
- Current code creates separate sclera, iris, pupil and catchlight geometry/materials, parented to the head bone with measured sizing and depth offsets. The current visual result remains unverified because run #40 timed out.
- Four hairstyle candidates per character were generated, but no current rendered comparison was uploaded. Do not claim the hairstyle improvement is visually accepted.
- Neither character is approved. No approval request is being made without current contact sheets.
- Final production GLBs, animation/deformation validation and owner approval remain release gates. `DEV_CHARACTER_FALLBACK` remains development-only.

### Gameplay changes
- Camera collision, environmental player collision and terrain ground tracking passed build #435; see the acceptance entries and their test paths.
- Contextual interaction controls, puzzle-panel input suspension, keyboard/mouse controls and settings persistence are covered by automated tests. Build #437 passed the latest settings tests.
- Camera sensitivity is Low/Standard/High; keyboard layout can switch between WASD and arrow-key presets. These settings persist locally. Item 3.15 remains in progress until the required 720×1576 CI screenshots are produced.
- Mobile joystick input has been extracted to `web/src/touchInput.ts` with radius clamping, normalized axes and a dead zone. `tests/touch_controls.mjs` is added; its CI result is pending because the screenshot pipeline run is still installing Chromium.
- Application save schema v1 is documented in [SAVE-SCHEMA.md](SAVE-SCHEMA.md). It is a design baseline; the live browser save format has not been replaced and no player save has been migrated.

### Owner decisions
- Male and female character sheets: pending; keep building independent systems. No approval request until current sheets exist.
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
