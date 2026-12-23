# WILDRUNE Character Asset Sources

**Status:** one CC0 base-character candidate identified; no archive has been downloaded, inspected, or accepted into the runtime.

## Candidate: Quaternius Universal Base Characters (Standard)

- Author: Quaternius.
- Official pack page: https://quaternius.com/packs/universalbasecharacters.html
- Official download page: https://quaternius.itch.io/universal-base-characters
- Candidate license: CC0 1.0 Universal, as stated on the official pack page and itch.io listing.
- Standard archive: `Universal Base Characters[Standard].zip` (listed at 122 MB).
- Standard version is the free download. The separate Source archive is paid and is explicitly out of scope. Do not purchase or use the Source archive.
- Pack description lists six rigged male/female base models, multiple proportions, and 20 hairstyles. The exact contents of the current Standard archive still require local inspection.

Official source references:
- Quaternius pack page identifies the format as glTF/FBX and the license as CC0: https://quaternius.com/packs/universalbasecharacters.html
- Quaternius itch.io listing describes the rigged humanoid models and identifies CC0 1.0: https://quaternius.itch.io/universal-base-characters
- The listing distinguishes the 122 MB Standard archive from the paid 600 MB Source archive.

## Acceptance gate before integration

1. Obtain only the Standard archive from the official download page.
2. Verify the archive opens, record its exact byte length and SHA-256, and inspect the bundled `License_Standard.txt`. Do not rely on a third-party mirror's hash or a search-result description as proof of the downloaded archive.
3. List the exact model, hairstyle, texture, rig, and animation files included in Standard. Do not assume features advertised for Source are present in Standard.
4. Import candidate male/female models into the existing Blender inspection workflow. Check proportions, face, eyes, hairstyle silhouette, clothing fit, rig hierarchy, skin weights, and mobile geometry.
5. Compare inspection renders directly with the approved WILDRUNE character references. Reject models that do not meet the reference; a rigged generic base is not automatically a final character.
6. Verify every animation clip by name and motion. The required runtime clips are idle, walk, run, jump, fall, land, gather, interact, and puzzle_use. Do not invent or relabel clips to satisfy the manifest.
7. Build complete, self-contained GLBs with named customization slots and two independently switchable hairstyle nodes per character. Verify the GLBs with the existing character asset contract.
8. Record the archive hash, license file hash, source URL, exact extracted source files, modifications, and final GLB hashes in `ATTRIBUTIONS.md`.

## Rejected or excluded sources

- MakeHuman Community CC-BY packs, including Pants 03 and Shoes 02, are excluded because WILDRUNE's current asset gate requires CC0 or original/procedural assets only.
- Paid asset packs, paid Source archives, and any pack whose exact license cannot be verified are excluded.
- The retired CharacterCreator traveler assets and the legacy MPFB2 pipeline are not release fallbacks.
- No placeholder, mannequin, or generic humanoid may be marked as a final player character.

## Current runtime status

`web/assets/characters/manifest.json` remains `blocked-pending-authored-character-assets`. Both final character GLBs are absent. Do not change the manifest to `authored-assets-present` until both complete GLBs pass the asset contract and visual review.
