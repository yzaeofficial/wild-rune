# WILDRUNE Character Lab

**Branch:** `feature/character-lab`  
**Purpose:** Isolated inspection surface for the imported traveler before visual acceptance.

## Views and controls

- Face view frames the head and face at close range.
- Full-body view fits the complete traveler.
- Profile view provides a side silhouette.
- One-finger drag orbits the camera; two-finger pinch adjusts camera distance.
- Desktop wheel zoom is supported.
- Animation selector exposes the available idle, walk, run, jump, fall, and land clips.

## Asset handling

The lab reuses the pinned CC0-1.0 generated GLB assets and their shared 53-bone humanoid rig. CI downloads the assets from the pinned upstream commit, verifies byte sizes and Git blob hashes, and checks the rig and animation requirements before bundling.

The Character Lab is a separate inspection page. It does not replace the game's entry point or modify the gameplay camera.

## Preview and acceptance

The branch is eligible for the protected Vercel Preview pipeline after CI succeeds. Production deployment and merging into `main` are out of scope.

Visual acceptance still requires review on the target Android device. In particular, confirm that facial features are legible in Face view, the full body is not clipped, and touch rotation/zoom behave correctly.
