# WILDRUNE

A compact third-person fantasy exploration game for Android browsers.

## Current milestone

**Gate 3 — first Babylon.js 3D vertical slice in progress.** The current feature branch replaces the schematic map as the primary browser view with a real-time 3D forest scene and mobile third-person controls.

Branch: `feature/gate-3-babylon-vertical-slice`

## Current 3D prototype scope

- Procedural stylized forest, trees, rocks, path, ruins, glyph console, runestone, and woodland spirit.
- Procedural placeholder traveler with simple walk/run animation.
- Smooth third-person follow camera and right-side camera drag.
- Left virtual joystick with camera-relative movement.
- Sprint, jump, contextual interaction, pause, and local save.
- Existing C++20 gameplay rules through WebAssembly: gathering, glyph puzzle, runestone restoration, and progression.
- Basic obstacle blocking and a live FPS readout.

This is an early 3D vertical slice, not the finished game. The character and environment are procedural prototype assets. Final GLB assets, refined animation, audio, multiple zones, and polish are still future work.

## Technology candidate

- C++20 gameplay core compiled to WebAssembly with Emscripten 7.0.5.
- TypeScript browser layer.
- Babylon.js `@babylonjs/core` 9.40.0 (Apache-2.0), currently used as the 3D prototype renderer.
- esbuild 0.28.2 for browser bundling.
- GitHub Actions for native tests, WASM build, TypeScript checks, bundling, and smoke tests.
- Vercel for protected preview hosting.

Babylon.js is still a prototype candidate pending target-phone verification. Do not interpret CI success as proof of Android GPU performance.

## Build and test

The CI workflow installs the pinned browser packages and performs:
1. Native C++20 build and CTest.
2. Emscripten WebAssembly build.
3. Strict TypeScript compilation of the 3D runtime.
4. esbuild browser bundle.
5. Node WebAssembly gameplay smoke test.
6. Browser artifact upload.

The existing native build commands remain:

```sh
cmake -S . -B build/native -DCMAKE_BUILD_TYPE=Release
cmake --build build/native --parallel
ctest --test-dir build/native --output-on-failure
```

## Project documents

- [Project status](docs/STATUS.md)
- [Decisions](docs/DECISIONS.md)
- [Game design](docs/GAME-DESIGN.md)
- [Technical plan](docs/TECHNICAL-PLAN.md)
- [Research register](docs/RESEARCH-REGISTER.md)
- [Phone workflow](docs/PHONE-WORKFLOW.md)
- [Spike plan](docs/SPIKE-PLAN.md)

## Current limitations

- The 3D scene and traveler use procedural placeholder geometry, not final art assets.
- Jump is currently a visual hop; it is not yet a full physics/platforming system.
- Collision is limited to the prototype's simple static blockers and world bounds.
- Environmental restoration currently emphasizes the runestone glow; the full zone transformation is not implemented.
- Android browser support, touch feel, memory, sustained frame time, and thermal behavior remain unverified on the reference phone.
- The current Gate 3 feature branch is not merged to main and has not been deployed.
