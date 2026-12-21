# WILDRUNE Spike Plan

**Updated:** 2026-12-21  
**Status:** Gate 1 Spike 1 implementation committed; first CI result pending.

## Gate 1 — Toolchain and phone runtime

### Spike 1: C++20 to WebAssembly to TypeScript shell

**Purpose:** Prove the fixed C++20 core can build in cloud CI from a clean checkout, run native tests, load as a modularized WebAssembly module, and be called from the browser layer.

**Implemented in the current branch:**
- C++20 gameplay core with deterministic movement, resource gathering, puzzle progression, runestone restoration, and save-state validation.
- Narrow C-compatible API exported for WebAssembly.
- TypeScript browser shell that imports the generated module.
- Temporary schematic test interface with directional touch controls, inventory, objective state, puzzle input, pause/resume, and local save.
- Native CTest progression tests.
- Node-based WebAssembly smoke test that performs the core loop and save/load.
- GitHub Actions workflow for clean checkout, native CMake/CTest, Emscripten build, TypeScript compile, WASM smoke test, and artifact upload.

**Toolchain pins currently configured:**
- Emscripten SDK: 7.0.5.
- Node.js: 26.13.0.
- TypeScript: 7.1.2.
- GitHub Actions: checkout@v6, setup-node@v6, upload-artifact@v4.
- CMake: runner-provided version is recorded in CI; not yet pinned independently.

**Pass criteria:**
1. Clean CI build succeeds.
2. Native CTest passes.
3. WebAssembly module compiles and Node smoke test passes.
4. TypeScript compiles in strict mode.
5. Browser build artifact contains the HTML, CSS, JavaScript, and WASM files.
6. Build logs and artifact sizes are captured.
7. Actual Android browser loads and initializes the module, confirmed by a phone screenshot or log.

**Current state:** CI was queued after the latest implementation commit. No pass is claimed until its completed result and logs are inspected. Phone loading remains untested.

**Fail handling:** Preserve the failing CI lines and fix the first failing boundary. After two failed fixes on one issue, stop and re-plan. Do not start engine comparison after a failed Gate 1 build.

### Spike 2: Android browser capability and lifecycle

Run after Spike 1 CI passes and an Android preview/test URL is safely available.

Record:
- Browser name/version, OS version, screen size, and device pixel ratio.
- WebAssembly initialization and network/MIME errors.
- WebGL2 context creation and relevant extensions.
- WebGPU availability only as a recorded capability, not an assumed requirement.
- Touch movement, camera drag feasibility, and safe-area layout.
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

- Spike 1 CI failure: stop before renderer comparison.
- Candidate fails a hard gate: do not compensate with weighted scoring.
- Two failed fixes on one issue: stop and re-plan.
- Any paid service, scope change, engine/language-boundary change, or deployment: stop and request approval.
