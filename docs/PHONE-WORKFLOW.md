# WILDRUNE Phone-Only Workflow

**Updated:** 2026-12-21  
**Status:** First cloud CI workflow added; actual phone workflow remains unverified.

| Activity | Tool / location | Status | Notes |
|---|---|---|---|
| Edit source and review changes | GitHub mobile app / Android browser | Lead / UNVERIFIED | Use feature branches and draft PRs. Large edits still need a usability check on the phone. |
| Native C++ build and tests | GitHub Actions, CMake, CTest | Implemented / CI pending | Workflow uses a clean checkout and runs the native progression test. |
| WebAssembly build | GitHub Actions, Emscripten SDK 7.0.5 | Implemented / CI pending | Builds a modularized JS + WASM core. |
| Browser shell compile | TypeScript 7.1.2 in CI | Implemented / CI pending | Strict compilation and browser artifact assembly. |
| WebAssembly logic smoke test | Node.js 26.13.0 in CI | Implemented / CI pending | Tests gather, puzzle, restore, and save/load through the exported API. |
| Actual phone test | Android Chrome + artifact served from safe preview | Not started | Requires an accessible test URL and screenshot/log evidence. |
| Debugging | GitHub Actions logs + in-game error banner | Partial | CI logs exist after first run. Browser diagnostics still need a copyable log panel. |
| 3D asset creation | Phone-accessible browser modelling tool | Not selected | Test GLB export on the phone before committing to an asset workflow. |
| Preview hosting | Safe Vercel preview configuration | Not configured | No Vercel project created. Do not make the first project deployment without a deliberate release-control review. |
| Production release | Vercel production | Blocked pending explicit approval | No production deployment. |

## Rules

1. Cloud CI performs builds and automated tests. The phone is the actual runtime validation device.
2. A headless browser or CI software-rendered scene cannot certify phone performance.
3. Keep logs and uploaded build artifacts for each workflow run.
4. Previews must identify branch and commit. Production deployment is a separate, explicitly approved action.
5. Do not place secrets in source, workflows, artifacts, or logs.
6. Capture at least one screenshot or copied log for every phone test finding.
7. If phone editing becomes unreliable, evaluate another phone-accessible workflow only after checking access and cost.

## Risks

- Actual browser version and GPU capabilities are unknown.
- Playwright Android automation is not assumed to work without ADB/device connectivity.
- Vercel first-deployment behavior remains a release-control concern.
- Browser-based asset modelling has not been tested on the target phone.
