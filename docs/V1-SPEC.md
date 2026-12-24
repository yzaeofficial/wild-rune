# WILDRUNE v1 specification

## 6. SPEC

Every item needs at least one automated check. Set thresholds once from the first measurement, record them in docs/TEST-PLAN.md, and never change them to pass.

### A. CHARACTERS

A1 Base: a rigged humanoid GLB under CC0, verified at the source and in the archive's license file. Candidates, in order: Quaternius Universal Base Characters, then Kenney's CC0 character packs. Record the URL, version, checksum, and license text in ATTRIBUTIONS.md. No CC-BY, Mixamo, unverified, or Unreal-only assets.

A2 Options: two hairstyles per body; three skin tones; three hair colors; three face presets; two clothing sets; two pants; two shoes. The cut ladder applies.

A3 Persistence: every option holds after a reload.

A4 Scene isolation: after ten male/female switches, only the active character's meshes, materials, and textures remain.

A5 Eyes and hair: from the fixed front camera, each eye region shows a dark pupil and iris-colored pixels. No hair bounds overlap the eye region in head space.

A6 Animation: idle, walk, run, jump and land, gather, interact. No NaN bone transforms. Foot slide (foot speed during contact frames) and deformation stay under thresholds. If the base's animation library lacks a clip, author it as keyframes on the same skeleton.

### B. CREATURES

B1 Two types. Each patrols, detects the player, chases within a radius, returns to spawn, and can be calmed by one interaction. Calming gives a reward once per spawn.

B2 At most three per zone. Despawn beyond a set distance. No leaks across ten zone transitions.

B3 Headless scripted encounter: approach, calm, reward, and the state survives a reload.

### C. PROGRESSION

C1 Levels 1–10 from data-defined XP thresholds. XP sources match the current reward table. Persists.

C2 Currency comes from gathering and quests. Three cosmetic clothing unlocks cost in-game currency. Insufficient currency fails cleanly. Unlocks persist.

C3 No real-money or external purchase path (code search plus UI test).

### D. INVENTORY, CRAFTING, RUNESTONES

D1 24 slots, stacks of 20, transfer, removal, and full-inventory rollback, tested in the browser playthrough as well as in unit tests.

D2 All six recipes craft during the playthrough. The crafting station is required. Inventory survives a reload.

D3 Restoration uses gathered items, plays an animation with particles, and unlocks the next zone.

### E. ZONES

E1 Three zones, each with terrain, vegetation, water, ruins, one runestone, one puzzle type (a new layout is acceptable if a new type isn't feasible), one hidden location, one guide NPC, one lighting preset, music, and ambience.

E2 Transitions unload the previous zone and save at the boundary.

E3 Heap shows no upward trend across ten transitions.

### F. LIGHTING, WEATHER, AUDIO

F1 Three lighting presets in settings. Rain only in zone 3, and off when the low-memory flag is set. Test both flag states.

F2 A menu track and one track per zone. Footsteps and interaction sounds synthesized in WebAudio. Audio starts only after a user gesture (test the AudioContext state before and after). Music, sound, and mute settings persist.

### G. UI AND ACCESSIBILITY

G1 Every screen is reachable: main menu, New Game, Continue, character creation, customization, loading with real stages, HUD, inventory, crafting, quest journal, map or guidance, settings, pause, save and load, prompts, zone transition card, completion, credits.

G2 A text-size setting changes computed font size. Reduced motion is honored. High contrast works. Status is never conveyed by color alone. Touch targets are at least 44 px, measured on DOM elements. axe-core reports no serious or critical violations on any screen.

G3 720×1576 screenshots of every screen. No horizontal overflow. Padding uses env() safe-area insets.

G4 Fonts self-hosted under OFL or CC0. No third-party requests at runtime.

### H. SAVES AND ENDING

H1 Schema v1 per docs/SAVE-SCHEMA.md: appearance, zones, objectives, discoveries, position, inventory, quests, progression, unlocks.

H2 Autosave on zone change, runestone restore, a timer, visibilitychange, and pagehide. Manual save works.

H3 Corruption: truncated file, bad checksum, unknown future version (never overwritten), missing fields. Each shows a recoverable message and loads the last-known-good backup.

H4 Interrupted write, through a test-only hook: the next load uses the last complete save. Round-trip at each zone boundary and at the ending.

H5 Three runestones → final sequence → completion screen → credits generated from ATTRIBUTIONS.md → Continue loads the completed save. New Game with an existing save asks first and keeps the old save as a backup.

### I. STABILITY AND PERFORMANCE

I1 Budgets from docs/PERFORMANCE-BUDGET.md, enforced in CI: active meshes and triangles per zone, texture sizes, gzip size of the release bundle. A budget without a number gets 120% of its first measurement, recorded.

I2 Heap trend flat across ten transitions (Chromium only).

I3 WebGL context loss shows a recoverable message and restores from the last save.

I4 Headless playthrough: no console errors or unhandled rejections; no step freezes for more than 30 seconds. Gameplay steps use a fixed simulation step in test mode, so slow CI rendering doesn't change outcomes. Frame times are logged for comparison only and don't gate.

I5 Break-it pass: 50 panel open/close cycles; 20 rapid craft taps; pause during a puzzle, then reload; a creature chase interrupted by a zone boundary; the app backgrounded during gathering; double-tap interact; the save file corrupted while the game runs; a second tab on the same save. Each ends in a valid state with no console errors.

### J. RELEASE HYGIENE

J1 The release build has no enabled DEV_CHARACTER_FALLBACK and no test hooks (checked in the build output).

J2 No analytics or third-party scripts.

J3 ATTRIBUTIONS.md lists every asset, library, font, and tool with source, version, license, and checksum.

J4 The deployed site serves /version.json with the merged main SHA, set from VERCEL_GIT_COMMIT_SHA at build time.

## 7. CUT LADDER

Take a step only after two failed attempts at the current approach. Log every cut in STATUS.md and in the final report.

- Characters: use the second CC0 source. If neither passes A1–A6, build one original, designed figure (not primitives), label it original art in the report and credits, and get it to pass A3–A6.
- Hairstyles and clothing: use mesh or material variants of what the base provides. Floor: one hairstyle, two skin tones, two hair colors, one face preset, one clothing set, one pair of pants, one pair of shoes.
- Creatures: if both types can't pass B1–B3, ship one type with all behaviors.
- Puzzles: if a new puzzle type can't be built, reuse a type with a new layout.
- Music: a simple WebAudio loop per zone, if synthesized music can't be built.

Never cut: saves (H), the ending and credits (H5), accessibility (G2), budgets (I1), license checks (J3), and the release gates (J1–J4).

## 8. COMPLETION GATE, MERGE, DEPLOY

All of these must be true on the same SHA before merging:
1. verify-v1 PASSes every spec item, after any logged cuts.
2. CI is green on core, browser playthrough, screenshots, and v1-gate, including one run with a clean cache.
3. The full playthrough passes against the PR's Vercel preview. If there's no preview, or it's protected, run it against the same build served in CI.

Merge: tag the current main as pre-v1-<short SHA>, then merge the PR through GitHub. Don't push to main directly and don't force-push.

Deploy: confirm the Vercel production branch is main. Wait until the production deployment is READY. Record the production URL and deployment ID in STATUS.md. Run verify-v1 --production against the production URL to check J4 and the smoke test: title → New Game → gather → save → reload → Continue.

If the smoke test fails: revert on main through a PR, fix, verify, and merge again. If you can't fix it, send a BLOCKED report.

Minutes: if CI minutes drop below 25% of quota, run core and v1-gate only until the final gate, then run the full suite once.

## 9. HARD STOPS

- Repo or CI access is lost, or Actions is disabled or out of minutes.
- The Vercel production branch isn't main, the production build fails and you can't see why, or a plan limit blocks the deploy.
- Branch protection or a required reviewer blocks the merge. Don't disable protection.
- A required asset has no verifiable CC0 or commercial-use license, and no cut ladder step applies.

A BLOCKED report states the exact blocker, the evidence, and the one action the owner needs to take. Don't claim completion.

## 11. OUTPUT FORMATS

- RESUME BLOCK, 25 lines max: current item; HEAD SHA; CI runs; next three steps; blockers; decisions made.
- BLOCKED: as in section 9.
- FINAL REPORT, under 500 words, only when done: title "WILDRUNE v1: finished and deployed"; production URL; main SHA; Vercel deployment ID; /version.json result; a table of spec IDs with status and evidence (SHA, CI run); cuts with ladder step and reason; "Not tested by the agent": the physical Android device, on-device frame rate, phone audio output, and other browsers; character status (automated pass, owner visual review pending); links to docs/PHONE-TEST.md and ATTRIBUTIONS.md.
