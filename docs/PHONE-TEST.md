# WILDRUNE v1 owner phone test

**Purpose:** final owner acceptance on the target Android phone. This script is approximately 20 minutes. Run it against the exact release-candidate preview identified below, not a local development server.

**Reference device:** Infinix SMART 20 · MediaTek Helio G81 · 4 GB RAM · Android 16 · 720×1576.

**Evidence rule:** For every step, mark exactly Yes or No and attach one screenshot that shows the result. A missing screenshot means the step is Untested. Do not infer success from CI screenshots.

## Test record

- Date/time:
- Preview URL:
- Exact release-candidate SHA:
- Device:
- Android version:
- Browser and exact version:
- Available storage before test:
- Network type:
- Starting orientation:
- Tester:

## 20-minute owner script

| # | Time | Test | Yes | No | Screenshot / evidence file | Notes |
|---:|---:|---|:---:|:---:|---|---|
| 1 | 0:45 | Fresh launch reaches the WILDRUNE title screen. No crash, horizontal overflow or clipped safe-area content. | [ ] | [ ] | | |
| 2 | 1:00 | New Game opens character creation. Switch body/archetype and inspect every available appearance option; confirm the final character is the approved rigged model, not a fallback mannequin. | [ ] | [ ] | | |
| 3 | 1:00 | Change skin tone, hair, face and clothing options. Start the journey and confirm the chosen appearance is visible in the world. | [ ] | [ ] | | |
| 4 | 1:00 | Move in all directions and diagonally with the virtual joystick. Sprint, jump and release controls; player movement remains responsive. | [ ] | [ ] | | |
| 5 | 1:00 | Drag and pinch the camera. Camera input does not move the player, and the character remains visible without clipping. | [ ] | [ ] | | |
| 6 | 1:00 | Gather wood, stone and herbs. Resource counts, XP, currency, prompts and feedback update correctly; no repeatable respawn exploit is available. | [ ] | [ ] | | |
| 7 | 1:00 | Talk to the Grove guide, accept the quest, use both dialogue choices, and confirm the journal shows the accepted objectives. | [ ] | [ ] | | |
| 8 | 1:00 | Encounter both creature types. Confirm patrol, detection, chase, return and calm interaction; each spawn grants its reward once. | [ ] | [ ] | | |
| 9 | 1:00 | Open inventory. Transfer items between slots, remove items, check stack limits and verify a full pack prevents crafting without consuming ingredients. | [ ] | [ ] | | |
| 10 | 1:00 | Visit a crafting station and craft all six recipes. Confirm crafting is blocked away from a station and ingredients/results update accurately. | [ ] | [ ] | | |
| 11 | 1:00 | Solve the Grove puzzle and restore its runestone with gathered materials. Confirm the animation, particles, XP, currency and route unlock. | [ ] | [ ] | | |
| 12 | 1:00 | Enter Forgotten Hollow. Confirm the transition card, correct spawn, saved Grove state and disposal of the previous region. | [ ] | [ ] | | |
| 13 | 1:15 | In Hollow, verify its water, ruins, hidden location, guide, puzzle, creature, music and ambience. Solve the puzzle and restore the runestone. | [ ] | [ ] | | |
| 14 | 1:15 | Enter Ancient Reach. Verify its unique environment and puzzle. Confirm rain appears only here and is disabled in low-memory mode. Restore the final runestone. | [ ] | [ ] | | |
| 15 | 1:00 | Test menu/region music, footsteps and interaction sounds after the first tap. Toggle music, effects and mute; confirm preferences persist. | [ ] | [ ] | | |
| 16 | 1:00 | Test text size, high contrast, reduced motion and lighting presets. Confirm controls are at least 44 px and status is not conveyed by color alone. | [ ] | [ ] | | |
| 17 | 1:00 | Save, background the browser, return and Continue. Confirm region, position, inventory, quests, discoveries, appearance, progression and unlocks persist. | [ ] | [ ] | | |
| 18 | 1:00 | Reach the completion screen, open credits, return, and use Continue on the completed save. Confirm the game remains completed. | [ ] | [ ] | | |
| 19 | 1:00 | Rotate between portrait and landscape. Check orientation guidance, safe-area padding, Android Back behavior and panel close behavior. | [ ] | [ ] | | |
| 20 | 1:30 | Open/close panels repeatedly, pause during an interaction, resume, and complete several transitions. Record FPS, frame-time p50/p95, heap if available, crashes and overheating. | [ ] | [ ] | | |

## Performance and stability measurements

- Average FPS:
- Frame-time p50:
- Frame-time p95:
- JavaScript heap at start:
- JavaScript heap after repeated transitions:
- Startup download size:
- Time from launch to playable:
- Total session duration:
- Crash/reload count:
- Thermal behavior:
- Audio dropouts:
- Unexpected network requests:
- Additional notes:

## Results

- Overall result: Pass / Pass with issues / Fail / Not run
- Failed step numbers:
- Untested step numbers:
- Blocking defects:
- Non-blocking defects:
- Screenshots folder/link:
- Browser console or network log:

**Do not mark any step Yes without its screenshot. Do not report the phone test as passed until this completed record and evidence are returned by the owner.**
