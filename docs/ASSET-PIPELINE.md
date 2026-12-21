# WILDRUNE Asset Integration Pipeline

**Status:** A rigged CC0 traveler is integrated into the Babylon.js runtime and CI asset gate. Visual acceptance and physical Android validation remain open.

## Runtime contract

- Character interchange: glTF 2.0 binary (GLB).
- Runtime: Babylon.js SceneLoader with the pinned `@babylonjs/loaders` package.
- The body GLB supplies one 53-bone humanoid skeleton and the animation groups.
- Hair, coat, trousers and boots are loaded as separate skinned GLBs. Their skeleton bone order and inverse-bind matrices are validated against the body; the runtime then rebinds each skinned mesh to the single body skeleton.
- The character root remains parented beneath the existing gameplay transform so C++ movement, camera follow and world coordinates remain unchanged.
- Locomotion uses exact `idle`, `walk` and `run` clips. Jump and land use one-shot clips. The existing gameplay controller owns vertical jump displacement, so the corresponding GLB Root position tracks are stripped at runtime to prevent double translation.
- Character assets are fetched by CI from an immutable upstream commit, checked against Git blob SHA-1 values and byte lengths, then staged into the browser artifact. They are not checked in as large binary files.
- The primitive humanoid fallback has been removed. Missing or invalid required assets cause a visible startup error instead of silently presenting the rejected placeholder.

## Selected traveler

Source project: [kblood/CharacterCreator](https://github.com/kblood/CharacterCreator)  
Pinned source commit: `e41b9b4368fe923ea2d83e4e635b898ce233d815`  
Asset license: CC0-1.0 for the generated GLB outputs, as stated in the source project's `LICENSE-NOTES.md`.

Only generated GLB outputs are copied. The upstream generator source is GPL-3.0-or-later and is not included in WILDRUNE. MakeHuman system assets used for the exported body, face, hair and clothing are identified by the upstream project as CC0. The license statement and per-file provenance are preserved in `web/assets/characters/manifest.json`.

| Part | Source file | Bytes | Triangles |
|---|---|---:|---:|
| Body, face, skin and animations | `output/base_body_anim.glb` | 8,212,156 | 36,924 |
| Hair | `output/hair_short02.glb` | 1,103,288 | 3,344 |
| Long coat | `output/clothing_trenchcoat.glb` | 1,006,900 | 4,480 |
| Trousers | `output/clothing_jeans.glb` | 428,704 | 1,712 |
| Boots | `output/clothing_boots.glb` | 696,608 | 3,204 |
| **Total** | | **11,447,656** | **49,664** |

The selected set fits the provisional 12 MiB and 50,000-triangle budgets. The triangle margin is intentionally small; do not add further meshes without revising the mobile budget from measurements.

## Automated asset gate

`tests/character_assets.mjs` checks:

- GLB 2.0 structure and expected file lengths.
- Expected GitHub provenance/license and per-part triangle counts.
- A shared 53-bone skeleton with matching bone order and inverse-bind matrices.
- Required `idle`, `walk`, `run`, `jump`, `fall` and `land` animation groups.
- Total asset bytes and triangles against the manifest budgets.
- The runtime references the imported character and no longer contains the primitive traveler assembly.

The workflow downloads from the pinned upstream commit, verifies each Git blob SHA-1 and runs these checks before publishing a preview artifact.

## Acceptance still required

The new model is materially more detailed than the old primitive assembly, but CI cannot approve visual quality. The character gate remains open until the running game is reviewed from its actual third-person camera and on the target Android phone. Check realistic proportions and face readability, clothing fit, hair silhouette, foot contact, locomotion transitions, jump/land timing, frame time, memory and load behavior. Do not proceed to other art or gameplay phases until the traveler meets the WILDRUNE art direction.
