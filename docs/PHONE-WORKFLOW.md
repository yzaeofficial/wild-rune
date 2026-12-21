# WILDRUNE Phone-Only Workflow

**Updated:** 2026-12-21  
**Status:** Cloud build/test pipeline verified; device preview not yet configured.

| Activity | Tool / location | Status | Notes |
|---|---|---|---|
| Edit source and review changes | GitHub mobile app / Android browser | Lead / UNVERIFIED | Use feature branches and draft PRs. |
| Native C++ build and tests | GitHub Actions, CMake, CTest | Verified | CMake 3.31.6 on the runner; native test 1/1 passed. |
| WebAssembly build | GitHub Actions, Emscripten SDK 7.0.5 | Verified | Modularized JavaScript + WASM compiled. |
| Browser shell compile | TypeScript 7.1.2 in CI | Verified | Strict compile passed. |
| WebAssembly logic smoke test | Node.js 26.13.0 in CI | Verified | Gather, puzzle, restore, and save/load flow passed. |
| Artifact storage | GitHub Actions artifact | Verified | `wildrune-browser-build`, 20,169 bytes; available from the successful Actions run. |
| Actual phone test | Android Chrome + safe HTTPS preview | Not started | Requires approved preview URL and screenshot/log evidence. |
| Debugging | GitHub Actions logs + in-game error banner | Partial | Need copyable browser diagnostic log panel for phone testing. |
| 3D asset creation | Phone-accessible browser modelling tool | Not selected | Test GLB export on the phone before committing to an asset workflow. |
| Preview hosting | Safe Vercel preview configuration | Not configured | No Vercel project created; no deployment. |
| Production release | Vercel production | Blocked pending explicit approval | No production deployment. |

## Verified build

Successful PR workflow run #21: https://github.com/yzaeofficial/wild-rune/actions/runs/50836570880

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
