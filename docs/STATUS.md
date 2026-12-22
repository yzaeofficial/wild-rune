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
- Runestone restoration now includes an implementation batch for sprouting vegetation and staged growth animation (commit `42e77aa4f6ee93a565d59c6e9a68739e0683801f`); CI verification is pending.

## Current verified evidence

- Character toolchain workflow run [#51012408216](https://github.com/yzaeofficial/wild-rune/actions/runs/51012408216) completed successfully.
- The artifact contains male/female diagnostic Blender files, GLBs, and six inspection renders.
- Visual inspection confirms the diagnostic meshes are bald, untextured base humans. They are not final characters and must not enter the runtime.
- The separate build previously reached and failed the intentional final-character-asset gate because `wildrune_male.glb` and `wildrune_female.glb` are not yet authored.
- A new restoration-growth code commit is awaiting a fresh build/test result. Do not claim it passes until the corresponding workflow run is inspected.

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

Continue the character asset integration pipeline while progressing independent required systems. Inspect every generated artifact, run CI after each implementation batch, and keep this status synchronized with the active branch.
