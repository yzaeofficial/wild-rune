# WILDRUNE Project Status

**Updated:** 2026-12-21  
**Phase:** Gate 1 — gameplay core and toolchain validation  
**Gate:** CI sub-gate passed; Android device validation pending  
**Branch:** `planning/gate-0-docs`

## Repository and implementation state

- **Reviewed:** The repository is public and its default branch is `main`.
- **Implemented:** Renderer-independent C++20 gameplay core in `engine/`.
- **Implemented:** Narrow C-compatible WebAssembly API.
- **Implemented:** TypeScript browser harness for the first-zone loop: movement, gathering, glyph puzzle, runestone restoration, pause/resume, and local versioned save.
- **Implemented:** Native CTest progression/edge-case coverage and Node-based WASM smoke test.
- **Implemented:** GitHub Actions pipeline for native build/tests, Emscripten build, TypeScript compilation, WASM smoke test, and browser artifact upload.
- **Not implemented:** Final third-person renderer, character model/animation, production art/audio, or additional zones.
- **Not configured:** Vercel project, preview deployment, or production deployment.

## Verified CI evidence

- **Verified:** GitHub Actions run #21 completed successfully on commit `3efe2d9823dc3fb0ebdcc664fb828d8cc8582544`.
- **Verified:** Native C++20 core compiled.
- **Verified:** CTest completed with 1/1 tests passing.
- **Verified:** Emscripten SDK 7.0.5 compiled the WebAssembly module.
- **Verified:** TypeScript 7.1.2 compiled in strict mode.
- **Verified:** Node-based WebAssembly smoke test completed the gather → puzzle → restore → save/load flow.
- **Verified:** Browser build artifact `wildrune-browser-build` uploaded successfully; reported archive size 20,169 bytes.
- **Recorded tool versions:** CMake 3.31.6, Emscripten 7.0.5, Node.js 26.13.0. The TypeScript compiler is pinned to 7.1.2 in the workflow.

The first automated attempts exposed two defects, both corrected before the successful run:
1. A solved puzzle retained step value 3, which made a valid save fail validation. The solved state now resets its partial-step counter to 0.
2. The TypeScript declaration did not resolve the generated WASM module import. It is now a direct module declaration.

Workflow run: https://github.com/yzaeofficial/wild-rune/actions/runs/50836570880

## Current implementation boundary

The browser map is a temporary schematic test interface used to exercise the gameplay core. It is not the planned third-person 3D game. The rendering engine remains unselected because the target phone's browser graphics capabilities and sustained runtime performance have not been measured.

The C++ core currently contains bounded movement, three resource nodes, a three-step glyph sequence, runestone restoration requirements, a calm avoidable spirit behavior, and validated save-state loading.

## Not yet verified

- **UNVERIFIED:** Actual WebAssembly loading in Android Chrome on the Infinix SMART 20.
- **UNVERIFIED:** Touch movement and eventual third-person camera feel on the target phone.
- **UNVERIFIED:** Browser termination/relaunch persistence on the physical device.
- **UNVERIFIED:** WebGL2/WebGPU capability, memory, frame time, and thermal behavior.
- **UNVERIFIED:** Final renderer and asset pipeline.
- **UNVERIFIED:** Commercial asset/license audit.

## Next step

Provide a safe preview URL for the browser artifact and perform the Gate 1 phone checklist with screenshot/log evidence. The current host plan is Vercel, but the first-deployment production risk means no project has been initialized. Choose an approved preview-hosting route before creating any deployment. After phone runtime checks pass, prepare the renderer comparison for approval; do not select a 3D engine silently.

## Evidence links

- Repository: https://github.com/yzaeofficial/wild-rune
- Draft PR: https://github.com/yzaeofficial/wild-rune/pull/1
- Successful CI run: https://github.com/yzaeofficial/wild-rune/actions/runs/50836570880
- Planning process reference: https://github.com/yzaeofficial/AI-Game-Dev-Skill
- Emscripten CMake support: https://emscripten.org/docs/compiling/CMake.html
- Emscripten modularized output: https://emscripten.org/docs/compiling/Modularized-Output.html
