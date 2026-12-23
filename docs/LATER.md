# WILDRUNE Later

Out of scope for v1. Do not implement unless the owner changes scope.

- Multiplayer/co-op, player accounts, cloud saves or cross-device sync.
- Real-money purchases, monetization, ads, analytics or premium currency.
- Combat, weapons, bosses, hunger/thirst/temperature or other survival-stat systems.
- Building, base construction or player-placed structures.
- Infinite procedural worlds or large open-world streaming.
- Controller support or installable PWA.
- Regions beyond Veiled Grove, Forgotten Hollow and Ancient Reach.
- Additional player archetypes beyond the approved male and female models.
- Paid asset packs/APIs/services, Git LFS, or services requiring a paid tier.
- Cosmetic shop. V1 cosmetics, if included, are earned through gameplay.

Keep this list as the scope boundary. Required v1 work belongs in BACKLOG.md and ACCEPTANCE.md.

## Locked v1 scope defaults

These are implementation defaults, not deferred v1 features. They are recorded here to prevent scope drift.

- Build each required feature at the smallest complete size that passes its acceptance check.
- Keyboard and mouse support is minimal and follows working Android touch controls.
- Progression uses one experience counter and a maximum of 10 levels.
- Currency is earned only through gathering and quests, and is spent only on cosmetic unlocks; no shop is included.
- Survival uses health only if health already exists in the code; no hunger or thirst system is added.
- NPC scope is one guide per zone plus any NPC required by a quest; dialogue is data-driven with at most three choices per line.
- Creatures reuse the existing spirit AI; active creatures are capped per zone and encounters remain basic.
- Day/night uses one lighting cycle. Weather uses one rain or fog effect, particle-capped and disabled on low-memory devices.
- Music must be CC0 or original; if no verified asset is available, use WebAudio synthesis.
- Multiplayer, accounts, cloud saves, ads, real-money purchases and new game genres are excluded from v1.
- Cosmetics are earned through gameplay only. Paid cosmetics, premium currency and pay-to-win systems are excluded.


## Character production method switch (2026-12-23)

- The MPFB2 inspection workflow has not produced current approval sheets: run #39 failed its eye texture contract and run #40 timed out before rendering/uploading its inspection artifact. Do not spend another cycle repeating that same inspection method.
- Switch the final-asset approach to a separately sourced, rigged base-character workflow. A candidate source has been identified: Vinish.dev "Base Bodies", CC BY 4.0, with separate eyes/brows/lashes/hair and a 65-bone rig. Source page: https://vinish.dev/free-3d-models/base-bodies. Required attribution if used: "Base Bodies" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0.
- This candidate is not accepted or integrated: the source page reports about 94k triangles for male and 104k for female, above the 60k per-region ceiling before environment geometry; it also lists only idle, walk, run and wave as starter clips. It must be optimized, dressed, supplied with all required animation clips and validated before selection. No asset has been downloaded or committed, and no checksum is claimed.
- If this candidate cannot meet the existing budget and character contract, use the procedural-character route. Do not lower the acceptance thresholds. Keep at least two hairstyles per character.
- Items 2.1–2.15 remain required and open; this method switch is not a v1 deferral. Neither character is approved.

## CI screenshot pipeline (2026-12-23)

- Attempts #438 and #439 were cancelled without screenshot artifacts.
- Build #440 is testing commit `a4cfe114563b2b3e0646c056c7aca3b7945456e1`; it reached pinned Chromium installation after the earlier automated checks. Build #441 for `b884624a6376a4bc003922c842ac14881c4ca904` is queued.
- The browser-install method remains under test. If it fails again, replace the installation approach; do not defer the required visual checks.
