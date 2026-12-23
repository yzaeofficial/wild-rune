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

The supplied WILDRUNE character sheet is the canonical visual target for both models. It contains front, side and back full-body views plus face close-ups. Preserve those proportions and design details rather than inventing a new outfit or silhouette.\n\n### Male reference\n\n- Young adult male with layered, tousled, medium-length dark hair and loose fringe.\n- Refined youthful face, defined jaw, natural nose and lips, dark eyes and realistic ear placement.\n- Lean athletic build with naturally defined shoulders and arms; avoid exaggerated bodybuilding proportions.\n- Fitted black short-sleeve crew-neck shirt with a small understated chest emblem.\n- Black athletic shorts with light side piping and a small matching emblem.\n- White and light-grey low-top sneakers with visible laces and layered sole.\n\n### Female reference\n\n- Young adult female with dark hair tied back, loose face-framing strands and soft fringe.\n- Refined youthful face, natural facial proportions, dark eyes and realistic ear placement.\n- Natural athletic build and believable anatomy; avoid exaggerated proportions.\n- Black sleeveless cropped athletic top.\n- Black athletic shorts with light piping and a drawstring waist.\n- White and light-grey low-top sneakers matching the male design language.\n\n### Shared visual language\n\n- Semi-realistic game-character rendering, detailed but not photorealistic.\n- Dark hair with strand grouping and layered silhouette, not a smooth helmet mesh.\n- PBR skin, cloth, hair and shoe materials with restrained highlights.\n- Preserve front/side/back silhouette consistency and facial identity.\n- The character sheet also defines future customization categories: face shape, hairstyle, hair color, skin tone, clothing and accessories. Do not implement these by distorting the base reference models; keep the base characters faithful and make customization modular.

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
