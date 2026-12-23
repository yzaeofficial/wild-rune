# WILDRUNE Asset Attributions

## V1 release filter and new base candidate (2026-12-24)

The former MPFB2/MakeHuman pipeline is retained only as a quarantined diagnostic reference under `tools/characters/legacy-mpfb/`. Its CC-BY clothing/shoe candidates and any other assets from that legacy workflow are **not eligible for v1 integration**. The v1 character switch requires CC0 assets with the archive itself inspected and its license file recorded before use.

- Candidate for inspection only: [Quaternius Universal Base Characters](https://quaternius.com/packs/universalbasecharacters) and [itch.io download page](https://quaternius.itch.io/universal-base-characters). The publisher identifies the pack as CC0 and lists a free 122 MB Standard archive; the 600 MB Source archive is paid and is not in scope.
- **Not yet used:** the Standard archive has not been downloaded or inspected. No file, model, rig, animation, or texture from this pack is currently part of WILDRUNE.
- Acceptance requires verifying the actual archive contents, license text, file formats, model/rig structure, and a stable SHA-256 before recording any item as integrated.


The table below is a historical record of diagnostic-only character authoring inputs. None of these MakeHuman assets is integrated into the shipped runtime. CC-BY clothing and footwear are excluded from the v1 release path. Do not copy these diagnostic candidates into the game or the player-facing credits.

## Toolchain and source assets

| Asset/tool | Version or pinned source | License | Use/status |
|---|---|---|---|
| Blender | 4.2.3 LTS | Blender GPL; authoring tool | Pinned in character workflow; not embedded in game |
| MPFB2 | commit 30c159e4632ce72a6c0c6ec9650987cf432608cc | GPL-3.0-or-later source; MakeHuman system assets have separate CC0 terms | Pinned Blender extension for base human, rig and fitting; MPFB source code is not included in runtime |
| Cortu short messy hair | Hair 01 CC0 pack; cortu_short_messy_hair | CC0 | Male hairstyle candidate |
| Culturalibre hair 02 | Hair 01 CC0 pack; culturalibre_hair_02 | CC0 | Male hairstyle candidate |
| Cortu straight bangs | Hair 01 CC0 pack; cortu_straight_bangs | CC0 | Male hairstyle candidate |
| Culturalibre hair 01 | Hair 01 CC0 pack; culturalibre_hair_01 | CC0 | Male hairstyle candidate |
| RehmanPolanski brown bun | Hair 01 CC0 pack; rehmanpolanski_hair_bun_brown | CC0 | Female hairstyle candidate |
| Toigo blunt bob with bangs | Hair 01 CC0 pack; toigo_blunt_bob_with_bangs | CC0 | Female hairstyle candidate |
| Toigo blunt bob | Hair 01 CC0 pack; toigo_blunt_bob | CC0 | Female hairstyle candidate |
| Elvaerwyn French braid variation | Hair 01 CC0 pack; elvs_french_braid_variation | CC0 | Female hairstyle candidate |
| Elvaerwyn male T-shirt | Shirts 01 CC0 pack; elvs_crude_t-shirt_male | CC0 | Male clothing candidate |
| Margaret Toigo camisole | Shirts 01 CC0 pack; toigo_camisole_top | CC0 | Female clothing candidate |
| Elvaerwyn male shorts | Pants 03 CC-BY pack; elvs_male_trouser_short_1 | CC-BY | Male clothing candidate; attribution required |
| Elvaerwyn female shorts | Pants 03 CC-BY pack; elvs_retro_girly_shorts1 | CC-BY | Female clothing candidate; attribution required |
| Culturalibre sneakers | Shoes 02 CC-BY pack; culturalibre_sneakers | CC-BY | Both characters; attribution required |
| MakeHuman skin textures | MakeHuman system assets CC0 archive | CC0 | Diagnostic face/skin material maps |
| MakeHuman high-poly eyes | MakeHuman system assets CC0 archive | CC0 | Separate left/right eye shells; diagnostic only |
| MakeHuman eyebrows and eyelashes | MakeHuman system assets CC0 archive | CC0 | Diagnostic face meshes |
| MakeHuman brown eye material | MakeHuman system assets CC0 archive | CC0 | Brown iris texture candidate; final render verification pending |

## Source pages and archive provenance

- [Hair 01 (CC0)](https://static.makehumancommunity.org/assets/assetpacks/hair01.html), archive https://files.makehumancommunity.org/asset_packs/hair01/hair01_cc0.zip.
- [Shirts 01 (CC0)](https://static.makehumancommunity.org/assets/assetpacks/shirts01.html), archive https://files.makehumancommunity.org/asset_packs/shirts01/shirts01_cc0.zip.
- [Pants 03 (CC-BY)](https://static.makehumancommunity.org/assets/assetpacks/pants03.html), archive https://files.makehumancommunity.org/asset_packs/pants03/pants03_ccby.zip.
- [Shoes 02 (CC-BY)](https://static.makehumancommunity.org/assets/assetpacks/shoes02.html), archive https://files.makehumancommunity.org/asset_packs/shoes02/shoes02_ccby.zip.
- [MakeHuman system assets (CC0)](https://www.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) and [System Eye Materials 01 (CC0)](https://www.makehumancommunity.org/assets/assetpacks/system_eye_materials01.html) are used by the diagnostic character pipeline for skin maps, eye geometry, brows, lashes and eye texture. Runtime GLB export and final visual acceptance remain pending.

## Attribution obligations

- Preserve the CC-BY creator attribution from source pack metadata for Elvaerwyn's shorts and Culturalibre's sneakers. Exact author strings and archive checksums must be included in generated release provenance before any preview.
- Current CI verifies SHA-256 of the four source archives in .github/workflows/character-toolchain.yml. The generated inspection artifact includes archive-sha256.txt.
- Do not introduce NonCommercial, NoDerivatives or ShareAlike assets into the release pipeline without recording terms and obtaining the required owner license decision.
- This is an asset provenance ledger, not a declaration that candidate models passed visual, rigging or runtime acceptance.

## Pinned source archive versions and retrieval evidence

All four MakeHuman Community packs and the MakeHuman system-face archive below were downloaded by the pinned character workflow on **2026-12-22**. Archive SHA-256 values are the exact versions used by the diagnostic pipeline.

| Source archive | Version identifier | License | Retrieved | SHA-256 |
|---|---|---|---|---|
| Hair 01 | `hair01_cc0.zip` | CC0 | 2026-12-22 | `49445d69848a313ec41a9970f6a0fe4bcf925c9f1c6ef40a76f119c2e07940c9` |
| Shirts 01 | `shirts01_cc0.zip` | CC0 | 2026-12-22 | `a5a723b0e84a109bb190fcfeac7f1de4138d875da3e30fe5b3340eac9f38bcd3` |
| Pants 03 | `pants03_ccby.zip` | CC-BY | 2026-12-22 | `8753f0cd79a9987a6f490ec5621a4a392df90647ca504fa2c1a500f9c3c2f26a` |
| Shoes 02 | `shoes02_ccby.zip` | CC-BY | 2026-12-22 | `1b544d87dd8b3d3a9c8317e4f059be456491be979cbc9984fc53f403046f5061` |
| MakeHuman system assets | `makehuman_system_assets_cc0.zip` | CC0 | 2026-12-22 | `b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107` |

Tool versions are pinned separately: Blender 4.2.3 LTS and MPFB2 source commit `30c159e4632ce72a6c0c6ec9650987cf432608cc`. The archive hashes and tool versions are reproduced in the CI inspection artifact and workflow.

**Release license gate:** the exact CC-BY creator attribution strings for the shorts and sneakers must be extracted from the pack metadata and copied into shipped credits before either derived asset is included in a release. These assets remain diagnostic candidates; do not ship them until attribution is verified. The current artifact proves archive identity, not that every candidate is suitable for final character art.
