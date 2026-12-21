# WILDRUNE Project Status

**Updated:** 2026-12-22  
**Phase:** Gate 3 — Babylon.js 3D vertical slice  
**Branch:** `feature/gate-3-babylon-vertical-slice`  
**Main branch:** `193731404314e7d354e6fda7fd85bee43c6de2da`

## Current implementation

### Main branch
- Renderer-independent C++20 gameplay core.
- C-compatible WebAssembly interface.
- Temporary schematic browser prototype with gathering, glyph puzzle, runestone restoration, pause/resume, and local save.
- Native CTest and Node WebAssembly smoke test.
- CI build pipeline and static preview-branch publishing.

### Gate 3 feature branch
- **Implemented, CI pending:** Babylon.js 9.40.0 browser-rendering candidate, bundled with esbuild 0.28.2.
- **Implemented, CI pending:** Procedural stylized forest scene with terrain, trees, rocks, path, ruins, glyph console, runestone, and woodland spirit.
- **Implemented, CI pending:** Procedural placeholder traveler model with basic walk/run limb animation.
- **Implemented, CI pending:** Third-person follow/orbit camera, camera-relative virtual joystick, sprint, jump presentation, contextual interaction, and pause.
- **Implemented, CI pending:** Existing C++ gameplay loop connected through WebAssembly for movement, gathering, puzzle, restoration, and save/load.
- **Implemented, CI pending:** Local browser save, basic environment collision blockers, and an FPS readout.
- **Not implemented:** Final production character/animation assets, audio, second/third zones, advanced terrain, full environment restoration effects, or final art polish.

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

## CI evidence

- Previous main-branch CI run #29 passed: https://github.com/yzaeofficial/wild-rune/actions/runs/50838066451
- Gate 3 feature-branch CI run #40: https://github.com/yzaeofficial/wild-rune/actions/runs/50841680968
- Gate 3 run #40 was **in progress** when this status was written. Do not treat the 3D build as verified until its TypeScript check, bundle, native tests, WASM build, and smoke test finish successfully.

## Hosting state

- Vercel project `wildrune` exists with SSO protection enabled.
- A separate preview deployment exists for the previous schematic build.
- An earlier first deployment was unexpectedly classified as production; SSO protection remains enabled.
- No new deployment has been made for this Gate 3 branch.
- Do not promote or deploy to production without explicit user approval.

## Not yet verified

- Babylon.js runtime startup and rendering on the actual Infinix SMART 20.
- WebGL version and available GPU extensions on the target browser.
- Touch joystick and camera feel.
- Jump and sprint responsiveness.
- Collision around the forest props.
- FPS/frame-time stability during a 10-minute session.
- Memory growth, thermal behavior, app switching, and save persistence after browser termination.
- Final 3D asset pipeline and licenses.

## Next steps

1. Finish and inspect Gate 3 CI run #40.
2. Fix any build or test failures using the project's evidence-driven debugging loop.
3. Publish a protected preview build only after CI passes; do not promote production.
4. Ask the user to test the actual 3D build on Android and provide a screenshot or diagnostic log.
5. Use measured phone results to tune the scene and decide whether Babylon.js remains the renderer.

## Sources and references

- Repository: https://github.com/yzaeofficial/wild-rune
- Planning process: https://github.com/yzaeofficial/AI-Game-Dev-Skill
- Babylon.js specifications: https://www.babylonjs.com/specifications/
- Babylon.js WebGL2 support: https://doc.babylonjs.com/setup/support/webGL2/
- Babylon.js npm package: https://www.npmjs.com/package/@babylonjs/core
