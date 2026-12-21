# WILDRUNE

A compact fantasy exploration game for Android browsers.

## Current milestone

**Gate 1 CI sub-gate — passed.** Native tests, Emscripten build, TypeScript compilation, and the Node WebAssembly smoke test pass. The Android phone test and 3D renderer selection remain open. See the [successful GitHub Actions run](https://github.com/yzaeofficial/wild-rune/actions/runs/50836570880).

Implemented in this milestone:
- C++20 player movement and world bounds.
- Three gatherable resource nodes.
- Ordered glyph puzzle.
- Runestone restoration with resource requirements.
- A calm, avoidable woodland spirit state.
- Versioned browser-local save and resume.
- Temporary schematic map and touch controls for testing the gameplay loop.
- Native CTest and WebAssembly/Node smoke tests.

The map is a temporary test interface. It is not the final third-person 3D renderer. The renderer remains an open decision until the toolchain and Android browser are tested.

## Build and test the native core

Requirements: CMake 3.20+ and a C++20 compiler.

```sh
cmake -S . -B build/native -DCMAKE_BUILD_TYPE=Release
cmake --build build/native --parallel
ctest --test-dir build/native --output-on-failure
```

## Build the WebAssembly module

Requirements: Emscripten SDK 7.0.5 and CMake.

```sh
emcmake cmake -S . -B build/wasm -DCMAKE_BUILD_TYPE=Release
cmake --build build/wasm --parallel
```

This produces `wildrune.js` and `wildrune.wasm` in `build/wasm`.

## Build the browser test shell

Requirements: Node.js 26.13.0 and TypeScript 7.1.2.

```sh
npm install --global typescript@7.1.2
mkdir -p build/site
tsc --strict --target ES2022 --module ES2022 --moduleResolution bundler --rootDir web/src --outDir build/site web/src/main.ts web/src/wildrune.d.ts
cp web/index.html web/styles.css build/site/
cp build/wasm/wildrune.js build/wasm/wildrune.wasm build/site/
```

Serve `build/site` over HTTP(S) from a static web server. WebAssembly should not be tested by opening the HTML file directly from the local file system.

## Automated CI

GitHub Actions runs native tests, builds the WebAssembly module, compiles the TypeScript shell, runs the Node smoke test, and uploads the browser build artifact.

## Project documents

- [Project status](docs/STATUS.md)
- [Decisions](docs/DECISIONS.md)
- [Game design](docs/GAME-DESIGN.md)
- [Research register](docs/RESEARCH-REGISTER.md)
- [Phone workflow](docs/PHONE-WORKFLOW.md)
- [Spike plan](docs/SPIKE-PLAN.md)

## Current limitations

- No 3D rendering engine has been selected.
- No final character, animation, 3D environment, audio, or second/third zone is included.
- Android browser support, input feel, saving after browser termination, memory, and frame time remain unverified on the target phone.
- No Vercel project or deployment has been created.
