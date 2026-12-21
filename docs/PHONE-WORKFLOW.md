# WILDRUNE Phone-Only Workflow

**Status:** Gate 0 proposal  
**Date:** 2026-12-21  
**Device assumption:** Android phone only; no desktop or local native toolchain assumed.

| Activity | Proposed phone-usable tool | Where work runs | Status | Notes |
|---|---|---|---|---|
| Edit planning/source | GitHub mobile app or GitHub website in Android Chrome | Phone | Lead / UNVERIFIED | Use for small text edits, file creation, PR review, and issue tracking. Test multi-file editing and conflict resolution before relying on it for large code changes. |
| Build native C++ tests | GitHub Actions with CMake and CTest | Cloud runner | Reviewed / UNVERIFIED for this repo | Public-repository standard GitHub-hosted runner usage is documented as free. No WILDRUNE workflow exists yet. |
| Build WASM | GitHub Actions with a pinned Emscripten SDK, CMake, and Node | Cloud runner | Reviewed / UNVERIFIED for WILDRUNE | Emscripten documents CMake cross-compilation. Clean-clone build is Gate 1 Spike 1. |
| Test web shell | Playwright headless browser tests in GitHub Actions | Cloud runner | Reviewed / UNVERIFIED | Tests page load, console errors, new game, save, and resume. Emulation is not real-device performance evidence. |
| Test on phone | Android Chrome, deployed preview URL, in-game diagnostics, screenshots, copied logs | Phone | Lead / UNVERIFIED | No desktop DevTools assumed. Build a debug overlay and exportable text log so failures can be reported from the phone. |
| Debug | In-game log viewer + copy/export; GitHub Actions logs and artifacts | Phone + cloud | Lead / UNVERIFIED | Request the failing CI lines only. For visual/on-device claims, collect one screenshot or log. Follow the 10-step evidence-driven loop. |
| Create assets | Blockbench Web or another browser-based modeller; Google Slides for a reference board | Phone | Lead / UNVERIFIED | Test touch usability and GLB export before selection. Do not purchase a tool or asset without approval. |
| Compress assets | Version-pinned glTF compression tool in CI | Cloud runner | Lead / UNVERIFIED | Evaluate meshopt first; Draco only if measured results justify it. KTX2 only if the selected renderer and phone capability test justify it. |
| Preview | Vercel Preview Deployment opened in Android Chrome | Cloud + phone | Reviewed / UNVERIFIED | Vercel supports branch/PR previews. Its docs also say a new project's first deployment is production; do not initialize or deploy until a safe configuration is confirmed. |
| Release | Vercel production deployment after explicit approval | Cloud + phone | Reviewed / not configured | Production release is blocked until user approval. |

## Workflow rules

1. All code builds and automated tests run in cloud CI. No Android-native compiler installation is assumed.
2. The phone is the real runtime test device. A cloud browser, emulator, or software-rendered WebGL result cannot certify phone performance.
3. Every CI workflow should upload build artifacts and preserve logs on failure.
4. Every preview must identify its branch and commit. Production deployment must require a deliberate, separately approved action.
5. Never put secrets in source files, workflow YAML, artifacts, or logs.
6. If GitHub mobile editing becomes unreliable, stop and evaluate a phone-accessible cloud editor only after checking its cost and access requirements.

## Known workflow risks

- Playwright's documented Android automation is experimental and requires ADB. It is not a dependable phone-only test path by itself. Use it only if a cloud runner can connect to a suitable device without requiring a desktop the user does not have.
- Vercel's first deployment for a new project targets production. A preview-only setup must be validated before any Vercel project initialization.
- GitHub Actions public standard runners are documented as free. Private repositories use included plan quotas and may incur additional charges. Confirm visibility and plan before enabling repeated heavy builds.
- A phone-based asset modeller may have limited controls or export reliability. Do a small GLB round-trip before choosing it.
