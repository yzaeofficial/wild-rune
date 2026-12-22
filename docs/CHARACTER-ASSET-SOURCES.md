# WILDRUNE Character Asset Sources

**Status:** source discovery complete; asset application and visual fitting remain pending.

This file records candidate MakeHuman Community assets for the approved character designs. The packs are external source inputs for the Blender/MPFB2 authoring pipeline. They are not runtime-ready WILDRUNE characters and must not be copied directly into the game runtime without fitting, material work, rigging checks and visual review.

## Selected candidate sources

| Character element | Candidate asset | Pack | License | Intended use |
|---|---|---|---|---|
| Male hairstyle | `cortu_short_messy_hair` | Hair 01 | CC0 | Starting point for the layered tousled dark hairstyle |
| Female hairstyle | `rehmanpolanski_hair_bun_brown` | Hair 01 | CC0 | Starting point for tied-back hair; face-framing strands still need review |
| Male shirt | `elvs_crude_t-shirt_male` | Shirts 01 | CC0 | Starting point for fitted black crew-neck shirt |
| Female top | `toigo_camisole_top` | Shirts 01 | CC0 | Starting point only; crop and silhouette need review |
| Male shorts | `elvs_male_trouser_short_1` | Pants 03 | CC-BY | Starting point for athletic shorts |
| Female shorts | `elvs_retro_girly_shorts1` | Pants 03 | CC-BY | Starting point for athletic shorts |
| Footwear | Select after inspecting Shoes 02 | Shoes 02 | CC-BY | Candidate low shoes/sneakers; exact model must be inspected before selection |

## Source pages and downloads

- Hair 01: https://static.makehumancommunity.org/assets/assetpacks/hair01.html
  - Archive: https://files.makehumancommunity.org/asset_packs/hair01/hair01_cc0.zip
- Shirts 01: https://static.makehumancommunity.org/assets/assetpacks/shirts01.html
  - Archive: https://files.makehumancommunity.org/asset_packs/shirts01/shirts01_cc0.zip
- Pants 03: https://static.makehumancommunity.org/assets/assetpacks/pants03.html
  - Archive: https://files.makehumancommunity.org/asset_packs/pants03/pants03_ccby.zip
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

## Animation source evaluated

A separate CC0 animation donor has been identified for the Blender authoring stage:

- KinemIQ Free Game Animations: https://github.com/Kinemiq/free-game-animations
- The published source describes 35 humanoid clips on one 66-bone skeleton, including idle, walk, run, jump take-off, airborne jump and landing clips. It also provides GLB and FBX packages under CC0 1.0.
- Intended evaluation: inspect the downloaded GLB/FBX skeleton and exact clip names, then test retargeting onto the MPFB2 male and female rigs in Blender. Preserve the original source and license record.
- This is an animation-source candidate only. Its included mannequin is not an approved WILDRUNE player character and must not replace either designed character.
- No donor files have been imported into the game, and no compatibility claim is made until the clips are inspected and a retargeted export passes the runtime contract.

The repository README and license are the primary evidence for the stated contents and CC0 terms. See https://github.com/Kinemiq/free-game-animations/blob/main/LICENSE.

## Important limitations

- These are starting assets, not a claim that the reference has already been matched.
- Asset-pack thumbnails are not sufficient for acceptance; inspect the actual geometry and renders.
- The male messy-hair asset may still be shorter or differently layered than the approved reference.
- The female bun asset may not provide the required loose face-framing strands.
- The female camisole may not match the reference crop and neckline.
- The footwear pack is not selected until its contents have been inspected.
- Do not mark either character runtime-ready until the final GLBs contain the complete mesh, materials, rig and required animation clips and pass visual acceptance.
