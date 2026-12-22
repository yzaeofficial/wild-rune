# WILDRUNE Art Direction and Visual Acceptance

**Status:** Gate 4 production direction. This is an acceptance contract, not a claim that final assets exist.

## Visual identity
Grounded atmospheric fantasy with stylized readability. The environment carries detail; characters have credible anatomy and deliberate silhouettes. The game must feel authored, tactile, and cinematic, not toy-like, block-built, or generic low-poly.

### Non-negotiable exclusions
- No Roblox-like block proportions, primitive humanoid assemblies, toy materials, or default low-poly kits.
- No repeated identical sphere-canopy trees as the dominant silhouette.
- No flat single-color terrain, raised geometric path tubes, or evenly spaced props.
- No generic bright-green palette or excessive teal glow.
- No visible text labels on gameplay action buttons. Use icons with accessible names.
- No concept-image-only delivery. The result must be a real-time controllable game.

## Shape language and composition
- Player characters: two authored young-adult adventurers matching the approved male and female concept references; credible natural anatomy, deliberate silhouettes, detailed faces and hairstyles, fitted practical clothing, distinct hands and footwear.
- Trees: varied trunk taper, branch structure, canopy silhouette, age, lean and scale. Use multiple authored families; random scaling alone is not variation.
- Ground: sculpted elevation, exposed soil, leaf litter, moss, roots, stones and vegetation transitions. Paths are integrated terrain/material features.
- Ruins: readable stone masses, eroded edges, engraved motifs, moss and deliberate landmark composition.
- Magic: restrained emissive accents, localized particles and light response.
- Composition: foreground framing, readable mid-ground route and distant landmark; preserve a visible route to the objective.

## Materials and lighting
Use PBR response with differentiated roughness and surface scale:
- bark: layered grain and muted warm-brown variation;
- foliage: multiple leaf values, not flat green blobs;
- stone: broad color variation, weathering, roughness breakup and moss;
- soil: packed earth, leaf litter, roots and damp patches;
- cloth/leather/metal: distinct material response and restrained edge wear.

Establish a warm directional key, cool/neutral ambient fill, controlled shadows, atmospheric depth and localized runestone/spirit accents. Fog must not obscure navigation. Post-processing must not disguise weak geometry or materials.

## Character production contract
Both player characters must be imported, complete, rigged GLB/glTF 2.0 assets before visual acceptance:
- named meshes, skeleton, materials and animation groups;
- documented scale, axes, ground origin and root-motion policy;
- idle, walk, run, sprint, start/stop, turn, jump, fall, land, gather, inspect and activate clips as required;
- no severe joint collapse, accessory detachment, ground penetration or obvious foot sliding;
- readable at actual gameplay camera distance.

Primitive procedural body parts are temporary blockout only, never an acceptable player-facing release asset.

## Environment production contract
For The Veiled Grove:
- authored terrain with blended ground materials;
- multiple tree and undergrowth silhouette families;
- rocks, roots, logs, ferns, mushrooms/flowers, leaf litter and debris;
- distinctive ruin/altar kit and hero runestone;
- woodland spirit with coherent silhouette and animation;
- restoration states that visibly change vegetation, lighting, particles and access paths across the grove, not only the runestone glow.

Keep editable source assets and an asset manifest. Record provenance and license for every external asset. Unclear license means do not ship it.

## Mobile rendering and evidence
Measure file size, decode time, mesh/vertex/material/texture/skeleton counts, GPU memory estimate, draw calls, frame-time distribution, long frames, active objects and memory after repeated play/exit cycles. Optimize with instancing, LODs, shared materials, supported texture compression and restrained transparency/shadows only when measurements justify it.

Review fixed runtime camera views on the actual device. A concept image, DCC viewport, source inspection or CI pass is not runtime visual evidence.

## Gate 4 acceptance
- Imported male and female reference-matched characters with working animation clips.
- Authored terrain and non-repeating environment silhouettes.
- Coherent PBR materials and layered lighting.
- Visible restoration transformation across the local grove.
- No Roblox-like visual cues at normal gameplay camera distance.
- Landscape layout and icon-only action buttons.
- Verified camera drag direction and camera-relative joystick movement.
- Clean CI build and no new runtime errors.
- Target-phone screenshots and performance evidence, or explicit BLOCKED status if device testing is unavailable.

A build passing CI does not pass the visual gate. Keep the branch in preview until the art gate passes.
