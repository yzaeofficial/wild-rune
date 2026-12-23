# WILDRUNE Android Phone Test

**Reference:** Infinix SMART 20, MediaTek Helio G81, 4 GB physical RAM, Android 16, 720×1576. Owner-run testing is required. Headless screenshots are not phone evidence.

## Record
- Date/time:
- Preview URL and commit SHA:
- Device and Android version:
- Browser and exact version:
- Other Android devices/browsers available:
- Orientation and free storage:

## Script
1. Fresh launch in a new tab; check landscape behavior, safe areas and clipped UI.
2. Tap once; check audio unlock and music/effects/mute.
3. Test joystick movement and right-side camera drag; check the camera does not clip through nearby scenery.
4. Test jump and sprint; check touch reach and overlap, and confirm the character lands on slopes without sinking or floating. In Forgotten Hollow and Ancient Reach, walk into tree trunks and rock outcrops to confirm collision prevents passing through them.
5. Gather a resource; verify feedback and inventory count.
6. Start/solve a glyph puzzle; close/reopen without losing progress.
7. Open inventory, objectives, pause and settings; verify movement stops.
8. Switch apps and return; verify pause and recovered controls.
9. Save, kill browser process, relaunch and Continue; verify latest valid progress.
10. Apply low-memory pressure with other apps; return and record reload/crash behavior.
11. Use Android back gesture with a panel open; it should close the panel, not leave the game.
12. Test orientation change and fallback.
13. Complete all three regions, puzzles, runestones, ending and credits.
14. Measure download size and time-to-playable.
15. Run 30 minutes; record frame pacing, thermal behavior, crashes and memory trend where observable.
16. Repeat region transitions and watch for memory growth, stutter and missing assets.

## Evidence to send
Screenshots of menu/HUD, each character and customization, each region/transition, completion and credits. Include console/network errors, failures, loading time, heat/memory notes and tested browser/device list. Mark every untested device/browser as untested.

## Result
- [ ] Pass
- [ ] Pass with issues
- [ ] Fail
- [ ] Not run

Do not mark phone acceptance complete without owner evidence.
