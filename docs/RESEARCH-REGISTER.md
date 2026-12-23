# WILDRUNE Research Register

**Reviewed:** 2026-12-21  
**Gate:** 0 — desktop-free planning and research only  
**Status labels:** Lead, Reviewed, Cross-checked, Experimented, Verified, Blocked, UNVERIFIED.

A source is **Reviewed** when its official documentation or repository was inspected. It is not a claim that the candidate works on the reference phone. No candidate has been Experimented or Verified for WILDRUNE.

## 1. Candidate comparison

| Candidate | Current status | What the source supports | Recommendation / unresolved risk |
|---|---|---|---|
| raylib + Emscripten | Reviewed | raylib describes HTML5/WebAssembly support, 3D models, skeletal animation, audio, and OpenGL ES; it is a C library and not a full editor/engine. | Keep as a serious C++-first renderer candidate. Test browser touch, asset pipeline, rendering feature completeness, and phone runtime. |
| Babylon.js | Reviewed | Official specifications list WebGL 1/2 and WebGPU, scene graph, animation, audio, GUI, particles, compressed textures, and skeleton support. | Strong feature-complete web-renderer candidate. C++20 remains a separate simulation core; measure bridge and mobile cost. |
| Three.js | Reviewed | Official GLTFLoader supports glTF 2.0, Draco, meshopt, Basis/KTX2-related extension, GPU instancing, and animation-compatible glTF loading. | Flexible and widely used library, but more game systems and tooling must be assembled. Measure total integration/maintenance effort rather than library size alone. |
| PlayCanvas Engine | Reviewed | Official docs describe WebGPU request with WebGL2 fallback; official browser page documents browser support and engine version-specific WebGPU support. | Strong candidate for a compact browser game. Confirm editor independence, animation and physics choices, bundle size, and Android behavior. |
| Magnum | Reviewed | Official build guide documents Emscripten/WebAssembly cross-compilation and CMake toolchains. It is a C++ graphics/application framework, not a turnkey game engine. | Research only. C++ alignment is attractive, but full gameplay, input, asset, UI, and debug tooling burden may be too high for a solo phone-only project. |
| bgfx | Reviewed | Official repository describes a graphics abstraction library with WebGL2 and Wasm/Emscripten platforms. | Research only. Powerful but low-level; large renderer/framework burden and limited phone-only authoring ergonomics. |
| SDL3 | Reviewed | Official SDL3 Emscripten guide describes browser/WebAssembly support and platform adaptations. SDL3 is a low-level multimedia library, not a complete 3D engine. | Useful for input/audio/platform layer if raylib is unsuitable. It does not solve 3D scene, animation, asset, or game-editor needs by itself. |

### Engine options and recommendation

**Provisional shortlist for Gate 2:** raylib, Babylon.js, Three.js, PlayCanvas. Magnum and bgfx remain research-only. SDL3 is a platform/multimedia candidate, not a direct full-engine competitor.

**No engine recommendation is final.** The first blocker is Gate 1: prove a minimal C++20-to-WASM build and load on the actual phone. Only after that passes may identical scene spikes compare renderers.

### Stronger/adjacent candidates discovered

- **No additional full engine added yet.** The reviewed options already cover C++-first rendering and JavaScript/TypeScript-first web rendering.
- **Rapier** is an adjacent physics candidate, not a renderer. Its JavaScript package is a WebAssembly module loaded asynchronously. This would place physics outside the C++ core unless integrated through another route; that boundary conflict needs an explicit decision.
- **Jolt Physics** is an adjacent C++ physics candidate. Its repository includes an Emscripten CI build. Its size, feature subset, runtime overhead, and phone suitability remain untested.
- **cannon-es** is a lightweight JavaScript 3D physics engine. It is less aligned with the fixed C++20 simulation boundary and should remain a fallback only if a clear integration advantage is demonstrated.
- **Engine-native physics** cannot be compared until an engine is selected and its exact version, runtime, and license are pinned.

## 2. Toolchain and integration

| Area | Status | Evidence / finding | Open question |
|---|---|---|---|
| C++20 → WebAssembly | Reviewed | Emscripten is a C/C++ to WebAssembly toolchain. | Can the pinned toolchain compile the smallest project in clean cloud CI and run on the reference phone? |
| CMake + Emscripten | Reviewed | Official docs show `emcmake cmake` and a separate build directory for the WASM target. | Verify CMake, emsdk, Node, and CI runner versions together. |
| Modularized WASM output | Reviewed | Emscripten documents `MODULARIZE` output to isolate module state. | Select exact output format and test asynchronous initialization/error handling. |
| JS ↔ WASM boundary | Lead | Plain exported C functions and typed-array memory views are candidate approaches; embind is a candidate to measure, not a default. | Benchmark call overhead and allocation behavior in Spike 1/3. |
| TypeScript web shell | Lead | Proposed responsibilities: boot, loading, input, UI, lifecycle, save orchestration, and browser APIs. | Confirm ownership split after toolchain spike. |
| C++ native tests | Reviewed | Process reference CMake example uses C++20, `-Wall -Wextra -Wpedantic -Wconversion -Wshadow`, CTest, and a separate test executable. | Reproduce in CI before adopting. |
| Browser smoke tests | Reviewed | Playwright supports browser automation and emulation; its Android automation requires ADB and has experimental limitations. | Cloud CI can run headless browser tests, but those do not replace the phone checklist. |

## 3. Physics candidates

| Candidate | Status | Source evidence | Main concern |
|---|---|---|---|
| Rapier JS/WASM | Reviewed | Rapier JS guide identifies the package as a WASM module and demonstrates asynchronous loading. | Rust-origin WASM physics in JS layer conflicts with C++20 owning simulation unless boundary is approved. |
| cannon-es | Reviewed | Project package metadata identifies a JavaScript 3D physics engine and MIT license; docs describe fixed-step simulation. | Pure JS implementation may add work to the main thread and moves physics out of C++. |
| Jolt | Reviewed | C++ physics project is MIT-licensed; repository workflow builds Emscripten target and runs tests with Node. | This proves a project CI build path exists, not that a trimmed game runtime performs well on Android browser. |
| Engine-native | Lead | Depends on selected renderer and version. | Avoid adding an engine-specific physics dependency before engine selection. |

**Provisional recommendation:** Start with simple custom character movement and static collision for the slice. Do not add a full rigid-body engine unless a puzzle or creature behavior needs it. If advanced physics becomes necessary, compare Jolt against engine-native physics after the core WASM gate.

## 4. Phone-only workflow candidates

| Step | Phone-usable tool | Status | Notes |
|---|---|---|---|
| Edit docs/source | GitHub mobile app or GitHub website in Android browser | Lead / UNVERIFIED | Suitable for small edits; test editing multiple files and resolving diffs on the actual phone. |
| Cloud build | GitHub Actions | Reviewed | Public standard GitHub-hosted runner use is documented as free. Private-repo usage draws from plan quotas and may incur charges beyond included usage. |
| Native C++ tests | CMake + CTest in GitHub Actions | Lead | The process repo has an example CMake/CTest layout; WILDRUNE CI is not configured or tested. |
| WASM build | Pinned Emscripten SDK in GitHub Actions | Reviewed / UNVERIFIED | Emscripten documents CMake integration; no WILDRUNE build yet. |
| Headless browser test | Playwright in GitHub Actions | Reviewed / UNVERIFIED | Good for smoke tests; not device-performance evidence. |
| Actual phone test | Android Chrome + game debug overlay + copied logs/screenshots | Lead / UNVERIFIED | No desktop DevTools assumed. Need a copyable diagnostic panel and downloadable test logs. |
| Asset creation | Blockbench Web or a phone-accessible browser modeller; style board in Google Slides | Lead / UNVERIFIED | Test touch usability, GLB export, licensing, and file transfer before adopting. Avoid paid tools until approved. |
| Asset compression | CI command-line tools such as gltf-transform/meshoptimizer or gltfpack | Lead / UNVERIFIED | Verify exact versions, licenses, and cloud workflow before adding. |
| Preview | Vercel Preview Deployment from a feature branch/PR | Reviewed / UNVERIFIED | Vercel docs describe branch/PR previews, but warn the first deployment of a new project is production. Do not initialize/deploy until a safe setup is confirmed. |
| Release | Vercel production deployment after explicit user approval | Reviewed | No deployment created. Confirm Hobby/Pro terms and commercial use before distribution. |

## 5. Risks, mitigations, and retirement tests

| Risk | Mitigation | Test that retires the risk |
|---|---|---|
| C++20 toolchain fails or build is too complex | Keep first program tiny; pin SDK and Node; clean clone | Gate 1 Spike 1 clean CI build and phone load, with CI URL, build time, artifact sizes, load time, and console output |
| Browser cannot load required WASM or memory configuration | Use modularized output; record MIME, fetch, memory, and initialization errors | Gate 1 phone load and repeat after cache clear |
| Reference phone lacks required WebGL2 features | WebGL2 is baseline candidate; use conservative fallback and capability detection | Gate 1 capability report from the actual browser |
| Rendering engine too heavy | Compact zones, limited real-time shadows, instancing, compressed assets, adaptive render scale | Gate 2 identical scene plus 10-minute phone soak |
| C++/JS boundary too expensive | Narrow C ABI, typed arrays, batched state, avoid per-frame allocations | Gate 1 and Gate 2 compare call patterns and frame-time impact |
| Touch controls conflict with browser gestures | Full-screen game surface, safe-area layout, controlled touch-action rules | Gate 1 touch/orientation/zoom/refresh tests |
| App switching or browser kill loses progress | Versioned local save, interruption-safe writes, save points, export/import | Gate 1 save/reload test after app switch and browser termination |
| Audio fails before interaction | Start/resume audio only after explicit user gesture | Gate 1 first-tap audio test |
| CI minutes or hosting incurs unexpected cost | Confirm repo visibility and account plan; set usage alerts/limits where available | Review GitHub Actions usage and Vercel plan before enabling workflows/project |
| Vercel first deployment becomes production | Do not create project until deployment policy is confirmed; use explicit preview strategy | Verify first-deployment behavior and safe project configuration before any deploy |
| Asset license blocks distribution | CC0 or clearly compatible license; retain exact asset source and attribution | License review for each asset before merge |
| Phone cannot create/export assets | Test a browser-based modeller and simple GLB round-trip before adopting | Export/import GLB on the phone and load in the browser |
| Game scope grows beyond solo capacity | One zone, one puzzle, one creature behavior in slice; cut non-essential systems | Vertical-slice review against acceptance criteria |

## 6. Sources

All sources below were accessed 2026-12-21. "Reviewed" means the source was opened or inspected; exact dependency versions must still be pinned at implementation time.

1. **Emscripten — CMake support** (official docs; page currently identifies a development documentation build, not a pinned SDK version): https://emscripten.org/docs/compiling/CMake.html — **Reviewed**.
2. **Emscripten — Modularized Output** (official docs; development documentation build): https://emscripten.org/docs/compiling/Modularized-Output.html — **Reviewed**.
3. **raylib — Official project site** (current project page; no release tag pinned here): https://www.raylib.com/ — **Reviewed**.
4. **raylib — Official GitHub repository and README**: https://github.com/raysan5/raylib — **Reviewed**.
5. **Babylon.js — Specifications** (official feature list; exact package version not selected): https://www.babylonjs.com/specifications/ — **Reviewed**.
6. **Babylon.js — License** (repository license file; Apache-2.0): https://github.com/BabylonJS/Babylon.js/blob/master/license.md — **Reviewed**.
7. **Three.js — GLTFLoader documentation** (current docs; package revision not selected): https://threejs.org/docs/pages/GLTFLoader.html — **Reviewed**.
8. **Three.js — Repository/license** (MIT license visible in repository): https://github.com/mrdoob/three.js — **Reviewed**.
9. **PlayCanvas — Engine manual** (official documentation; exact package version not selected): https://developer.playcanvas.com/user-manual/engine/ — **Reviewed**.
10. **PlayCanvas — Supported browsers** (official documentation; includes version-specific WebGPU support): https://developer.playcanvas.com/user-manual/engine/supported-browsers/ — **Reviewed**.
11. **Magnum — Downloading and building** (official C++ docs; Emscripten toolchain section): https://doc.magnum.graphics/magnum/building.html — **Reviewed**.
12. **bgfx — Overview** (official repository docs; BSD-2-Clause, WebGL2, Wasm/Emscripten platform list): https://github.com/bkaradzic/bgfx/blob/master/docs/overview.rst — **Reviewed**.
13. **SDL3 — Emscripten guide** (official SDL wiki): https://wiki.libsdl.org/SDL3/README-emscripten — **Reviewed**.
14. **Rapier — JavaScript getting started** (official guide, currently labels JS guide 0.21): https://rapier.rs/docs/user_guides/javascript/getting_started_js/ — **Reviewed**.
15. **cannon-es — package metadata** (repository package.json, currently reports 0.20.0 and MIT): https://github.com/pmndrs/cannon-es/blob/master/package.json — **Reviewed**.
16. **Jolt Physics — repository** (MIT license and C++ project): https://github.com/jrouwe/JoltPhysics — **Reviewed**.
17. **Jolt Physics — Emscripten build workflow** (repository workflow): https://github.com/jrouwe/JoltPhysics/blob/master/.github/workflows/build.yml — **Reviewed**.
18. **Playwright — Android API** (official docs; experimental and ADB-dependent): https://playwright.dev/docs/api/class-android — **Reviewed**.
19. **Playwright — Device emulation** (official docs): https://playwright.dev/docs/emulation — **Reviewed**.
20. **GitHub Actions — Billing and usage** (official docs): https://docs.github.com/en/actions/concepts/billing-and-usage — **Reviewed**.
21. **Vercel — Deploying Git repositories** (official docs): https://vercel.com/docs/git — **Reviewed**.
22. **Vercel — Deployment environments** (official docs): https://vercel.com/docs/deployments/environments — **Reviewed**.
23. **Vercel — Pricing** (official pricing page; plans and prices can change): https://vercel.com/pricing — **Reviewed**.
24. **AI-Game-Dev-Skill — Project Planning** (user's process repository): https://github.com/yzaeofficial/AI-Game-Dev-Skill/blob/main/docs/PROJECT-PLANNING.md — **Reviewed**.
25. **AI-Game-Dev-Skill — Debugging Skill v1.0.0**: https://github.com/yzaeofficial/AI-Game-Dev-Skill/blob/main/skills/debugging/SKILL.md — **Reviewed**.
26. **AI-Game-Dev-Skill — C++ grid-game CMake example**: https://github.com/yzaeofficial/AI-Game-Dev-Skill/blob/main/examples/cpp/grid-game/CMakeLists.txt — **Reviewed**.

## 7. Evidence gaps

- No exact stable versions have been pinned for the engine candidates, Emscripten, Node, CMake, Playwright, or asset tools.
- No license audit has been completed for every transitive dependency.
- No candidate has been built, benchmarked, or tested on the Infinix phone.
- No current phone browser version, WebGL extension list, GPU details, or real free-memory measurement has been captured.
- No commercial distribution or Vercel terms decision has been made.
