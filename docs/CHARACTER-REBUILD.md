# WILDRUNE Character Rebuild

**Status:** implementation branch started; character asset production is the blocking task.

## Visual target

The approved male and female concept images in the project conversation are the visual references. They are not optional inspiration. The final in-game models must reproduce their recognizable design language and quality:

- Semi-realistic, polished fantasy-game character presentation.
- Young adult appearance with credible, natural anatomy and deliberate proportions.
- Refined, readable facial structure and individually designed hair silhouette.
- Complete, fitted clothing with believable fabric response and details.
- Cohesive skin, hair, cloth, footwear and accessory materials.
- Consistent quality from front, side, rear and normal third-person gameplay camera distance.

The male reference has layered, tousled dark hair, a defined but natural face, a lean athletic build, a fitted dark shirt, dark shorts and light sneakers. The female model must match the same production quality and authored style, with its own coherent face, hairstyle, silhouette and practical adventurer outfit.

## Runtime asset contract

Produce two complete GLB files:

- `web/assets/characters/wildrune_male.glb`
- `web/assets/characters/wildrune_female.glb`

Each file must include a complete skinned character, not separate loosely fitted parts: body, face, hair, clothing, textures/materials, humanoid rig and animation clips. Required clip names: `idle`, `walk`, `run`, `jump`, `fall`, `land`.

The root bone must be named `root`. Document scale, forward axis, ground origin, skeleton, skin weights and animation root-motion policy. Verify mesh deformation and clothing intersections at elbows, shoulders, hips, knees and ankles.

## Acceptance and provenance

For each model, record its source project/tool, exact source revision, license for code and generated assets, file SHA-256, file size, triangle count, material and texture inventory, skeleton bone count, and animation names. Do not ship assets with unclear or incompatible licenses.

Review front, side, rear, face close-up and gameplay-distance views against the approved references. Verify the six required animations, foot contact, joint deformation, clothing stability and Android memory/frame-time behavior.

## Work completed in this branch

- Retired the old CharacterCreator traveler from the game runtime.
- Removed the old character customization lab and its asset download script.
- Removed the old CI download of rejected traveler assets.
- Changed the game loader to expect one complete GLB per character, with male as default and `?character=female` selecting the female asset.
- Added a CI asset gate that refuses to pass while either new character GLB is missing.

## Current limitation

The new GLB models have not yet been produced. The generated concept images are 2D references and cannot be loaded as rigged game characters. No fake 3D placeholder will be substituted. Consequently, the current branch is not deployable and no preview should be published until both models are authored, licensed, integrated and verified.
