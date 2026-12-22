# WILDRUNE Project Status

**Updated:** 2026-12-22  
**Active branch:** `feature/character-reference-rebuild`  
**Current objective:** Complete the compact Android-first single-player game. This status reflects the active branch, not older Gate 3/Gate 4 branch snapshots.

## Product scope and confirmed decisions

- Compact third-person fantasy exploration game with 2–3 interconnected zones.
- Core loop: explore, gather, solve environmental puzzles, restore runestones, unlock areas.
- Android mobile browser target; phone-only development with cloud CI.
- C++20 gameplay core, TypeScript browser layer, Babylon.js 3D runtime prototype.
- Left virtual joystick; camera-relative movement; smooth follow camera with right-side orbit drag.
- Jump, sprint, contextual interaction; balanced graphics/performance.
- No Godot, multiplayer, player accounts, cloud saves, ads, analytics, purchases, or real-money monetization in v1.
- Cosmetics, if added, are earned through gameplay only.
- No production deployment without explicit approval. Preview deployments only after the complete build gate passes.

See [DECISIONS.md](DECISIONS.md) and [GAME-DESIGN.md](GAME-DESIGN.md) for the scope contract.

## Implemented baseline

- Renderer-independent C++20 gameplay core and C-compatible WebAssembly interface.
- Browser 3D scene using Babylon.js: terrain, winding path, trees, rocks, ruins, glyph console, runestone, and woodland spirit.
- Optional procedural forest ambience and interaction tones, unlocked by a user gesture and controlled by a persistent pause-menu audio toggle.
- Third-person follow/orbit camera and camera-relative virtual joystick.
- Sprint, visual jump, contextual interaction, pause/resume, and local browser save.
- Gathering, glyph puzzle, runestone progression, and save/load wired through WebAssembly.
- Character import contract requires authored male/female GLBs with skinned meshes, humanoid skeletons, and idle/walk/run/jump/fall/land animation clips. No rejected primitive traveler fallback.
- Blender 4.2.3 + MPFB2 headless toolchain successfully generates diagnostic male/female base meshes and front/side/rear renders.
- Runestone restoration includes instanced sprouting vegetation and staged growth animation (commit `42e77aa4f6ee93a565d59c6e9a68739e0683801f`).
- Restoration instance typing was corrected in commit `9c6109c146987380fdd3abd8436d0fbcd5aa7cfc`; run #184 subsequently passed strict TypeScript checks and browser bundling.
- Local save validation now rejects fractional/out-of-range resource and puzzle values and clears malformed/invalid saves with player-facing recovery feedback (commit `b234108c6c0f3b68d8be98d1e6b036703608adc2`).

## Current verified evidence

- Game build workflow [#51051932093](https://github.com/yzaeofficial/wild-rune/actions/runs/51051932093) passed native tests, glyph/runtime contracts, WebAssembly build and smoke test, strict TypeScript checks, and browser bundling. It stopped at the intentional authored-character gate because final male/female GLBs are still absent. No preview was deployed.
- Character toolchain workflow [#51051932075](https://github.com/yzaeofficial/wild-rune/actions/runs/51051932075) is rerunning the Blender/MPFB2 pipeline after fixing inspection camera framing and replacing source-pack textures with deterministic WILDRUNE material colors. The prior dressed inspection artifact was reviewed: its first hairstyle variants were framed as tiny figures because outlier hair bounds distorted the orthographic camera; source textures also overrode intended clothing colors. Those outputs were rejected.
- Diagnostic base prototypes and dressed inspection scenes remain intermediate authoring artifacts, not final runtime assets.

## Remaining implementation work

### Required for the first complete playable release
1. Finish reference-matched male and female characters using [CHARACTER-REFERENCE.md](CHARACTER-REFERENCE.md): face/hair design, clothing, footwear, materials, rig, and all required animation clips. The supplied board is the visual authority; source-pack candidates must be altered or replaced where they differ.
2. Integrate the characters and validate GLB loading, skeletons, skinning, animation switching, and mobile budgets.
3. Complete the Veiled Grove objective loop, including readable inventory/resource feedback, puzzle feedback, restoration presentation, and a clear unlocked exit/next-zone transition.
4. Implement and test the non-hostile creature behavior described in the game design.
5. Add sound effects and environmental ambience with a user-gesture audio unlock path.
6. Implement the second and third compact zones using reusable environment/puzzle systems.
7. Complete settings, save validation/recovery, reset behavior, and interruption handling.
8. Improve environment art with reviewed, licensed assets and provenance.
9. Run browser automation/smoke tests and the complete CI suite.
10. Perform physical Android QA: touch controls, rendering, FPS/frame time, memory, thermal soak, pause/resume, save persistence, and screenshots.

### Explicitly not in v1
Multiplayer, accounts, cloud saves, monetization, procedural infinite worlds, large open-world streaming, complex combat/boss systems, and controller support.

## Release gates

- Diagnostic prototypes are not production character assets.
- Do not remove the final-character-asset CI gate or substitute placeholders to make deployment green.
- Do not publish a preview until native tests, WebAssembly build/smoke tests, TypeScript checks, browser bundle, asset validation, and any release-critical checks pass.
- Preview deployment is not a production release. Do not promote or deploy production without approval.
- CI cannot certify real-phone performance. Physical-device evidence is required.
- Character visual acceptance must be based on actual in-game views, not only isolated Blender renders.

## Current next action

Inspect the dressed character output when the current toolchain run uploads it. Continue from that evidence to author and validate final animation-ready GLBs without bypassing the asset gate. In parallel, continue gameplay completion and integration coverage. Run CI against each implementation batch and publish no preview until all required gates pass.
