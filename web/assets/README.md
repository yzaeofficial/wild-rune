# WILDRUNE character assets

The rejected CharacterCreator traveler has been retired from this branch. Its old GLB downloads, character lab, and runtime assembly are removed.

The game now expects two complete, authored glTF 2.0 binary assets:

- `characters/wildrune_male.glb`
- `characters/wildrune_female.glb`

Each GLB must contain the complete character: body, face, hair, fitted clothing, materials/textures, humanoid skin, and the required animation clips. The game runtime selects the male character by default; use `?character=female` to select the female asset.

No placeholder, primitive humanoid, old traveler, or generic morph preset is an acceptable substitute. The build is intentionally blocked until both approved models exist and pass the asset gate.

See [Character Rebuild](../../docs/CHARACTER-REBUILD.md) and [manifest.json](characters/manifest.json) for the acceptance contract. Record asset source, exact license, source revision, file hashes, triangle count, texture sizes, rig details, and animation inventory before shipping.
