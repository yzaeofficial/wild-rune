# WILDRUNE Project Status

**Updated:** 2026-12-21  
**Phase:** Gate 1 — core implementation and toolchain verification  
**Gate:** 1 / Spike 1 — implementation committed to the working branch; CI result pending  
**Branch:** `planning/gate-0-docs`

## Repository and implementation state

- **Reviewed:** The repository is public and its default branch is `main`.
- **Reviewed:** Planning documents were created on this branch before implementation.
- **Implemented:** A renderer-independent C++20 gameplay core exists in `engine/`.
- **Implemented:** A narrow C ABI is provided for a WebAssembly build.
- **Implemented:** A browser TypeScript shell demonstrates the first-zone resource, puzzle, runestone, save, pause, and touch-control loop.
- **Implemented:** Native CTest coverage and a Node WebAssembly smoke test are included.
- **Implemented:** GitHub Actions builds the native core, builds the Emscripten target, compiles the browser shell, runs both test layers, and uploads the static browser build.
- **Not implemented:** A 3D renderer, final third-person camera, character model/animation, production art/audio, or additional zones.
- **Not configured:** Vercel project, preview deployment, or production deployment.

## Current implementation boundary

The browser map is a temporary schematic test interface used to exercise the gameplay core. It is not a substitute for the planned third-person 3D game. The rendering engine remains unselected because the reference phone's browser capabilities and runtime performance have not been tested.

The C++ core currently contains bounded movement, three resource nodes, a three-step glyph sequence, runestone restoration requirements, a calm avoidable spirit behavior, and validated save-state loading.

## Build and test status

- **Implemented:** Native CMake/CTest target.
- **Implemented:** Emscripten CMake target producing modularized JavaScript and WebAssembly.
- **Implemented:** TypeScript compilation and Node-based WASM smoke test in GitHub Actions.
- **Queued / not yet verified:** First Gate 1 CI run for the implementation branch.
- **UNVERIFIED:** Successful clean CI build until a completed green workflow run is inspected.
- **UNVERIFIED:** Actual WebAssembly loading and touch interaction on the Infinix SMART 20.
- **UNVERIFIED:** Browser termination/relaunch persistence, WebGL2/WebGPU capabilities, memory, frame time, and thermal behavior.
- **UNVERIFIED:** Final rendering engine and asset pipeline.

## Current assumptions

- **[ASSUMPTION]** Solo developer; builds and automated tests run in cloud CI, with the phone used for actual runtime validation.
- **[ASSUMPTION]** Chrome for Android is the first reference browser; exact browser version must be recorded during the phone test.
- **[ASSUMPTION]** First-zone creature behavior remains non-hostile and avoidable. No combat is required for this milestone.
- **[ASSUMPTION]** Keep the core gameplay rules engine-independent until the renderer spike.

## Open decisions and risks

1. Rendering engine and rendering ownership.
2. Actual phone browser version, WebGL2/WebGPU capability, memory, and sustained frame time.
3. Camera feel and final third-person control scheme.
4. Physics approach beyond simple movement/world bounds.
5. Final visual asset pipeline and license audit.
6. Whether to create a safe Vercel preview setup. No deployment is authorized.
7. Commercial distribution intent and its implications for assets and hosting terms.

## Next step

Inspect the Gate 1 CI result. Fix only evidence-backed failures. If the clean build and tests pass, prepare the phone test instructions and collect a screenshot or log from Android Chrome. Do not select or implement a 3D renderer until the browser/runtime evidence is available and the user approves the renderer spike.

## Evidence links

- Repository: https://github.com/yzaeofficial/wild-rune
- Planning process reference: https://github.com/yzaeofficial/AI-Game-Dev-Skill
- Emscripten CMake support: https://emscripten.org/docs/compiling/CMake.html
- Emscripten modularized output: https://emscripten.org/docs/compiling/Modularized-Output.html
- GitHub Actions billing: https://docs.github.com/en/actions/concepts/billing-and-usage
- Vercel deployment environments: https://vercel.com/docs/deployments/environments
