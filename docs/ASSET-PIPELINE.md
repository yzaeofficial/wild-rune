# WILDRUNE Asset Integration Pipeline

**Status:** Rebuilt character contract is in place. Both new reference-matched character GLBs are still pending.

## Character assets

The previous `kblood/CharacterCreator` traveler is retired. Its model, modular clothing/hair assets, morph presets, and build-time downloads are no longer part of this branch.

The runtime now expects two complete glTF 2.0 binary files:

- `web/assets/characters/wildrune_male.glb`
- `web/assets/characters/wildrune_female.glb`

Each GLB must contain a complete authored character, humanoid skeleton, skinning, PBR materials/textures, hair, fitted clothing and the required `idle`, `walk`, `run`, `jump`, `fall` and `land` animation clips. A single complete asset per character avoids mismatched modular garment rigs and ensures the approved design is authored as one coherent model.

The game defaults to the male character. The female asset is selected with the `character=female` URL query parameter. Both assets must pass the same technical and visual acceptance requirements.

## Visual acceptance

Use the approved male and female concept images in the project conversation as visual targets. The 3D models must match their overall silhouette, facial design, hairstyle, proportions, clothing and material quality. Generic base meshes, morph-only presets, primitive body assemblies and concept-image-only delivery are not accepted.

Review front, profile, rear, face close-up and normal third-person camera views. Verify animation deformation, foot contact, clothing stability, ground origin and scale. A CI pass is not visual proof.

## Asset provenance and mobile validation

For both models, preserve source/tool provenance, exact license, source revision, SHA-256, byte size, triangle count, mesh/material/texture inventory, skeleton bone count and animation names. Unclear license means do not ship.

Measure download size, decode time, GPU memory, draw calls, frame-time distribution and repeated play/exit memory on the target Android phone. Do not invent performance claims from desktop or CI measurements.

## CI gate

The GitHub Actions workflow no longer downloads the rejected traveler. It requires both new GLB files and runs `tests/character_assets.mjs` against them. The branch intentionally fails the asset gate while either file is absent. Do not bypass this gate or publish a preview with a missing model or placeholder.

See [Character Rebuild](CHARACTER-REBUILD.md) for the complete production contract.
