# WILDRUNE Test Plan

**Updated:** 2026-12-22  
**Branch under test:** `feature/character-reference-rebuild`  
**Rule:** A passing CI build is necessary but does not prove complete gameplay, visual acceptance, or physical Android compatibility.

## Automated checks

| Area | Current check | Acceptance evidence | Current status |
|---|---|---|---|
| Native C++20 | CMake build and CTest | Build succeeds; all registered tests pass | Passed in workflow run #197 (tested commit `1cae18a`) |
| WebAssembly | Emscripten CMake build and Node smoke test | Module builds and exported gameplay behavior matches native expectations | Build passed in run #197; smoke test skipped after character gate failed |
| TypeScript | Strict compile of legacy harness and 3D runtime | No type errors | Passed in run #197 (tested commit `1cae18a`) |
| Browser bundle | esbuild production bundle | Browser bundle and static assets assemble | Passed in run #197 (tested commit `1cae18a`) |
| Character assets | `tests/character_assets.mjs` validates both authored GLBs against manifest | Both files exist and contain required rig, skinning, animation and asset metadata | Blocked: final male/female GLBs absent |
| Save/load | Native core tests plus browser-level persistence tests | Valid saves restore exact state; rejected loads preserve prior state; restart remains usable when storage is unavailable | Core transactional rejection is covered; browser interruption and storage-denial tests remain pending |
| Puzzle contract | `tests/glyph_puzzle_contract.mjs` checks core sequence, button labels and clue mapping | UI clue and glyph meanings stay aligned with the gameplay core | Added to CI; awaiting a completed run on the current branch head |\n| Gameplay integration | Browser automation across complete objectives and transitions | A new player can finish all three zones and the ending without softlocks | Not implemented / not verified |
| Regression | Full workflow on each implementation commit | All required checks pass on exact candidate SHA | Run #197 failed at character asset gate; later documentation and puzzle-copy commits have not yet been verified by CI |

## Manual Android validation

Perform on the target Android phone and record browser/version, build SHA, date, and evidence.

- [ ] Landscape startup and orientation recovery.
- [ ] Joystick movement, camera orbit, pinch zoom, jump, sprint, contextual interaction.
- [ ] Multi-touch pointer cancellation and controls after app switching.
- [ ] HUD legibility, safe areas, touch target spacing and menu navigation.
- [ ] Character selection/customization and animation deformation.
- [ ] All zone entrances/exits, objective completion, restoration and final ending.
- [ ] Audio unlock after user gesture; mute and volume settings.
- [ ] Save, reload, corrupted-save recovery, browser refresh and interrupted session.\n- [ ] Restart after local storage access is denied; the session should reset without an uncaught exception.
- [ ] Sustained frame-time/FPS, memory, thermal behavior and graphics setting comparisons.
- [ ] No blocking errors in browser console; no missing assets or failed network requests.

## Preview release gate

A preview may be published only after:
1. Native build and tests pass.
2. WebAssembly build and smoke tests pass.
3. Strict TypeScript checks and browser bundling pass.
4. Both final character assets pass validation.
5. Required gameplay integration checks pass for the current release scope.
6. The preview artifact is generated from the exact tested commit.

Physical-device checks must remain separately identified; CI cannot substitute for them. Never promote a preview to production without explicit approval.
