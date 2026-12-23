# WILDRUNE V1 Progress Ledger

Updated: 2026-12-23
Branch: `feature/v1-completion`
HEAD at ledger creation: `d215474f51e437edd6f97093de53f56d93871552`
Current milestone: **M1**
Next item: **Complete and inspect the latest male/female character face-cycle contact sheets; prepare the final owner approval package.** After owner approval, integrate final GLBs and continue the M1 checks. In parallel, continue browser region-scene integration and save-system work when it does not depend on character approval.

Status meanings: Done = evidence exists for the stated scope; Partial = foundation exists but requirement is incomplete; Missing = implementation absent; Unverified = implementation exists but required evidence is absent; Approval = owner-only approval gate.

## Evidence checkpoint

- Latest branch CI run #373 tested exact HEAD `d215474f51e437edd6f97093de53f56d93871552`: native build, CTest, glyph/runtime/region-manifest/menu/accessibility/loading/region-scene contracts, Emscripten, strict TypeScript, browser bundle and expanded WASM smoke all passed. It then failed only at the intentional authored-character gate because the final male/female GLBs are absent. [Run #373](https://github.com/yzaeofficial/wild-rune/actions/runs/51155723162).
- Character workflow #36 tested `dee2dfe61d7d02a2c6dc68618a4f5f0161e9a0f7` and succeeded; artifact `17586924135` (`wildrune-dressed-character-inspections`, 83,524,988 bytes). It includes both four-style contact sheets, per-style closeups and diagnostic JSON. Visual review on 2026-12-23 found the second face cycle is still not acceptable: both eyes remain blank ivory/white with no readable iris/pupil contrast in the male and female sheets and individual closeups; male styles 1/2 cover part of the eyes; female camisole has visible shoulder/strap mesh gaps. Do not request approval on these sheets. The report confirms four hairstyle assets per character and eye sclera/iris meshes, but the rendered iris is not visually apparent. See `docs/STATUS.md` and artifact link [run #36 artifact](https://github.com/yzaeofficial/wild-rune/actions/runs/51149317094/artifacts/17586924135). This is a blocker for final face approval; do not exceed the two planned face-fix cycles without recording a new owner-approved approach.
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
| Engineering | Region budgets actually measured/enforced | Missing | Manifest ceilings exist; rendered triangle/draw-call/texture/build-size measurement and enforcement absent. `tests/region_manifest_contract.mjs`, `docs/PERFORMANCE-BUDGET.md`. |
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
| Characters | Four diagnostic hairstyles and eye shell authoring | Unverified | Run #36 artifact `17586924135`: four variants per character are rendered, but both eye areas remain blank white and female top has visible mesh gaps; no visual acceptance. `scripts/characters/generate_dressed_inspections.py`; [artifact](https://github.com/yzaeofficial/wild-rune/actions/runs/51149317094/artifacts/17586924135). |
| Characters | Male contact sheet owner approval | Approval | Awaiting final contact sheet; owner approval required. |
| Characters | Female contact sheet owner approval | Approval | Awaiting final contact sheet; owner approval required. |
| Characters | Approved GLB integration, deformation, blending, foot sliding, persistence | Missing | Depends on final authored assets and approval; runtime integration not complete. |
| Regions | C++ WorldCore three-region progression | Done | CI #373 native CTest and WASM smoke pass; `engine/include/wildrune/world.hpp`, `engine/src/world.cpp`, `tests/world_tests.cpp`. |
| Regions | Veiled Grove current scene foundation | Partial | Existing scene/gameplay in `web/src/main3d.ts`; not full region acceptance. |
| Regions | Veiled Grove objectives/discoveries/restoration/exit/boundary save | Missing | Browser-region completion and headless browser playthrough absent. |
| Regions | Forgotten Hollow full browser region | Missing | Region definition exists; runtime scene and gameplay integration incomplete. |
| Regions | Ancient Reach full browser region | Missing | Region definition exists; runtime scene and gameplay integration incomplete. |
| Regions | Region scene builder and disposal contract | Done | CI #373 `node tests/region_scene_contract.mjs` succeeded; `web/src/regionScene.ts`, `tests/region_scene_contract.mjs`. |
| Regions | Runtime region switching, unload-before-load, cards and boundary saves | Missing | `regionScene.ts` not yet integrated into `web/src/main3d.ts` full-world runtime. |
| Regions | Per-region budgets enforced in CI | Missing | No measured geometry/render budgets. |
| Regions | Three runestones trigger ending, completion and credits | Missing | Core has completion state; browser ending sequence/UI absent. |
| Regions | Continue restores completed save | Unverified | Menu gating exists; full browser multi-region restore not demonstrated. |
| Saves | Existing local validation/autosave foundations | Partial | `web/src/main3d.ts`, `engine/src/core.cpp`; not full schema. |
| Saves | Versioned full schema, migrations, checksums, backup | Missing | No complete browser schema/backup implementation; avoid destructive format change. |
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
| UI/audio | Region transition card/completion screen/credits sequence | Missing | Credits panel exists; transition and ending flow absent. |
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

## Character visual review update (2026-12-23)

- Inspected run #36 artifact `17586924135` from successful character workflow #36. Both contact sheets and closeups were reviewed. Despite the second eye-shell/material pass, rendered eyes remain blank ivory with no visible iris/pupil contrast. Male styles 1 and 2 obscure eye visibility; female camisole has visible shoulder/strap gaps. Four hairstyles per character are present in the report, but appearance is not accepted. No approval request sent. This exceeds the current planned two face-fix cycles; further face work needs a documented new diagnosis/approach rather than another blind tweak.
- The latest character pipeline succeeded at script, asset-pack, scene-generation and artifact-upload stages. It generated diagnostic scenes only; report explicitly sets `runtimeReady:false` and lists animation clips, GLB export, runtime deformation and mobile budgets as missing.
- Next independent item: integrate the existing data-driven region scene builder with the browser runtime. The current runtime still uses the legacy Grove-only gameplay ABI and hard-coded scene. Inspect ABI/world-state mapping before modifying it.

## Last session

- Created this ledger because `docs/PROGRESS.md` did not exist at branch HEAD.
- Inspected `docs/ACCEPTANCE.md`, `docs/STATUS.md`, `package.json`, `.github/workflows/wasm-ci.yml`, current branch and recent Actions runs.
- Confirmed HEAD `d215474f51e437edd6f97093de53f56d93871552`.
- Confirmed run #373 tests that exact SHA. All automated steps through WASM smoke passed; the intentional character asset gate failed because both final GLBs are absent.
- Reviewed the current run #36 contact sheets; they are not ready for owner approval because eye detail remains unreadable and the female top has mesh gaps. No owner input is requested yet. Next: inspect and implement browser runtime integration of `regionScene.ts` and the existing `_wr2_*` multi-region ABI, then add tests and record evidence. Character face work remains blocked pending a new evidence-based asset diagnosis.
