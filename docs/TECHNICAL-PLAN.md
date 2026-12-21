# WILDRUNE — Technical Architecture Plan

**Updated:** 2026-12-21  
**Phase:** Planning only — Gate 2  
**Status:** Architecture proposal; renderer not selected; no 3D implementation authorized by this document.  
**Target:** Android mobile browsers, with cloud CI and phone-only project operation.

## 1. Confirmed product and device constraints

- Third-person fantasy exploration and light survival.
- Small world of 2–3 interconnected zones; load one compact zone at a time.
- Stylized characters with detailed environments.
- Short sessions with pause/resume.
- C++20 owns core gameplay rules and simulation.
- TypeScript/JavaScript owns browser integration and presentation glue.
- Android mobile browser is the runtime target; Vercel is the hosting target.
- Development and device verification must be possible from an Android phone plus cloud CI.
- Do not use Godot or Godot/GDevelop-centered candidate recommendations.
- Avoid unapproved paid services, dependencies, production deployments, and scope changes.

Reference device recorded for planning: Infinix SMART 20, Android 16, 720×1576 display, MediaTek Helio G81 Ultimate, 4 GB physical RAM. Exact browser version, GPU capabilities, available memory, and sustained performance remain UNVERIFIED and must be measured on-device.

## 2. Confirmed control decisions

| Area | Decision | Architecture consequence |
|---|---|---|
| Camera | Third-person smooth follow | Camera follows the player position; camera implementation belongs to the rendering/runtime layer. |
| Movement | Left-side virtual joystick; movement relative to camera | Convert joystick input using the camera's horizontal forward/right basis before sending a world-space movement vector to the C++ simulation. |
| Camera input | Right-side drag to orbit | Browser input layer forwards pointer/touch deltas to the camera controller; exact sensitivity and pitch limits require phone tuning. |
| Actions | Custom controls: jump, sprint, interact | Provide distinct touch actions. Interaction is contextual; jump and sprint are movement actions. |
| Graphics | Balanced visual quality and performance | Prefer stable frame pacing, conservative effects, compact assets, and scalable quality settings over maximum effects. |

The following details are recommendations, not confirmed decisions: hold-to-sprint, a contextual interact button that appears only near a valid target, a fixed minimum touch-target size of 44–48 CSS pixels, and a camera collision/obstruction solution. Validate these during the control prototype.

## 3. Proposed runtime architecture

Keep the architecture split into three clear responsibilities. Do not create a generic engine abstraction before a renderer is selected.

### A. C++20 gameplay core (authoritative simulation)

Own:
- Player movement state, movement speed modes, jump state, and gameplay collision.
- Resource nodes, inventory rules, interaction validation, and puzzle state.
- Runestone progression and zone restoration state.
- Creature state machines and gameplay decisions.
- Save-state schema, validation, and deterministic gameplay transitions.

The core must remain renderer-independent and testable natively. It must not call browser APIs or depend on a particular rendering engine.

### B. Selected 3D runtime (renderer and presentation)

Own:
- 3D scene graph, terrain, environment meshes, materials, lighting, particles, and render submission.
- Player model, skeletal animation playback, and visual feedback.
- Third-person follow/orbit camera and camera collision.
- Visual interpolation between simulation snapshots.
- Spatial presentation of interactable objects and creature visuals.

The runtime candidate remains open: raylib + Emscripten, Babylon.js, Three.js, or PlayCanvas. No candidate is selected by this plan.

### C. TypeScript browser shell (platform and touch layer)

Own:
- Application boot, loading/error states, and browser lifecycle.
- Virtual joystick, camera drag, jump, sprint, interact, pause, and settings input.
- HUD, inventory display, objective text, contextual prompts, and diagnostic overlay.
- Safe-area/viewport handling, audio unlock after a user gesture, and local save orchestration.
- WebAssembly module loading and the narrow C ABI boundary.

The final division between renderer-native UI and DOM-based HUD will be decided after the renderer spike. Keep essential HUD content accessible and readable at the phone's display size.

## 4. Input and movement data flow

1. The left virtual joystick produces a normalized 2D input vector with a configurable dead zone.
2. The camera controller exposes its horizontal forward and right directions (ignore camera pitch for ground movement).
3. The input layer combines those basis vectors with the joystick vector and normalizes the result when necessary.
4. The resulting desired world-space movement vector and action states are passed to the C++ core through a small C-compatible API.
5. C++ applies movement rules, jump eligibility, sprint rules, collision, and gameplay state transitions.
6. The renderer receives a compact state snapshot and interpolates visuals for smooth presentation.
7. The follow camera tracks the player; right-side drag changes orbit direction without changing the movement coordinate system.

The C ABI should batch input/update/state transfer where practical. Avoid many tiny JS↔WASM calls and per-frame heap allocations. The exact call shape is a spike decision, not fixed here.

### Touch layout

- Left lower area: virtual joystick.
- Right half: camera drag surface.
- Right lower action cluster: jump and sprint.
- Contextual interact button: appears when a valid interaction target is in range.
- Upper corner: pause/menu.

Respect Android safe areas and portrait/landscape viewport changes. Prevent accidental page scrolling or browser gestures only within the active game surface. Do not block normal browser navigation outside it. Support pointer/touch cancellation and multi-touch without leaving controls stuck.

## 5. Simulation and rendering loop

- Use a bounded fixed-step or otherwise deterministic simulation update in C++ to keep movement and gameplay rules stable across variable rendering frame rates.
- Use renderer-side interpolation for visual smoothness.
- Clamp unusually large elapsed-time values after tab suspension; do not simulate a large burst of catch-up frames on resume.
- Pause or suspend gameplay when the page becomes hidden, then resume through an explicit lifecycle path.
- Keep camera smoothing/render animation separate from authoritative gameplay state.
- Instrument frame time, update time, draw time, WASM heap observations where available, and asset load duration in development builds.

Exact timestep, interpolation behavior, and frame pacing must be selected and measured in the prototype.

## 6. Rendering and asset strategy

- Require a reliable WebGL2 path for the initial browser target if supported by the reference phone; treat WebGPU as optional until actual browser/device support is measured.
- Use glTF 2.0/GLB as the initial 3D asset interchange candidate.
- Load only the active compact zone and its required shared assets; avoid seamless open-world streaming.
- Reuse modular environment pieces and instanced repeated props where the chosen renderer supports them.
- Prefer baked/static lighting and restrained real-time lights; reserve dynamic shadows for the most important nearby objects.
- Use level-of-detail or distance-based simplification for foliage and repeated scenery where justified by profiling.
- Compress geometry and textures only with tools/formats supported by the selected renderer and target browser. Record exact versions and licenses.
- Keep a source asset and license record for every external asset. Original or permissively licensed assets only; no asset enters the release build before license review.

No final polygon counts, texture resolutions, draw-call limits, or memory cap are set yet. Establish those from identical-scene measurements on the phone.

## 7. Performance policy

**Provisional planning target, not a verified capability:** prioritize a stable 30 FPS experience on the reference phone; treat 60 FPS as a stretch target, not a release promise.

Measure on the physical phone:
- Median and p95 frame time over a repeatable 10-minute scene run.
- Startup and first-playable time.
- Downloaded asset and WASM sizes.
- Memory observations before and after the soak.
- Input-to-visible-response feel.
- Thermal/performance degradation over time.
- App switch, resume, and reload behavior.

A CI/headless-browser result is useful for correctness but cannot certify phone graphics performance. If the 30 FPS target is not met, profile before changing architecture; reduce the dominant cost based on evidence.

## 8. Physics and collision

Start with simple custom player movement and static environment collision for the vertical slice. Do not add a full rigid-body engine without a demonstrated gameplay requirement.

After renderer selection, compare engine-native collision against a C++ option such as Jolt only if the slice requires dynamic rigid bodies, complex contacts, or physics-driven puzzles. Rapier JS/WASM and cannon-es remain alternatives with an explicit ownership/integration trade-off; they are not selected.

## 9. Save and browser lifecycle

- C++ defines and validates the versioned gameplay save state.
- TypeScript/browser storage owns persistence operations.
- Use browser-local persistence for v1; no accounts, cloud saves, or network gameplay.
- Save after meaningful progression and before/at safe lifecycle transitions where possible.
- Treat page-hidden/page-hide events as best-effort save opportunities, not guaranteed shutdown hooks.
- On load, validate schema/version and recover safely from malformed or incomplete data.
- Export/import UX remains an open design decision.
- Resume must not apply a large simulation time jump after the browser was backgrounded.

## 10. Renderer evaluation gate

Do not select the engine by popularity or desktop screenshots. After the existing phone runtime gate passes, build the same small scene in each viable candidate:
- One animated third-person character.
- Compact woodland terrain and a small set of modular props.
- Approximately 100 repeated/instanced environment props.
- One restrained particle effect and representative lighting.
- Virtual joystick, camera drag, jump, sprint, and interact.
- C++ gameplay core connected through the proposed narrow boundary.

Hard gates:
1. Clean cloud build from the repository.
2. Actual execution on the reference Android phone.
3. No desktop-only development or export step.
4. Compatible licensing for intended distribution.
5. No unapproved paid service.

Only candidates passing every hard gate receive weighted comparison. Proposed metrics and weights remain in `docs/SPIKE-PLAN.md`; weights require user approval before the comparison spike. Record candidate versions, build sizes, p95 frame time, 10-minute memory observations, input feel, iteration friction, and C++ integration cost.

## 11. Planned implementation gates

1. **Gate 1 device verification:** finish testing the current WASM/browser build on the phone, including load, controls, save/reload, app switching, and diagnostic capture.
2. **Gate 2 renderer evaluation:** only after Gate 1 passes, run the identical-scene renderer spike and recommend one stack.
3. **Gate 3 3D foundation:** implement one compact scene, player controller, camera, and confirmed touch controls.
4. **Gate 4 vertical-slice gameplay:** connect the C++ systems to 3D interactions, gathering, one puzzle, and runestone restoration.
5. **Gate 5 content and polish:** creature behavior, environment restoration effects, audio, HUD refinement, and the remaining slice content.
6. **Gate 6 optimization and release candidate:** device profiling, lifecycle/save verification, accessibility, asset/license audit, and release checklist.

Each gate ends with evidence, known gaps, and an explicit user decision. No implementation begins merely because a plan section is complete.

## 12. Open decisions

- Renderer and exact pinned version.
- Exact C++↔renderer bridge call shape after measurement.
- Camera distance, sensitivity, pitch limits, collision, and auto-recenter behavior.
- Joystick dead zone, response curve, and sprint hold/toggle behavior.
- Jump tuning and whether any stamina constraint exists; no stamina mechanic is assumed.
- Physics/collision implementation beyond simple static collision.
- DOM HUD versus renderer-native UI.
- Exact device performance, memory, download, and asset budgets.
- Asset authoring/compression tools and their phone usability.
- Save export/import UX and PWA/offline support.
- Commercial distribution intent and corresponding license/hosting review.

## 13. Research references

The existing `docs/RESEARCH-REGISTER.md` records the candidate review and evidence gaps. The following are research leads, not a claim of on-device validation. Access date recorded in that register: 2026-12-21.

- Emscripten CMake support — https://emscripten.org/docs/compiling/CMake.html — **Reviewed**.
- Emscripten Modularized Output — https://emscripten.org/docs/compiling/Modularized-Output.html — **Reviewed**.
- Babylon.js specifications — https://www.babylonjs.com/specifications/ — **Reviewed**.
- Three.js GLTFLoader — https://threejs.org/docs/pages/GLTFLoader.html — **Reviewed**.
- PlayCanvas Engine manual — https://developer.playcanvas.com/user-manual/engine/ — **Reviewed**.
- raylib project and Emscripten support — https://www.raylib.com/ and https://github.com/raysan5/raylib — **Reviewed**.
- AI-Game-Dev-Skill project planning — https://github.com/yzaeofficial/AI-Game-Dev-Skill/blob/main/docs/PROJECT-PLANNING.md — **Reviewed**.
- AI-Game-Dev-Skill debugging skill — https://github.com/yzaeofficial/AI-Game-Dev-Skill/blob/main/skills/debugging/SKILL.md — **Reviewed**.

Exact engine/tool versions, dependency licenses, browser compatibility, and phone performance must be rechecked and pinned before implementation.


## Gate 3 implementation note — 2026-12-22

A Babylon.js 9.40.0 prototype is being used to validate the browser-native 3D path. This is not a final renderer selection. The current feature branch keeps the C++20 gameplay core and its narrow WebAssembly API, with TypeScript owning browser input, HUD, camera orchestration, and Babylon.js scene presentation.

The first vertical slice uses procedural placeholder geometry so the runtime and controls can be exercised without unreviewed third-party art. The scene includes a compact forest, simple static obstacle blockers, a procedural traveler, follow/orbit camera, camera-relative virtual joystick, sprint, jump presentation, contextual interactions, the existing gather/puzzle/runestone loop, local save, and pause/resume.

**Known limitations:** final character/animation assets are not included; jump is a presentation-only hop; static collision is approximate; runestone restoration currently changes its light rather than transforming the full grove; the target phone's frame time, memory, thermal behavior, and touch feel remain UNVERIFIED.

The build is pinned to `@babylonjs/core@9.40.0` and `esbuild@0.28.2`. Production builds bundle the npm package locally; Babylon's public CDN is not used for the shipped runtime.
