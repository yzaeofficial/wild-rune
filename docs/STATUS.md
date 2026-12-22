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
- Third-person follow/orbit camera and camera-relative virtual joystick.
- Sprint, visual jump, contextual interaction, pause/resume, and local browser save.
- Gathering, glyph puzzle, runestone progression, and save/load wired through WebAssembly.
- Character import contract requires authored male/female GLBs with skinned meshes, humanoid skeletons, and idle/walk/run/jump/fall/land animation clips. No rejected primitive traveler fallback.
- Blender 4.2.3 + MPFB2 headless toolchain successfully generates diagnostic male/female base meshes and front/side/rear renders.
- Runestone restoration includes instanced sprouting vegetation and staged growth animation (commit `42e77aa4f6ee93a565d59c6e9a68739e0683801f`).
- Restoration instance typing was corrected in commit `9c6109c146987380fdd3abd8436d0fbcd5aa7cfc`; run #184 subsequently passed strict TypeScript checks and browser bundling.
- Local save validation now rejects fractional/out-of-range resource and puzzle values and clears malformed/invalid saves with player-facing recovery feedback (commit `b234108c6c0f3b68d8be98d1e6b036703608adc2`).

## Current verified evidence

- Character toolchain workflow run [#51012408216](https://github.com/yzaeofficial/wild-rune/actions/runs/51012408216) completed successfully.
- The artifact contains male/female diagnostic Blender files, GLBs, and six inspection renders.
- Visual inspection confirms the diagnostic meshes are bald, untextured base humans. They are not final characters and must not enter the runtime.
- Workflow run #240 on `bd24b6a` passed native tests, puzzle/runtime source contracts, WebAssembly build, strict TypeScript checks, and browser bundling. It failed only at the intentional final-character-asset gate because `wildrune_male.glb` and `wildrune_female.glb` are not yet authored. The latest material-slot, puzzle-close and short-screen layout updates await a fresh complete run.
- Workflow run [#51028214197](https://github.com/yzaeofficial/wild-rune/actions/runs/51028214197) on commit `9c6109c146987380fdd3abd8436d0fbcd5aa7cfc` passed native build/tests, WebAssembly build, strict TypeScript checks, and browser bundling.
- The same run failed at the required character asset gate because the final male/female GLBs are absent; WebAssembly smoke tests were skipped after that failure.
- The save-recovery update `b234108c6c0f3b68d8be98d1e6b036703608adc2` has not yet received a fresh CI result.

## Remaining implementation work

### Required for the first complete playable release
1. Produce reference-matched male and female characters: face/body shaping, hairstyle, clothing, footwear, materials, rig, and all required animation clips.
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

Produce the two final authored character assets without bypassing the asset gate. In parallel, continue gameplay completion and add automated persistence/integration coverage. Run CI against each implementation batch and publish no preview until all required gates pass.
