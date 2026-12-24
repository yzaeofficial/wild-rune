# WILDRUNE v1 Acceptance Ledger

One line per requested checklist item. Status is evidence-based; a prototype or static assertion alone is not full acceptance.

Status key: **Done with evidence**, **In progress**, **Not started**, **Pending owner approval**, **Blocked**, **Deferred**.

## 1 Foundation
- 1.1 repo inventory and docs — **Done with evidence**; Repo/branch inventory and project docs verified from GitHub branch/tree and docs; current branch HEAD is recorded in STATUS.md.
- 1.2 C++20 core — **Done with evidence**; Native C++20 build and CTest passed in build #416.
- 1.3 WASM build — **Done with evidence**; Emscripten/WASM configure and build passed in build #416.
- 1.4 TypeScript integration — **Done with evidence**; Strict TypeScript compile passed in build #416.
- 1.5 Babylon rendering — **Done with evidence**; Babylon bundle and scene/runtime contracts passed in build #416.
- 1.6 WASM↔browser messaging — **Done with evidence**; WASM v2 browser adapter and gameplay smoke passed in build #416.
- 1.7 asset loading pipeline — **In progress**; Loading stages and region scene construction are tested; final asset pipeline/runtime GLB loading remains incomplete.
- 1.8 GLB/GLTF validation — **In progress**; Authored GLB gate exists, but final character GLBs and complete asset validation evidence are absent.
- 1.9 local save architecture — **In progress**; canonical application save schema v1 now stores world, player, appearance, inventory, quests, zones, progression and herb timers. SHA-256 validation, revisioning, backup recovery, future-version protection and interrupted-write handling pass CI #496. Runtime migration/restore wiring has a static contract; full browser migration and recovery playthrough remains pending.
- 1.10 automated build and CI checks — **In progress**; CI #497 core and browser jobs passed on exact code SHA `ca2986b14f1fcbc6cff0a9eadb3ac752adf31f06`. Browser job captured responsive UI screenshots with verified dimensions. This is not a full ending playthrough; character-render remains skipped until final CC0 character GLBs are integrated, and phone tests remain pending.
- 1.11 error logging and diagnostics — **In progress**; Scene diagnostics exist; runtime error logging/diagnostic coverage is incomplete.

## 2 Character
- 2.1 male model — **Blocked**; Diagnostic base meshes exist, but final authored GLB, required animations, runtime validation and owner approval are absent.
- 2.2 female model — **Blocked**; Diagnostic base meshes exist, but final authored GLB, required animations, runtime validation and owner approval are absent.
- 2.3 body and proportions — **In progress**; Diagnostic character pipeline provides a partial foundation; production model acceptance is still blocked by final GLB and owner approval.
- 2.4 skin color — **In progress**; Diagnostic character pipeline provides a partial foundation; production model acceptance is still blocked by final GLB and owner approval.
- 2.5 hairstyle — **In progress**; previous MPFB2 inspection cycles did not produce approvable current sheets. Reopened under the required character-method switch; no current visual evidence or owner approval.
- 2.6 hair color — **In progress**; Diagnostic character pipeline provides a partial foundation; production model acceptance is still blocked by final GLB and owner approval.
- 2.7 face — **In progress**; separate eye geometry/material contracts exist, but current close-up visual acceptance is absent. Reopened under the required character-method switch; no owner approval.
- 2.8 clothing — **In progress**; Diagnostic character pipeline provides a partial foundation; production model acceptance is still blocked by final GLB and owner approval.
- 2.9 pants — **In progress**; Diagnostic character pipeline provides a partial foundation; production model acceptance is still blocked by final GLB and owner approval.
- 2.10 shoes — **In progress**; Diagnostic character pipeline provides a partial foundation; production model acceptance is still blocked by final GLB and owner approval.
- 2.11 preview — **In progress**; Diagnostic previews exist, but approved in-game model preview is unfinished.
- 2.12 customization UI — **In progress**; Character selection/appearance controls exist; full live-preview/options flow is unfinished.
- 2.13 model loading — **In progress**; Diagnostic model pipeline exists; production GLB loader integration is unfinished.


## 3 Controls and animation
- 3.1 third-person movement — **In progress**; Third-person controls exist in the Grove prototype; complete acceptance and visual evidence are pending.
- 3.2 walk — **Not started**; no acceptance evidence recorded yet.
- 3.3 run — **Not started**; no acceptance evidence recorded yet.
- 3.4 jump — **Not started**; no acceptance evidence recorded yet.
- 3.5 idle — **Not started**; no acceptance evidence recorded yet.
- 3.6 animation blending — **Not started**; no acceptance evidence recorded yet.
- 3.7 camera follow — **Not started**; no acceptance evidence recorded yet.
- 3.8 camera rotation — **Not started**; no acceptance evidence recorded yet.


- 3.11 ground detection — **Done with evidence**; Region terrain vertices match ground-height queries and player Y tracks ground plus jump height in build #430; `tests/ground_detection.mjs`.
- 3.12 interaction controls — **Done with evidence**; Contextual target selection, accessible action labels, puzzle-panel input suspension and puzzle dismissal passed in build #435; `tests/runtime_progression_contract.mjs`.
- 3.13 keyboard and mouse (lowest priority) — **Done with evidence**; WASD/arrow movement, normalized diagonals, Space jump, Shift sprint, mouse orbit and wheel zoom passed in build #435; `tests/keyboard_mouse.mjs`.
- 3.14 mobile touch — **In progress**; bounded joystick normalization, dead zone and pointer capture/cancel are covered by `tests/touch_controls.mjs`; latest CI evidence is pending. Owner phone pass is untested.
- 3.15 remapping and sensitivity — **In progress**; WASD/arrow preset switching and Low/Standard/High camera sensitivity persist locally; settings tests passed in build #437, but screenshots on current HEAD are pending.

## 4 World
- 4.1 The Veiled Grove — **In progress**; Veiled Grove prototype exists; end-to-end browser acceptance is pending.


- 4.4 terrain — **Done with evidence**; all three regions define terrain height fields and the scene builder samples them; player ground tracking and region integration passed in CI #472.
- 4.5 trees and vegetation — **Done with evidence**; all three regions define bounded tree spots and the scene builder creates instanced vegetation; scene lifecycle and geometry budget passed in CI #472.
- 4.6 rocks and props — **Done with evidence**; all three regions define rock outcrops and build scene props/ruin arches; manifest, scene lifecycle and geometry budget passed in CI #472.
- 4.7 rivers and water — **Done with evidence**; one bounded flat water surface is defined and rendered in each of the three regions; manifest bounds, scene construction/disposal and full three-region integration assertions passed in CI #453 core on `14ba8cc5c91ce6ef02050e260c776664d559285a`.
- 4.8 paths — **Done with evidence**; all three region manifests define path points and scene builders create the paths; region scene contract and integration passed in CI #472.
- 4.9 ruins — **Done with evidence**; each region now builds a bounded procedural ruin arch (two pillars and lintel), with broken/intact variants; manifest, scene metadata/disposal, three-region integration and unchanged 100 draw-call budget passed in CI #457 core on `b9b791c34164ea106a7ae10ac7cd37f0cfc56f52`.
- 4.10 day/night — **Not started**; no acceptance evidence recorded yet.
- 4.11 weather — **In progress**; Ancient Reach rain uses 28 instances, is disabled on low-memory/reduced-motion configurations, and is disposed on region changes; contract, strict TypeScript and bundle passed in CI #472. Browser visual/runtime acceptance remains pending.
- 4.12 lighting — **In progress**; Dawn/Daylight/Dusk presets cycle every two minutes with a persisted toggle; contract, strict TypeScript and bundle passed in CI #472. Browser visual acceptance remains pending.
- 4.13 world bounds — **Done with evidence**; region geometry validation rejects out-of-bounds ruin/water placement and player collision is tested in all three regions; CI #472.
- 4.14 zone transitions — **Done with evidence**; the three-region WorldCore/Babylon integration playthrough and scene disposal/re-entry checks passed in CI #472.
- 4.15 hidden locations — **Done with evidence**; each region defines discovery points and the scene builder creates/disposes discovery meshes; scene contract and three-region integration passed in CI #472.

## 5 Gathering
- 5.1 resource system — **In progress**; Gathering/resource logic exists in the prototype; complete persistence/respawn acceptance is pending.
- 5.2 wood — **Not started**; no acceptance evidence recorded yet.
- 5.3 stone — **Not started**; no acceptance evidence recorded yet.
- 5.4 plants and herbs — **In progress**; two instanced herb nodes per region yield two herbs and regrow after 45 seconds. Deadlines persist across reloads with validated wall-clock timestamps; the gathering/respawn contract passed CI #479. Browser behavior remains unverified.
- 5.5 respawn — **Not started**; no acceptance evidence recorded yet.
- 5.6 interaction detection — **Not started**; no acceptance evidence recorded yet.
- 5.7 prompts — **Not started**; no acceptance evidence recorded yet.
- 5.8 gathering animations — **Not started**; no acceptance evidence recorded yet.
- 5.9 collection feedback — **Not started**; no acceptance evidence recorded yet.
- 5.10 resource storage — **Not started**; no acceptance evidence recorded yet.

## 6 Inventory and crafting
- 6.1 inventory — **In progress**; 24-slot model/UI, gathering, transfers/removal, six recipes, current-envelope persistence and distinct flat item tile glyphs are implemented. Herb respawn deadlines persist across reloads. Inventory, crafting and icon contracts passed CI #479; canonical application schema v1 and browser acceptance remain unfinished.
- 6.2 item definitions — **Done with evidence**; nine material/crafted item definitions are typed and validated by inventory contract in CI #464.
- 6.3 icons and descriptions — **Not started**; no acceptance evidence recorded yet.
- 6.4 slots — **Done with evidence**; inventory model enforces exactly 24 slots and rejects oversized saves; CI #464.
- 6.5 stacking — **Done with evidence**; model enforces a 20-item stack cap and fills partial stacks before empty slots; CI #464.
- 6.6 limits — **Done with evidence**; capacity overflow is returned as unadded quantity without discarding items; CI #464.
- 6.7 transfer — **Done with evidence**; bounded slot transfer rejects invalid indices, incompatible items and stack overflow; UI transfers a full selected stack by selecting a destination slot; CI #467.
- 6.8 removal — **Done with evidence**; item and slot removal are all-or-nothing; UI removes one item from the selected stack; CI #467.
- 6.9 recipes — **Done with evidence**; six recipes have ingredient/result definitions and transactional craft behavior; model and crafting station contracts passed in CI #472.
- 6.10 crafting UI — **In progress**; six recipe buttons render at the Grove station, disable when materials/space are insufficient, and save successful output; contract passed in CI #472, browser acceptance pending.
- 6.11 requirements — **In progress**; ingredient availability and runestone-reserved materials are enforced by the model/runtime; crafting contract passed in CI #472, browser acceptance pending.
- 6.12 output — **In progress**; craft output is added transactionally only when a slot/stack can accept it; inventory model and crafting UI contracts passed in CI #472, browser acceptance pending.
- 6.13 crafting stations — **In progress**; one collidable, interactable crafting bench is placed in the Veiled Grove and opens the six-recipe panel; contract passed in CI #472, browser acceptance pending.
- 6.14 save inventory — **Done with evidence**; inventory is stored beside the WorldCore snapshot with an independent checksum, verified read-back and corruption rejection; old saves without inventory remain readable; CI #467. Full canonical application schema v1 remains unfinished.

## 7 Creatures (light)
- 7.1 models — **Not started**; no acceptance evidence recorded yet.
- 7.2 animations — **Not started**; no acceptance evidence recorded yet.
- 7.3 movement — **Not started**; no acceptance evidence recorded yet.
- 7.4 behavior — **Not started**; no acceptance evidence recorded yet.
- 7.5 detection — **Not started**; no acceptance evidence recorded yet.
- 7.6 encounter triggers — **Not started**; no acceptance evidence recorded yet.
- 7.7 basic encounter mechanics — **Not started**; no acceptance evidence recorded yet.
- 7.8 rewards — **Not started**; no acceptance evidence recorded yet.
- 7.9 spawning — **Not started**; no acceptance evidence recorded yet.
- 7.10 despawning — **Not started**; no acceptance evidence recorded yet.

## 8 Runestones
- 8.1 models — **Not started**; no acceptance evidence recorded yet.
- 8.2 locations — **Not started**; no acceptance evidence recorded yet.
- 8.3 interaction — **Not started**; no acceptance evidence recorded yet.
- 8.4 restoration requirements — **Not started**; no acceptance evidence recorded yet.
- 8.5 resource requirements — **Not started**; no acceptance evidence recorded yet.
- 8.6 restoration animation — **Not started**; no acceptance evidence recorded yet.
- 8.7 restoration effects — **Not started**; no acceptance evidence recorded yet.
- 8.8 progression — **In progress**; WorldCore progression/restoration contracts pass in build #416; browser runtime integration is incomplete.
- 8.9 zone unlocks — **Not started**; no acceptance evidence recorded yet.
- 8.10 rewards — **Not started**; no acceptance evidence recorded yet.
- 8.11 save progress — **Not started**; no acceptance evidence recorded yet.

## 9 NPCs, dialogue, quests
- 9.1 NPC models — **In progress**; each region's existing guide spirit is now tagged and interactable as a guide NPC without adding draw calls. Final authored humanoid NPC models/animations are not present.
- 9.2 NPC animations — **Not started**; no acceptance evidence recorded yet.
- 9.3 placement — **Not started**; no acceptance evidence recorded yet.
- 9.4 interaction — **Not started**; no acceptance evidence recorded yet.
- 9.5 dialogue system — **In progress**; each region has three guide dialogue stages with two explicit choices per stage (continue, accept, open journal or leave); contract passed CI #481. Richer branching and browser QA remain pending.
- 9.6 dialogue UI — **In progress**; accessible dialogue overlay, two choice buttons, focus handling and Escape dismissal are implemented; quest contract passed CI #481. Browser interaction acceptance remains pending.
- 9.7 quest definitions — **Done with evidence**; each region defines one restoration quest with its objective list; the journal derives objective completion from WorldCore/inventory state; contract passed CI #481.
- 9.8 acceptance — **Not started**; no acceptance evidence recorded yet.
- 9.9 objectives — **Not started**; no acceptance evidence recorded yet.
- 9.10 tracking — **Not started**; no acceptance evidence recorded yet.
- 9.11 completion — **Not started**; no acceptance evidence recorded yet.
- 9.12 rewards — **Not started**; no acceptance evidence recorded yet.
- 9.13 quest saving — **Done with evidence**; accepted/completed region quest IDs are included in canonical application save v1 and restored by the runtime; save validation and runtime wiring contracts passed CI #496. Browser migration/reload acceptance remains pending.

## 10 Progression and rewards
- 10.1 experience — **In progress**; one-time resource gathering grants 5 XP, discoveries grant 15 XP, and runestone restoration grants 100 XP; progression contract passed CI #496. Quest rewards remain unfinished.
- 10.2 levels — **Not started**; no acceptance evidence recorded yet.
- 10.3 progression rewards — **Not started**; no acceptance evidence recorded yet.
- 10.4 currency — **In progress**; runestone restoration grants 25 earned currency; value is persisted in application save v1 and shown in HUD; progression and save contracts passed CI #496. Spending/unlocks remain unfinished.
- 10.5 cosmetic unlocks — **Not started**; no acceptance evidence recorded yet.
- 10.6 clothing rewards — **Not started**; no acceptance evidence recorded yet.
- 10.7 exploration rewards — **Not started**; no acceptance evidence recorded yet.
- 10.8 quest rewards — **In progress**; an accepted regional restoration quest grants an additional 50 XP and 15 crystals on the one-time runestone restoration event; progression and runtime contracts passed CI #497. Physical-device quest completion remains untested.
- 10.9 event rewards — **Not started**; no acceptance evidence recorded yet.
- 10.10 reward tracking — **Not started**; no acceptance evidence recorded yet.

## 11 UI
- 11.1 main menu — **Done with evidence**; Main menu actions contract passed in build #416.
- 11.2 new game — **Done with evidence**; New Game action/reset contract passed in build #416.
- 11.3 continue — **Done with evidence**; Continue save-gating contract passed in build #416.
- 11.4 character creation — **In progress**; Character creation entry exists; final model and save integration are unfinished.
- 11.5 customization screen — **Not started**; no acceptance evidence recorded yet.
- 11.6 HUD — **Not started**; no acceptance evidence recorded yet.
- 11.7 health/status (if applicable) — **Not started**; no acceptance evidence recorded yet.
- 11.8 inventory — **Not started**; no acceptance evidence recorded yet.
- 11.9 crafting — **Not started**; no acceptance evidence recorded yet.
- 11.10 quest journal — **In progress**; a region journal displays objective descriptions and live completion states; the quest contract passed CI #481. Browser/mobile usability acceptance remains pending.
- 11.11 map — **Not started**; no acceptance evidence recorded yet.
- 11.12 settings — **In progress**; existing controls plus persisted lighting-cycle toggle are wired; lighting contract passed in CI #459 core, complete accessibility/audio and browser acceptance remains pending.
- 11.13 pause menu — **In progress**; Pause menu exists; phone pause/resume evidence is pending.
- 11.14 save/load UI — **Not started**; no acceptance evidence recorded yet.
- 11.15 notifications and prompts — **Not started**; no acceptance evidence recorded yet.

## 12 Audio and VFX
- 12.1 music — **In progress**; original synthesized menu and three region themes use WebAudio with no external tracks. The automated music contract passed CI #479; actual browser playback and mobile audio behavior remain unverified.
- 12.2 ambience — **Not started**; no acceptance evidence recorded yet.
- 12.3 footsteps — **Not started**; no acceptance evidence recorded yet.
- 12.4 gathering sounds — **Not started**; no acceptance evidence recorded yet.
- 12.5 crafting sounds — **Not started**; no acceptance evidence recorded yet.
- 12.6 interaction sounds — **Not started**; no acceptance evidence recorded yet.
- 12.7 creature sounds — **Not started**; no acceptance evidence recorded yet.
- 12.8 runestone sounds — **Not started**; no acceptance evidence recorded yet.
- 12.9 particles — **Not started**; no acceptance evidence recorded yet.
- 12.10 environmental effects — **Not started**; no acceptance evidence recorded yet.
- 12.11 lighting polish — **Not started**; no acceptance evidence recorded yet.
- 12.12 animation polish — **Not started**; no acceptance evidence recorded yet.

## 13 Save system
- 13.1 player info — **Not started**; no acceptance evidence recorded yet.
- 13.2 character — **Not started**; no acceptance evidence recorded yet.
- 13.3 inventory — **Not started**; no acceptance evidence recorded yet.
- 13.4 quests — **Not started**; no acceptance evidence recorded yet.
- 13.5 runestones — **Not started**; no acceptance evidence recorded yet.
- 13.6 unlocked zones — **Not started**; no acceptance evidence recorded yet.
- 13.7 progression — **Not started**; no acceptance evidence recorded yet.
- 13.8 autosave — **Not started**; no acceptance evidence recorded yet.
- 13.9 manual save — **Not started**; no acceptance evidence recorded yet.
- 13.10 loading and recovery — **In progress**; WASM save round-trips and corrupt-import rejection pass in build #416; full browser recovery flow remains incomplete.
- 13.11 validation — **In progress**; Core save validation/corruption checks pass in build #416; full v1 browser schema validation remains incomplete.
- 13.12 corrupted saves — **Not started**; no acceptance evidence recorded yet.

## 14 Performance and QA
- 14.1 models — **Not started**; no acceptance evidence recorded yet.
- 14.2 textures — **Not started**; no acceptance evidence recorded yet.
- 14.3 draw calls — **Not started**; no acceptance evidence recorded yet.
- 14.4 LOD — **Not started**; no acceptance evidence recorded yet.
- 14.5 asset loading — **Not started**; no acceptance evidence recorded yet.
- 14.6 memory — **Not started**; no acceptance evidence recorded yet.
- 14.7 desktop browsers (headless CI only) — **In progress**; Chrome on ubuntu-24.04 passed responsive screenshot capture and dimension checks in CI #496. Other desktop browser engines and the complete ending flow remain untested.
- 14.8 mobile browsers — **Not started**; no acceptance evidence recorded yet.
- 14.9 touch controls — **Not started**; no acceptance evidence recorded yet.
- 14.10 character tests — **Not started**; no acceptance evidence recorded yet.
- 14.11 inventory and crafting tests — **Not started**; no acceptance evidence recorded yet.
- 14.12 quest and reward tests — **Not started**; no acceptance evidence recorded yet.
- 14.13 save/load tests — **Not started**; no acceptance evidence recorded yet.
- 14.14 zone transition tests — **Not started**; no acceptance evidence recorded yet.
- 14.15 gameplay bugs — **Not started**; no acceptance evidence recorded yet.
- 14.16 accessibility — **In progress**; CI #491 browser measured visible touch targets at or above 44×44 px and core menu/objective text at or above 4.5:1 contrast. Reduced-motion, high-contrast and text-size settings are present; colorblind-palette review and physical-device accessibility checks remain pending.
- 14.17 benchmarks — **In progress**; CI #491 opened the performance overlay and verified that p95 frame time is populated, with a 720×1576 screenshot captured. The ≤33 ms p95 target and memory stability must still be measured on the owner's Android phone.

## 15 Release
- 15.1 final build — **Not started**; no acceptance evidence recorded yet.
- 15.2 automated tests — **Not started**; no acceptance evidence recorded yet.
- 15.3 production build validation — **Not started**; no acceptance evidence recorded yet.
- 15.4 license verification — **Not started**; no acceptance evidence recorded yet.
- 15.5 core systems verification — **Not started**; no acceptance evidence recorded yet.
- 15.6 milestone previews — **Not started**; no acceptance evidence recorded yet.
- 15.7 test deployed versions — **Not started**; no acceptance evidence recorded yet.
- 15.8 deployment fixes — **Not started**; no acceptance evidence recorded yet.
- 15.9 release prep — **Not started**; no acceptance evidence recorded yet.
- 15.10 production approval (STOP) — **Pending owner approval**; Stop point after 15.9; do not request production approval until all earlier items are Done or Deferred.
- 15.11 publish after approval — **Pending owner approval**; only after explicit publish approval; never merge to `main`.
- 15.12 post-release verification — **Pending owner approval**; only after 15.11 is explicitly authorized and performed.
