# WILDRUNE v1 Status

## Live branch state

- Repository: `yzaeofficial/wild-rune`
- Working branch: `feature/v1-completion`
- HEAD SHA: `cf382e6576f823381814e2d16eb5f6a01c615161`
- Main branch has not been modified. No PR, merge, tag or deployment has been created.
- Production status: not deployed by this run.
- Current item: finish ordered setup with `docs/PHONE-TEST.md`, then start Q1 (CC0 character base).

## Starting-point verification

- Live branch HEAD was re-read from GitHub. It is `0548820fbf876001f8481a23797f8b58f0055929`, matching the reported CI #498 checkpoint.
- CI #498 (`0548820fbf876001f8481a23797f8b58f0055929`) completed successfully: core and browser passed, character-render and preview jobs skipped.
- CI workflow was inspected before making changes. Concurrency is branch-scoped with `group: wildrune-${{ github.workflow }}-${{ github.ref }}` and `cancel-in-progress: true`. Superseded branch runs therefore cancel.
- The prior STATUS history contained stale claims and does not override live GitHub branch/CI state. This section records the authoritative checkpoint for this execution.

## Ordered setup commits

| Setup item | Commit SHA | Status / CI |
|---|---|---|
| 1. `scripts/verify-v1.mjs` and feature-branch `v1-gate` | `0959c3c6094183e37efc0f9c20b443306c3e6683` | Pushed. CI #499 was cancelled when superseded; no gate result claimed. |
| 2. Full headless playthrough written before gameplay work | `51c7bea525760799415cd02efed420d765a62bca` | Pushed. CI #500 was still running at last inspection. |
| 3. `docs/V1-SPEC.md` sections 6, 7, 8, 9 and 11 | `79cba25ce9d09fb3500f6c01af608d9a9710a388` | Pushed; documentation is not a feature acceptance result. |
| 4. Finisher skill copied to `skills/wild-rune-finisher/SKILL.md` | `333c1a6c6713bb6e433d70915629bc5d74363746` | Pushed. CI #501 was pending at last inspection. |
| 5. Ordered Q1–Q12 work queue | `cf382e6576f823381814e2d16eb5f6a01c615161` | Pushed. |
| 6. Current state and execution ledger | This commit | Being recorded. |
| 7. 20-minute owner phone script | Pending | Next setup action. |

## Verification rules and current evidence

- `scripts/verify-v1.mjs` has one entry per A1–J4 and writes `build/evidence/v1-summary.json`. Missing tests are reported as FAIL; the gate is not weakened to stay green.
- The v1 gate is wired after core and browser on pushes to `feature/v1-completion`, on PRs targeting `main`, and on manual dispatch.
- `tests/full_playthrough.mjs` is written first and deliberately expects a loopback-only test API, deterministic 1/60-second simulation, and complete gameplay behavior. Those runtime hooks/features have not yet been implemented. Its first run is expected to identify missing functionality.
- Last observed CI: #498 passed on the starting SHA; #499 cancelled; #500 in progress; #501 pending. Cancelled or superseded runs are not acceptance evidence.
- No spec item has been marked complete by this execution. Q1–Q12 are NOT STARTED. Existing test coverage may be reused only after the verifier's item-level test passes on the named SHA.

## Cuts

- None. The cut ladder has not been invoked.
- Character base choice: attempt Quaternius Universal Base Characters first, then Kenney CC0 if Quaternius cannot meet A1–A6. No model has been accepted or credited.
- No real-money features, paid services, plan changes, new accounts, domains, Git LFS, third-party scripts, analytics, destructive save operations or force-pushes.

## Decisions recorded

- CI cancellation was confirmed before the setup commits; no concurrency change was needed.
- The canonical game save is non-destructive: existing player records must remain available during migration and backup recovery.
- The final production version check must match the exact merged main SHA.
- The development mannequin is not final art. Release builds must exclude the fallback and all test hooks.

## Next three steps

1. Finish `docs/PHONE-TEST.md` as a numbered ~20-minute owner script with Yes/No and a screenshot field for every step.
2. Start Q1 by writing source/archive license and checksum tests before downloading or integrating a character asset.
3. Try Quaternius Universal Base Characters first; if its real archive or bundled CC0 text cannot be verified after two attempts, move to Kenney's CC0 character packs and document the result.
