# WILDRUNE Project Status

**Updated:** 2026-12-21  
**Phase:** Discovery and pre-production  
**Gate:** 0 — planning only  
**Branch:** `planning/gate-0-docs`

## Repository baseline

- **Reviewed:** The repository is public and its default branch is `main`.
- **Reviewed:** At the start of Gate 0, `main` contained only `README.md`; neither `docs/STATUS.md` nor `docs/DECISIONS.md` existed.
- **Reviewed:** Initial planning files are being established on a feature branch. No implementation or deployment is part of this gate.
- **Reviewed:** The process reference is `https://github.com/yzaeofficial/AI-Game-Dev-Skill`. Its project-planning and debugging documents were inspected through GitHub.

## Current assumptions

- **[ASSUMPTION]** Solo developer; all editing, builds, tests, asset work, and release operations must be possible from an Android phone or cloud CI.
- **[ASSUMPTION]** The reference device is the Infinix SMART 20, Helio G81 Ultimate, 4 GB physical RAM, Android 16, 720×1576. These specifications are user-provided and have not been independently measured.
- **[ASSUMPTION]** Chrome for Android is the initial reference browser; exact version is not yet recorded.
- **[ASSUMPTION]** The initial vertical slice uses one small zone and non-hostile or avoidable creature encounters. Detailed combat is not required to prove the core loop.
- **[ASSUMPTION]** Keep the C++20 gameplay core independent from the rendering engine until the toolchain and runtime gates pass.

## Pending decisions

1. Player experience level: C++, TypeScript, WebGL.
2. Repository visibility confirmation (GitHub currently reports public).
3. Whether distribution will remain free or may become paid.
4. Survival intensity, encounter interaction, base-building depth, progression emphasis, save behavior, touch scheme, and cloud build workflow.
5. C++/WASM toolchain feasibility on clean cloud CI and the reference phone.
6. Rendering engine and rendering ownership.
7. Physics implementation and whether it belongs in the C++ core or the web layer.
8. Vercel preview/production setup and plan suitability. No Vercel project or deployment has been created.

## Research and test status

- **Reviewed:** Emscripten documents CMake cross-compilation and modularized output.
- **Reviewed:** Official engine pages describe Babylon.js, PlayCanvas, Three.js, and raylib capabilities; see `docs/RESEARCH-REGISTER.md`.
- **Reviewed:** GitHub Actions documentation distinguishes free standard-runner usage for public repositories from included quotas and possible charges for private repositories.
- **Reviewed:** Vercel documentation says the first deployment of a new project is a production deployment. This is a release-control risk.
- **UNVERIFIED:** No WILDRUNE code has been compiled.
- **UNVERIFIED:** No WASM module has been loaded on the reference phone.
- **UNVERIFIED:** No WebGL2, WebGPU, compressed-texture, input, lifecycle, save, audio, memory, or performance test has been run.
- **UNVERIFIED:** No candidate engine has been prototyped or benchmarked.
- **UNVERIFIED:** No asset pipeline has been tested on the phone.

## Next step

Complete Gate 0 review. Resolve the three user questions, then request explicit approval for Gate 1 Spike 1. Do not start a spike before approval.

## Evidence links

- Repository: https://github.com/yzaeofficial/wild-rune
- Process reference: https://github.com/yzaeofficial/AI-Game-Dev-Skill
- Emscripten CMake support: https://emscripten.org/docs/compiling/CMake.html
- Emscripten modularized output: https://emscripten.org/docs/compiling/Modularized-Output.html
- GitHub Actions billing: https://docs.github.com/en/actions/concepts/billing-and-usage
- Vercel Git deployments: https://vercel.com/docs/git
- Vercel deployment environments: https://vercel.com/docs/deployments/environments
