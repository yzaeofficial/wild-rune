# WILDRUNE Spike Plan

**Status:** Proposed only. No spike is authorized or started.  
**Date:** 2026-12-21

## Gate 1 — Toolchain and phone runtime

### Spike 1: C++20 to WebAssembly to TypeScript shell

**Purpose:** Prove the fixed C++20 core can be built in cloud CI from a clean clone and loaded by the target Android browser before evaluating rendering engines.

**Minimal scope:**
- One C++20 module with a deterministic function and a tiny state update.
- Export a narrow C-compatible API.
- TypeScript shell loads the generated module asynchronously, calls the exported API, and displays returned state.
- Build with pinned Emscripten, CMake, and Node versions.
- Separate native and WASM build directories.
- CI runs a clean checkout, configures, builds, runs native CTest, and uploads the WASM/JS artifacts.

**Record:**
- CI run URL and commit SHA.
- Exact SDK/tool versions.
- Clean build success/failure and elapsed build time.
- WASM, generated JS, and total transfer sizes.
- Phone cold load and warm load time.
- Browser and version.
- Console errors and network/MIME failures.
- Whether the module can be initialized repeatedly without leaking state.

**Pass:** clean CI build and tests pass; generated artifacts load on the actual phone; TypeScript calls the C++ API; no blocking console/network errors; all measurements and evidence are saved.

**Fail:** stop Gate 1. Do not start engine comparison. Preserve logs and report the first failing boundary.

### Spike 2: Android browser capability and lifecycle

Run only after Spike 1 passes.

Record from the reference phone:
- Browser name/version, OS version, screen size, and device pixel ratio.
- WebGL2 context creation and relevant extensions.
- Compressed texture extensions actually exposed by the browser/GPU.
- Touch movement and camera drag responsiveness.
- App switch and return; visibility pause/resume.
- Save, kill the browser, relaunch, and reload.
- Portrait/landscape behavior and safe-area measurements.
- Audio initialization after the first user gesture.
- Console errors, frame-time samples, memory observations where exposed.

**Pass:** each requested behavior works or has a documented, approved fallback; screenshots/logs accompany each result. A capability that cannot be measured is marked UNVERIFIED, not assumed.

## Gate 2 — Engine and asset spikes

Start only after Gate 1 passes and the user approves Gate 2.

### Spike 3: Same scene across viable candidates

Candidates: raylib + Emscripten, Babylon.js, Three.js, PlayCanvas. Magnum and bgfx remain research-only unless the user explicitly promotes them. SDL3 is a low-level platform candidate, not a full engine competitor.

Build the same scene:
- Lit third-person character with skeletal animation.
- Compact terrain area.
- Approximately 100 instanced props.
- One particle effect.
- Touch movement and camera drag.
- Save/reload.
- One JS-to-WASM call per frame where that architecture uses the bridge.

**Hard pass/fail gates (not weighted):**
1. Builds from a clean CI clone.
2. Runs on the actual phone.
3. Requires no desktop-only step.
4. Uses a license compatible with the intended distribution.
5. Requires no unapproved paid service.

A candidate failing any gate is excluded from weighted scoring.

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

Measure the same scene and test conditions for every candidate. Repeat phone runs and record browser, build, commit, device temperature/battery where available, and p50/p95 frame time. Do not score with CI software-rendering performance.

### Spike 4: GLB asset path

- Create/export one simple original GLB.
- Compress in CI using meshopt first; compare Draco only if useful.
- Load on the phone.
- Record source and compressed file sizes, decode time, load time, and visual correctness.
- Test KTX2 only if the chosen renderer and phone capability test show a clear need.
- Record exact tool versions and license notices.

## Final Gate 2 decision

Recommend one stack with a confidence level, measured results, unresolved risks, and the evidence that would change the recommendation. User approves or rejects the stack before Gate 3 architecture work.

## Stop conditions

- Spike 1 failure: stop before engine comparison.
- A candidate fails a hard gate: do not compensate with a high weighted score.
- Two failed fixes on one issue: stop and re-plan instead of trying speculative edits.
- Any new paid service, scope change, engine/language boundary change, or deployment: stop and request approval.
