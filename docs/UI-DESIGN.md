# WILDRUNE UI Design

## Direction
A focused, readable fantasy exploration interface. The world remains the visual focus. No generic dashboard template, emoji icons, decorative fade-ins or unnecessary cards.

## Layout
- Preserve current orientation behavior: landscape gameplay with portrait guidance overlay.
- Left joystick in lower-left thumb zone; camera drag on the right. Desktop fallback: WASD/arrow movement, Space jump, Shift sprint; mouse drag orbits and wheel zooms.
- Jump, sprint and contextual interaction in lower-right with spacing.
- Pause and inventory in upper safe-area HUD.
- Full-screen menus/panels only when character control is suspended.
- Respect Android safe areas and short landscape viewports.

## Accessibility
- Touch targets at least 44 px; prefer 48 px for primary actions.
- Accessible names, visible focus, keyboard/Escape close and Android back close. Game movement keys must not intercept input while a UI control has focus.
- Opening panels suspends movement/sprint; closing returns focus to invoker.
- High contrast and colorblind-safe status cues; never rely on color alone.
- Readable text sizes at 720 px device width.

## Visual system
- Deep evergreen, muted stone, warm parchment, restrained rune/gold accents.
- Use a real font and consistent icon set.
- Motion only when it communicates world state or interaction feedback.

## Required flow
Main menu → New Game → character creation → real loading stages → gameplay.
Main menu → Continue → last valid save/current region.
Gameplay → objectives/inventory/pause/settings.
Region exit → boundary save → region-name card → next region.
Third runestone → final sequence → completion screen → credits.
Continue must restore a completed save.

## Settings
Graphics, audio (music/effects/mute), controls and text size. Persist locally. Audio starts only after a user gesture.


- Reduced-motion setting disables UI transitions and animations; it defaults to the operating-system preference when no user setting is stored.
- Interactive buttons must remain at least 44×44 CSS pixels. CI measures visible button bounds and checks core text contrast at 4.5:1 in the browser.
