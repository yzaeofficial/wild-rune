# WILDRUNE runtime assets

The production traveler is assembled from five pinned, reviewed glTF 2.0 GLBs in this directory at build time:

- `traveler_body.glb`: rigged body, facial meshes, skin texture and 12 animation clips.
- `traveler_hair.glb`: short hair.
- `traveler_coat.glb`: long travel coat.
- `traveler_pants.glb`: trousers.
- `traveler_boots.glb`: boots.

The files are downloaded by the GitHub Actions build from the immutable source commit recorded in `characters/manifest.json`. The workflow verifies each Git blob SHA-1 and exact byte length before staging the files into the browser artifact. The assets are not checked into Git as large binary files.

## Provenance and licensing

Source project: https://github.com/kblood/CharacterCreator  
Pinned source commit: `e41b9b4368fe923ea2d83e4e635b898ce233d815`

The source project's `LICENSE-NOTES.md` identifies generated body, hair, garment and animation GLBs as CC0-1.0 where their source assets are CC0. WILDRUNE includes only those generated GLB outputs. The generator's GPL-3.0-or-later source code is not copied into this project.

## Runtime and verification

The body provides the 53-bone humanoid skeleton and animation groups. Hair and clothing files are rebound to that skeleton after the build verifies their bone order and inverse-bind matrices. The asset test also checks GLB structure, clip availability, triangle totals and the provisional 12 MiB / 50,000-triangle budgets.

There is no primitive humanoid fallback. If a required character file fails to load or validate, the 3D world reports a startup error rather than displaying the old placeholder.

The assets are a substantial replacement for the primitive placeholder, but they are not certified as AAA production art. Final appearance, animation readability, clothing intersections, device performance and camera-distance quality still require review in the running game on the target Android phone.
