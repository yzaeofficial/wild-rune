# WILDRUNE Asset Integration Pipeline

**Status:** Initial runtime integration implemented; production asset acquisition is blocked pending a suitable, reviewed character and environment set.

## Runtime contract

- Character interchange: glTF 2.0 binary (GLB).
- Runtime: Babylon.js SceneLoader with the pinned @babylonjs/loaders package.
- Character root is parented beneath the existing gameplay transform so C++ movement, camera follow, and collision coordinates remain unchanged.
- Animation groups are selected by clip-name aliases for idle, walk, run, and jump. Missing optional clips fall back to idle; final acceptance still requires the complete authored animation set.
- Asset files are served from web/assets/ and copied into the CI browser artifact.
- If the reviewed character file is absent or invalid, the current procedural placeholder remains enabled for development only. This fallback is explicitly not art-gate compliant.

## Traveler acceptance requirements

See web/assets/characters/manifest.json. In addition: believable human proportions and layered travel clothing; no block-built, toy-like, or primitive humanoid silhouette; stable skinning and no detached accessories; clips suitable for the required gameplay actions; readable at normal third-person gameplay distance.

## Asset approval policy

No candidate is included based only on a preview image or a download page. Record the exact asset version, original source, license text, checksum, byte size, triangle count, texture dimensions, skeleton and clip names. Reject unclear licensing and assets that exceed the provisional mobile budget until on-device profiling supports a change.

## Current state

The loader integration is ready for an approved GLB, but the actual traveler asset is not selected. The runtime therefore continues to use its old procedural fallback. This implementation batch is pipeline groundwork, not completion of the visual overhaul.
