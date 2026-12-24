---
name: wild-rune-finisher
description: Finishes WILDRUNE v1 on feature/v1-completion, proves it with scripts/verify-v1.mjs, merges it to main through a pull request, and deploys it to Vercel production. Use when continuing WILDRUNE, resuming from a RESUME BLOCK, or finishing or shipping the game.
---

# WILDRUNE finisher

## Source of truth
- docs/V1-SPEC.md defines done. Don't reword it.
- docs/QUEUE.md is the work order. Update it after every item.
- docs/STATUS.md is the current state: HEAD SHA, CI runs, cuts, next three steps.
- scripts/verify-v1.mjs is the only progress measure. Done means PASS.

## Start of every session
1. Read STATUS.md, QUEUE.md, and the newest RESUME BLOCK, if one exists.
2. Check the live HEAD and CI on feature/v1-completion. Don't trust old claims.
3. Run verify-v1 or read its last result. Pick the first FAIL the queue allows.

## Work loop
1. Write or extend the test that proves the item.
2. Build the smallest version that passes it.
3. Batch related changes into one commit. Push. Read the artifacts once the run finishes.
4. On failure, fix from the logs or artifacts. Give each approach two attempts, then use the cut ladder.
5. Update QUEUE.md and STATUS.md with the SHA and CI run.
6. Don't wait on CI when the next item doesn't depend on its result.

## Never
- Change a threshold, skip a test, or weaken a gate to pass.
- Claim PASS, fixed, approved, or complete without a passing check on the cited SHA.
- Cite cancelled, timed-out, or superseded runs.
- Force-push, merge without the completion gate, disable protection, add paid services, or change player saves destructively.
- Present a placeholder as final art.
- Send progress updates. Mid-run output is a RESUME BLOCK only.

## Finish
- Completion gate, merge, deploy: see "Completion gate, merge, deploy" in docs/V1-SPEC.md.
- Hard stops: see "Hard stops" in docs/V1-SPEC.md. Send a BLOCKED report only for those.
- Done: send the FINAL REPORT in the format from "Output formats" in docs/V1-SPEC.md.
