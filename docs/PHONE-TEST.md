# WILDRUNE Android Phone Test

**Reference device:** Infinix SMART 20, MediaTek Helio G81, 4 GB RAM, Android 16, 720×1576.  
**Target duration:** about 20 minutes for the normal run; the optional stability soak is 30 minutes.  
**Rule:** CI screenshots are not phone evidence. Every step stays Untested until the owner records a result.

## Test record

- Date/time:
- Preview URL:
- Exact commit SHA:
- Device:
- Android version:
- Browser and exact version:
- Starting orientation:
- Available storage:
- Network type:

## Script

For each step, mark Yes or No and attach a screenshot, measured number, or short log excerpt. If the step cannot be run, leave it Untested and state why.

| # | Test | Yes | No | Evidence / number |
|---:|---|:---:|:---:|---|
| 1 | Fresh launch opens the title screen without a crash or clipped content. | [ ] | [ ] | |
| 2 | Title menu shows New Game, Continue, Settings and Credits; Continue reflects whether a valid save exists. | [ ] | [ ] | |
| 3 | New Game opens character creation; switch male/female and change the available appearance options. | [ ] | [ ] | |
| 4 | Start the journey; loading stages progress to the playable world. | [ ] | [ ] | |
| 5 | Move with the virtual joystick in all directions and diagonally; release returns it to center. | [ ] | [ ] | |
| 6 | Drag and pinch the camera; the player does not move when the camera is dragged. | [ ] | [ ] | |
| 7 | Jump and sprint; controls remain reachable and do not overlap. | [ ] | [ ] | |
| 8 | Gather wood and stone; prompts, feedback and inventory counts update. | [ ] | [ ] | |
| 9 | Read and solve the Grove puzzle; closing and reopening the panel preserves the puzzle state. | [ ] | [ ] | |
| 10 | Restore the Grove runestone; restoration visuals and the route marker appear. | [ ] | [ ] | |
| 11 | Enter Forgotten Hollow; confirm the transition card, correct spawn point and restored Grove state. | [ ] | [ ] | |
| 12 | Complete Hollow gathering, its puzzle and its runestone; confirm progress survives a reload. | [ ] | [ ] | |
| 13 | Enter Ancient Reach; complete its gathering, puzzle and runestone. | [ ] | [ ] | |
| 14 | Reach the ending, open credits, return to the completion screen, and use Continue on the completed save. | [ ] | [ ] | |
| 15 | Open pause, switch to another app for 30 seconds, return and resume with controls working. | [ ] | [ ] | |
| 16 | Save, close/kill the browser, relaunch and Continue; confirm the latest valid position and progress return. | [ ] | [ ] | |
| 17 | Apply low-memory pressure by switching between ordinary apps, return to the game and record reload/crash behavior. | [ ] | [ ] | |
| 18 | Open a panel and use Android Back; it closes the panel instead of leaving the game. | [ ] | [ ] | |
| 19 | Rotate the device; verify landscape guidance, safe areas and recovery after returning to landscape. | [ ] | [ ] | |
| 20 | Tap once and verify music/effects unlock; toggle audio and settings, then confirm preferences survive reload. | [ ] | [ ] | |
| 21 | Approach the guide spirit in each region; verify Talk opens the correct dialogue and both choices work on all three stages. | [ ] | [ ] | |
| 22 | Accept a regional quest, reload/Continue, reopen the guide and verify the accepted state remains. | [ ] | [ ] | |
| 23 | Open the quest journal; confirm objective checkmarks update after gathering, solving the puzzle, finding traces and restoring the runestone. | [ ] | [ ] | |
| 24 | Use Android Back and Escape in guide dialogue and the quest journal; each closes only the active panel. Start a New Game and confirm quest acceptance resets. | [ ] | [ ] | |

## Optional 30-minute stability soak

- Session duration:
- FPS average:
- Frame-time p50:
- Frame-time p95:
- JS heap at start/end (if available):
- Crash/reload count:
- Thermal behavior:
- Repeated zone transitions:
- Observed memory growth or stutter:

## Evidence to send

- Screenshots for failed steps and the title, each character, each region/transition, ending and credits.
- Browser console/network errors, if available.
- FPS, p50/p95 and heap numbers from the optional performance overlay.
- For every No result, include the step number and what happened.

## Result

- Overall: Pass / Pass with issues / Fail / Not run
- Failed step numbers:
- Untested step numbers:
- Notes:

**No physical-device acceptance is claimed until the owner returns this completed record with evidence.**
