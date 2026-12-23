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


## Character visual gate after two inspection cycles (2026-12-23)

- Run #36 produced diagnostic sheets, but the eyes remained pale/featureless and the male fringe obscured the eye line. Artifact: https://github.com/yzaeofficial/wild-rune/actions/runs/51149317094/artifacts/17586924135. This is historical evidence only, not owner approval.
- Run #40 passed the updated procedural eye contract but its dressed-scene render was cancelled at the 35-minute workflow limit. No front/side/three-quarter contact sheets or face close-ups were uploaded.
- The two visual inspection cycles are consumed. Do not start a third eye/face correction cycle in this backlog pass. Defer visual acceptance of 2.5 (hairstyles) and 2.7 (face) until a separately approved render strategy is available.
- Final male/female production GLBs, body/proportion acceptance, character preview and owner approval remain blocked by missing current visual evidence. Keep `DEV_CHARACTER_FALLBACK` restricted to local/CI development.
- Continue independent gameplay, save, world, UI and QA systems. Character approval is not a reason to pause unrelated backlog work.

## CI screenshot pipeline (2026-12-23)

- Screenshot pipeline attempt #438 was cancelled while the combined Playwright/browser installation step ran too long.
- Attempt #439 separates the pinned Playwright package install from Chromium installation. It is still running; no screenshot artifact is available yet.
- Do not mark visual UI items Done until a CI artifact contains the required 720×1576 screenshots. If the second actual attempt fails, park the screenshot pipeline and affected visual acceptance items here with the failure evidence rather than claiming a pass.
