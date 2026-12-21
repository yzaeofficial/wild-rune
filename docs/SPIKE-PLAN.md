# WILDRUNE Spike Plan

**Updated:** 2026-12-21  
**Status:** Gate 1 CI/toolchain portion passed; actual phone runtime test pending.

## Gate 1 — Toolchain and phone runtime

### Spike 1: C++20 to WebAssembly to TypeScript shell

**Purpose:** Prove the fixed C++20 core builds in clean cloud CI, passes native tests, exports as WebAssembly, and can be called through a typed browser shell.

**Implemented:**
- C++20 gameplay core with bounded movement, resource gathering, puzzle progression, runestone restoration, spirit behavior, and save-state validation.
- Narrow C-compatible API exported to WebAssembly.
- TypeScript browser harness with temporary schematic map, touch-direction controls, inventory, objective feedback, glyph input, pause/resume, and local save.
- Native CTest progression and edge-case tests.
- Node WebAssembly smoke test for the complete core loop and save/load.
- GitHub Actions build, test, and artifact-upload workflow.

**Verified cloud CI evidence:**
- Commit: `3efe2d9823dc3fb0ebdcc664fb828d8cc8582544`.
- Successful PR workflow run #21: https://github.com/yzaeofficial/wild-rune/actions/runs/50836570880
- CMake 3.31.6.
- Emscripten SDK 7.0.5.
- Node.js 26.13.0.
- TypeScript 7.1.2.
- Native CTest: 1/1 passed.
- WASM build: passed.
- Strict TypeScript compilation: passed.
- Node WASM smoke test: passed.
- Artifact `wildrune-browser-build` uploaded (20,169 bytes reported by Actions).

**CI sub-gate:** Passed.

**Remaining device pass criteria:**
1. Load the browser build on the actual Android phone through a safe HTTPS preview.
2. Confirm the WASM module initializes and the status indicator shows the core is connected.
3. Exercise touch movement, gather nodes, puzzle, and runestone restoration.
4. Pause/resume, switch apps, reload, and test save persistence.
5. Capture browser version, any errors, and at least one screenshot or copied log.

The overall Spike 1 is not fully passed until device evidence exists. The schematic map is not final 3D gameplay.

### Spike 2: Android browser capability and lifecycle

Run after a preview build is reachable on the phone.

Record:
- Browser name/version, OS version, screen size, and device pixel ratio.
- WebAssembly initialization and network/MIME errors.
- WebGL2 context creation and relevant extensions.
- WebGPU availability only as a recorded capability, not an assumed requirement.
- Touch movement, eventual camera drag feasibility, and safe-area layout.
- App switch and return; visibility pause/resume.
- Save, close/terminate browser, relaunch, and reload.
- Portrait/landscape behavior.
- Audio initialization after the first user gesture.
- Console errors, frame-time samples, and exposed memory observations.

**Pass:** each behavior works or has a documented fallback; screenshots/logs accompany each result. Unmeasurable capabilities remain UNVERIFIED.

## Gate 2 — Renderer and asset spikes

Start only after Gate 1 phone runtime checks pass and the user approves Gate 2.

### Spike 3: Same scene across viable candidates

Candidates: raylib + Emscripten, Babylon.js, Three.js, PlayCanvas.

Build the same small scene:
- Lit third-person character with skeletal animation.
- Compact woodland terrain.
- Approximately 100 instanced props.
- One particle effect.
- Touch movement and camera drag.
- Save/reload.
- One JS-to-WASM call per frame where that architecture uses the bridge.

**Hard pass/fail gates:**
1. Builds from a clean CI clone.
2. Runs on the actual phone.
3. Requires no desktop-only step.
4. Uses a license compatible with intended distribution.
5. Requires no unapproved paid service.

Candidates failing a hard gate are excluded from weighted scoring.

### Proposed scoring weights — approval required before Spike 3

| Metric | Weight |
|---|---:|
| Phone p95 frame time | 25% |
| Memory after 10 minutes | 15% |
| Input feel | 15% |
| First-playable download size | 10% |
| Iteration speed from phone/cloud workflow | 10% |
| Debugging and profiling support | 10% |
| C++20 integration cost | 10% |
| Maintenance and version stability | 5% |
| **Total** | **100%** |

Measure with identical scene, device, browser, and test duration. Do not use CI software-rendering performance as phone performance evidence.

### Spike 4: GLB asset path

- Create/export one simple original GLB.
- Compress with meshopt first; compare Draco only if measured results justify it.
- Load on the phone.
- Record original/compressed size, decode time, load time, and visual correctness.
- Test KTX2 only if renderer and phone capability evidence justify it.
- Record exact tool versions and license notices.

## Final Gate 2 decision

Recommend one renderer with confidence level, phone measurements, unresolved risks, and evidence that could change the recommendation. The user approves or rejects the stack before full third-person implementation.

## Stop conditions

- Spike 1 device test failure: stop before renderer comparison.
- Candidate fails a hard gate: do not compensate with weighted scoring.
- Two failed fixes on one issue: stop and re-plan.
- Any paid service, scope change, engine/language-boundary change, or deployment: stop and request approval.
