# WILDRUNE Character Asset Sources

**Status:** candidate source discovery complete; visual acceptance is governed by [CHARACTER-REFERENCE.md](CHARACTER-REFERENCE.md). The user-supplied reference board is authoritative. Current source-pack candidates are not accepted merely because they import.

This file records candidate MakeHuman Community assets for the approved character designs. The packs are external source inputs for the Blender/MPFB2 authoring pipeline. They are not runtime-ready WILDRUNE characters and must not be copied directly into the game runtime without fitting, material work, rigging checks and visual review.

## Selected candidate sources

| Character element | Candidate asset | Pack | License | Intended use |
|---|---|---|---|---|
| Male hairstyle 1 | `cortu_short_messy_hair` | Hair 01 | CC0 | Primary starting point for the layered tousled dark hairstyle |
| Male hairstyle 2 | `culturalibre_hair_02` | Hair 01 | CC0 | Short swept-back alternative; replace the earlier shaggy style, which did not match the approved direction |
| Female hairstyle | `rehmanpolanski_hair_bun_brown` | Hair 01 | CC0 | Starting point for tied-back hair; face-framing strands still need review |
| Male shirt | `elvs_crude_t-shirt_male` | Shirts 01 | CC0 | Starting point for fitted black crew-neck shirt |
| Female top | `toigo_camisole_top` | Shirts 01 | CC0 | Starting point only; crop and silhouette need review |
| Male shorts | `elvs_male_trouser_short_1` | Pants 03 | CC-BY | Starting point for athletic shorts |
| Female shorts | `elvs_retro_girly_shorts1` | Pants 03 | CC-BY | Starting point for athletic shorts |
| Footwear | Select after inspecting Shoes 02 | Shoes 02 | CC-BY | Candidate low shoes/sneakers; exact model must be inspected before selection |

## Additional facial assets to evaluate

| Character element | Candidate asset | Pack | License | Intended use |
|---|---|---|---|---|
| Eyeballs | `high-poly` | MakeHuman system assets | CC0 | Fit to the MPFB base mesh so both characters have complete visible eyes |
| Eyebrow geometry | `eyebrow001` | MakeHuman system assets | CC0 | Evaluate for natural brow definition |
| Eye material | `brown` or `lightblue` | System eye materials 01 | CC0 | Candidate eye texture; final color remains a character-design decision |

The official MakeHuman Community system-assets pack lists eye meshes, eyebrow assets, eyelashes and teeth under CC0. Its system-eye-materials pack lists human eye materials under CC0. These are candidate sources only: geometry, material compatibility and fit must be verified in Blender before they are accepted. The current inspection renders visibly lack finished eyeballs, so face review is blocked until this is corrected.

## Source pages and downloads

- Hair 01: https://static.makehumancommunity.org/assets/assetpacks/hair01.html
  - Archive: https://files.makehumancommunity.org/asset_packs/hair01/hair01_cc0.zip
- Shirts 01: https://static.makehumancommunity.org/assets/assetpacks/shirts01.html
  - Archive: https://files.makehumancommunity.org/asset_packs/shirts01/shirts01_cc0.zip
- Pants 03: https://static.makehumancommunity.org/assets/assetpacks/pants03.html
  - Archive: https://files.makehumancommunity.org/asset_packs/pants03/pants03_ccby.zip
- MakeHuman system assets (CC0): https://www.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html
  - Includes system eye meshes, eyebrows, eyelashes and teeth; use only the required facial assets after inspection.
- System eye materials 01 (CC0): https://www.makehumancommunity.org/assets/assetpacks/system_eye_materials01.html
- Shoes 02: https://static.makehumancommunity.org/assets/assetpacks/shoes02.html
  - Archive: https://files.makehumancommunity.org/asset_packs/shoes02/shoes02_ccby.zip

MakeHuman Community documents these packs as checked asset archives. The listed Hair 01 and Shirts 01 assets are CC0; Pants 03 and Shoes 02 are CC-BY. Keep the source pages and exact asset names in the provenance record. CC-BY assets require the applicable author attribution to be preserved in the project credits/provenance.

## Integration requirements

1. Download and unpack the selected archives in CI; verify archive integrity and record SHA-256 for every archive.
2. Locate exact MHCLO assets by basename. Do not silently substitute a similarly named asset.
3. Fit each asset to the corresponding MPFB base human and attach it to the existing game-engine rig using MPFB2's supported asset pipeline.
4. Inspect front, side and rear renders for clipping, proportions, hairstyle silhouette and clothing fit. Reject assets that cannot be fitted cleanly.
5. Recolor clothing to the approved black/white palette and author the missing piping, drawstring, emblem, laces and layered shoe-sole details.
6. Verify that every clothing/hair mesh deforms with the rig and is included in the exported GLB.
7. Record CC-BY attributions and all archive/file hashes in the generated provenance report.

## Animation authoring

The required idle, walk, run, jump, fall and land clips must be authored or sourced from a reviewed, non-combat animation set. No animation donor has been approved yet. Do not import a mannequin as a player character or claim compatibility before inspecting the skeleton, clip names, deformation and exported GLB.

## Important limitations

- These are starting assets, not a claim that the reference has already been matched. The male shirt, both shorts, footwear, and both hairstyles must be compared directly to the supplied reference board. Replace candidates that do not reproduce the shirt fit, shorts piping/emblem, tied-back ponytail with face-framing strands, layered tousled male fringe, and matching sneaker silhouette. Do not force the reference to fit the limitations of the source packs.
- Asset-pack thumbnails are not sufficient for acceptance; inspect the actual geometry and renders.
- The male messy-hair asset may still be shorter or differently layered than the approved reference. The second male option is a short swept-back style, selected as a cleaner alternate to the shaggy style that looked too far from the approved character.
- The female bun asset may not provide the required loose face-framing strands.
- The female camisole may not match the reference crop and neckline.
- The footwear pack is not selected until its contents have been inspected.
- Do not mark either character runtime-ready until the final GLBs contain the complete mesh, materials, rig and required animation clips and pass visual acceptance.
