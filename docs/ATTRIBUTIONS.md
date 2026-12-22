# WILDRUNE Asset Attributions

This ledger records asset inputs currently used by the diagnostic character authoring pipeline. Diagnostic scenes are not release-ready models. CC-BY assets require attribution in the shipped credits and distribution metadata. Do not omit these credits when exporting derived assets.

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