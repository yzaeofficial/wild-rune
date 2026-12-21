# WILDRUNE Project Status

**Updated:** 2026-12-22  
**Phase:** Gate 4 — production foundation and visual quality  
**Branch:** `feature/gate-4-art-quality`  
**Main branch:** `193731404314e7d354e6fda7fd85bee43c6de2da`

## Current implementation

### Main branch
- Renderer-independent C++20 gameplay core.
- C-compatible WebAssembly interface.
- Temporary schematic browser prototype with gathering, glyph puzzle, runestone restoration, pause/resume, and local save.
- Native CTest and Node WebAssembly smoke test.
- CI build pipeline and static preview-branch publishing.

### Gate 3 baseline
- **Implemented, CI pending:** Babylon.js 9.40.0 browser-rendering candidate, bundled with esbuild 0.28.2.
- **Implemented, CI pending:** Procedural stylized forest scene with terrain, trees, rocks, path, ruins, glyph console, runestone, and woodland spirit.
- **Previous Gate 3 baseline:** Procedural placeholder traveler with basic walk/run limb animation. This rejected placeholder has now been removed from Gate 4.
- **Implemented, CI pending:** Third-person follow/orbit camera, camera-relative virtual joystick, sprint, jump presentation, contextual interaction, and pause.
- **Implemented, CI pending:** Existing C++ gameplay loop connected through WebAssembly for movement, gathering, puzzle, restoration, and save/load.
- **Implemented, CI pending:** Local browser save, basic environment collision blockers, and an FPS readout.
- **Not implemented:** Final user-approved character art and interaction-specific animation clips; audio, second/third zones, advanced terrain, full environment restoration effects, and final environment art.

The Babylon.js runtime is a **prototype candidate**, not yet a final renderer decision. Its actual performance and behavior on the reference Android phone remain UNVERIFIED.

## Confirmed design and control decisions

- Small world with 2–3 interconnected zones.
- Stylized characters with detailed environments.
- Short sessions with pause/resume.
- Third-person camera with smooth follow.
- Left virtual joystick; movement is camera-relative.
- Right-side drag rotates the camera.
- Jump, sprint, and contextual interaction controls.
- Balanced graphics quality and performance.
- C++20 gameplay core; TypeScript/JavaScript browser layer.
- Android mobile browser target.
- No Godot.
- No production deployment without explicit approval.

### Gate 4 implementation branch
- **INTEGRATED IN CODE — CI pending:** rigged CC0 human body, face, skin, hair, long coat, trousers and boots; shared 53-bone skeleton; idle/walk/run/jump/fall/land clips; primitive fallback removed. CI downloads pinned assets and verifies source blob hashes, shared bind matrices, animation names and budgets.
- **DONE — code change, not device verified:** landscape-first HUD with portrait rotate-device overlay and fullscreen/orientation-lock request after first pointer gesture.
- **DONE — code change, not device verified:** visible action buttons use icons with accessible labels.
- **DONE — code change, not device verified:** horizontal camera drag direction changed from the previous implementation; must be checked on the target phone before acceptance.
- **DONE — code change, CI pending:** terrain uses a shared height function, an integrated ribbon trail replaces the raised tube path, and canopy source meshes receive irregular vertex deformation.
- **DONE — code change, CI pending:** movement follows the terrain height at the player position.
- **DONE — code change, CI pending:** pause, app-hidden and page-hide transitions clear active input state; save data receives stricter range validation.
- **DONE:** WILDRUNE art-direction and visual acceptance contract added at [ART-DIRECTION.md](ART-DIRECTION.md).

### Current blockers
- The rigged CC0 traveler is integrated, but final visual acceptance is still pending. No target-phone screenshot, animation review or device performance profile exists yet.
- No authored external environment asset kit or texture library exists in the repository.
- The previous procedural traveler assembly has been removed; startup now fails visibly if a required imported GLB cannot load. The replacement is integrated but not yet visually accepted.
- Current procedural vegetation remains prototype geometry and is NOT accepted as final environment art.
- Audio, multi-zone content, full restoration effects, and physical Android QA remain outstanding.
- No actual phone screenshot, touch test, frame-time profile, or memory profile has been collected.

## CI evidence

- Previous main-branch CI run #29 passed: https://github.com/yzaeofficial/wild-rune/actions/runs/50838066451
- Gate 3 feature-branch CI run #40: https://github.com/yzaeofficial/wild-rune/actions/runs/50841680968
- Gate 4 character integration CI run is pending/being corrected. Do not mark this asset batch verified until native tests, WASM build/smoke test, TypeScript compile, GLB download/hash checks, rig/animation tests and browser bundle all pass.

## Hosting state

- Vercel project `wildrune` exists with SSO protection enabled.
- A previous preview deployment exists for the earlier schematic/prototype build.
- An earlier first deployment was unexpectedly classified as production; SSO protection remains enabled.
- Only publish the new character preview after the full CI gate passes. Production remains untouched.
- Do not promote or deploy to production without explicit user approval.

## Not yet verified

- Babylon.js runtime startup and rendering on the actual Infinix SMART 20.
- WebGL version and available GPU extensions on the target browser.
- Touch joystick and camera feel.
- Jump and sprint responsiveness.
- Collision around the forest props.
- FPS/frame-time stability during a 10-minute session.
- Memory growth, thermal behavior, app switching, and save persistence after browser termination.
- Visual approval of the imported traveler, interaction animation clips and device performance of the new asset set.

## Next steps

1. Pass the new pinned-asset, shared-rig, animation and mobile-budget CI checks.
2. Publish the protected preview only after CI passes; do not promote production.
3. Have the user review the imported character from the actual third-person camera on Android and provide a screenshot.
4. Fix any visible silhouette, clothing-fit, animation or load/performance defects. Do not begin other development phases until the character is accepted.

## Sources and references

- Repository: https://github.com/yzaeofficial/wild-rune
- Planning process: https://github.com/yzaeofficial/AI-Game-Dev-Skill
- Babylon.js specifications: https://www.babylonjs.com/specifications/
- Babylon.js WebGL2 support: https://doc.babylonjs.com/setup/support/webGL2/
- Babylon.js npm package: https://www.npmjs.com/package/@babylonjs/core


## Gate 4 release rule

Gate 4 is a working production branch only. The art gate cannot pass until the traveler and environment are replaced by approved, licensed, integrated assets and reviewed in the running game on the target Android device. CI success does not waive that requirement.
