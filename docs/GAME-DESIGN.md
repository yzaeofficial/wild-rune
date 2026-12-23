# WILDRUNE — Game Design

**Status:** Approved compact single-player scope; implementation is in progress. This document is the design baseline, not evidence that every listed feature is implemented.  
**Date:** 2026-12-21  
**Target:** Android mobile browser

## 1. Pitch

WILDRUNE is a compact third-person fantasy survival and exploration game. The player is a traveler exploring a forgotten wilderness where ancient runestones once sustained the land. By exploring, gathering simple resources, solving environmental puzzles, and restoring runestones, the player revives parts of the world and opens paths into new areas.

The defining mechanic is environmental restoration: each restored runestone visibly changes its surrounding zone. Dormant plants awaken, blocked paths become traversable, landmarks regain light and color, and previously hidden resources or routes become accessible.

The world is deliberately small. The goal is a focused, replayable experience that works in short sessions on a modest Android phone, not a large open-world survival simulation.

## 2. Design pillars

1. **Restoration changes the world.** Progress should be visible in the environment, not only in a menu or counter.
2. **Small spaces, meaningful discovery.** Each zone should contain a few readable landmarks, resource opportunities, and puzzle interactions.
3. **Short-session friendly.** The player can pause, leave, and return without losing meaningful progress.
4. **Touch-first clarity.** Important actions must be easy to understand and reach on a phone.
5. **Low production overhead.** Reuse puzzle rules, environmental kits, creature behavior, and interaction systems.

## 3. Player loop

1. Explore a compact area and identify a landmark, resource, or blocked route.
2. Gather nearby materials such as wood, stone, or a zone-specific item.
3. Use the materials or an environmental clue to prepare for a puzzle.
4. Interact with the environment and solve a readable challenge.
5. Restore the local runestone.
6. Observe the environment change and gain access to a route, resource, or new zone.
7. Save at a meaningful point and continue later.

The loop should take a few minutes per objective. Exact session length is a playtest target, not a promise.

## 4. Initial world proposal

The initial world has three small interconnected zones. Only the first zone is required for the vertical slice.

- **The Veiled Grove:** starting area; woodland clearing, simple gathering, one dormant runestone, one introductory puzzle, and a route toward the next area.
- **The Forgotten Hollow:** proposed second area; sheltered terrain, more layered environmental puzzles, and a small set of new resources.
- **The Ancient Reach:** proposed third area; the most involved restoration challenge and a final initial-world landmark.

Zone connections should be short and legible. Use visible landmarks and gates rather than a seamless large-world streaming system.

## 5. Vertical slice

**Slice location:** one small section of The Veiled Grove.

Required player-facing content:
- One controllable traveler with a third-person camera.
- One compact environment with a clear starting landmark and destination.
- Basic walking and camera orbit.
- A small number of gatherable wood and stone nodes.
- A compact inventory display and resource feedback.
- One reusable interaction system.
- One environmental puzzle.
- One dormant runestone and a restoration sequence.
- A visible before/after environmental state change.
- One short, avoidable creature encounter or wildlife behavior that demonstrates awareness and retreat without requiring combat.
- Save and resume for slice progress.
- Pause/resume behavior when the browser tab is backgrounded.

**Slice completion:** restore the runestone, see the grove change, and unlock the route marker for the next zone. The slice can be restarted from a clean state.

## 6. Systems by scope

### In slice

- Player movement and third-person camera.
- Touch movement and camera input.
- Interactable objects and contextual action.
- Resource nodes with finite, simple yields.
- Small inventory with fixed item types and stack limits.
- One puzzle assembled from reusable interaction rules.
- Runestone state: dormant → active.
- Zone environment state: faded → restored.
- One non-hostile or avoidable creature state machine.
- Local versioned save for slice progress.
- Pause, resume, reset, and basic settings.
- Lightweight HUD and in-game diagnostic overlay for development.

### Later

- Additional two zones and runestone chain.
- More resource types and crafting recipes.
- Optional shelter/camp upgrades if the loop needs them.
- Additional creature behaviors and encounter variety.
- More puzzle combinations using the same mechanics.
- Survival pressure such as stamina or limited preparation, only if playtests support it.
- Audio ambience, additional music, accessibility refinements, localization.
- Installable PWA and offline caching, subject to approval and cache tests.
- Expanded narrative and optional discoveries.

### Cut from initial scope

- Multiplayer and online co-op.
- Player accounts and server profiles.
- Cloud saves.
- Ads, analytics, in-app purchases, and monetization systems.
- Procedural infinite worlds.
- Large open-world streaming.
- Complex combat, equipment trees, or boss-fight systems.
- Network features beyond serving the static game site and required static assets.
- Controller support in v1.
- Desktop-only asset or build steps.

## 7. Creature states

Creatures are primarily environmental actors and atmosphere, not a combat requirement. Their behavior must be readable and avoid trapping the player.

- **Idle:** rests or follows a simple ambient route.
- **Aware:** notices the player within a defined perception range.
- **Investigate:** approaches a point of interest or watches from a safe distance.
- **Avoid/Retreat:** creates space if the player approaches or a simple environmental condition is met.
- **Recover:** returns to its normal route after the player leaves.

A creature must not permanently block a required route. The first slice uses one creature type and a small, deterministic state machine. If a later design introduces combat, that is a separate scope decision.

## 8. Puzzle types

Reuse one interaction framework: detect target, show context prompt, validate condition, apply state change, provide feedback. Candidate puzzle types:

1. **Light alignment:** rotate or reposition simple reflectors so light reaches a target.
2. **Pressure sequence:** activate a small set of floor or stone plates in a clue-based order.
3. **Resource restoration:** place gathered materials at a damaged environmental feature.
4. **Flow routing:** redirect a simple stream or energy path using movable blockers.
5. **Environmental timing:** cross or activate a route when a repeating environmental state is safe.

The slice should implement only one type. Other puzzle types are proposals and must reuse the same interaction/state-change foundation rather than introducing separate bespoke systems.

## 9. Controls

Confirmed touch-first layout:
- Left thumb: virtual movement stick.
- Right thumb: drag to orbit the camera.
- One primary contextual action button, shown only when a valid interaction is nearby.
- One small menu/pause button.
- Optional secondary action only if the slice proves it necessary.

Touch targets should be at least 44–48 CSS pixels, with safe spacing. Avoid relying on multi-finger gestures for core actions. Prevent browser zoom and pull-to-refresh only within the game surface and without breaking accessibility or browser navigation. Use viewport dynamic-height units and safe-area insets. Start audio only after a user gesture.

Confirmed: use the left virtual joystick for camera-relative movement, smooth third-person follow camera with right-side drag orbit, plus jump, sprint, and contextual interaction. Babylon.js remains the current runtime prototype; Android performance validation is still required.

## 10. Save points and interruption behavior

Proposed save points:
- Runestone restoration.
- Campfire or shelter, if introduced.
- Zone transition.
- Timed autosave while meaningful progress is dirty.
- Browser visibility change and page hide.

Writes must be versioned and interruption-safe. The player should return to the last valid save after a browser or app interruption. Export/import as a file is proposed for later technical design. No accounts or cloud saves.

## 11. Acceptance criteria

The vertical slice is accepted only when:
- A first-time player can identify the immediate goal without developer explanation.
- The player can complete the explore → gather → puzzle → restore loop and restart it.
- Runestone restoration produces a visible environmental change.
- No known critical crash, softlock, or save loss remains.
- Touch movement and camera orbit are usable on the reference phone.
- HUD and menus are readable at 720×1576 and safe-area layouts.
- Pause/resume and save/reload survive app switching and browser termination tests.
- Performance meets the approved, measured device budget.
- The complete phone checklist in the Test Plan passes with screenshots or logs.

## 13. Confirmed mobile control layout

- Left thumb: virtual joystick.
- Joystick movement is camera-relative, using the camera's horizontal forward/right basis.
- Right-side drag: orbit the third-person follow camera.
- Contextual interaction button: appears near a valid target.
- Sprint: hold action button.
- Jump: tap action button.
- Pause: top-corner menu control.

The camera uses smooth follow behavior. Camera sensitivity, pitch limits, joystick dead zone, and touch target tuning remain playtest parameters.


## 12. Proposed non-goals

Multiplayer, accounts, cloud saves, ads, analytics, purchases, procedural worlds, controller support, and network calls beyond the static site and its assets are excluded from v1. No feature in this list may be added without a scope review.

## 13. Open design choices

- Survival intensity: light resource preparation is the proposed default.
- Encounter model: mostly avoidable, non-hostile interactions are the proposed default.
- Building: no build system in the slice; a small camp may be considered later.
- Progression: runestone restoration is the primary progression; gathering supports it.
- Physics: simple collision and movement first; a more complex physics spike is not justified yet.
- Saving: browser-local save with export/import is the proposed default.
- Controls: virtual stick plus camera drag is the proposed default.
