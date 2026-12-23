# WILDRUNE Character Visual Reference

**Status:** User-supplied visual target. This specification is the acceptance reference for the male and female playable characters.  
**Reference received:** 2026-12-22  
**Scope:** Character appearance and customization; not a replacement for the technical rig/animation contract.

## Overall direction

- Semi-realistic, polished fantasy-game character art.
- Clean, readable silhouettes and carefully finished face, hair, fabric, seams, and footwear.
- Present characters at full height for front, side, and rear inspection, with separate close views of the face.
- Keep both character designs visually consistent as members of the same game world: dark athletic clothing, restrained light trim, matching low-top sneakers, and a small WILDRUNE-style emblem.
- Do not substitute a generic base-human render, mannequin, or untextured prototype for the reference.

## Male playable character

### Head and hair
- Young adult male presentation with a refined, youthful face and defined but natural facial features.
- Dark, near-black hair with medium length and layered, tousled volume.
- Hair falls forward in loose textured fringe across the forehead, with layered volume around the crown and sides.
- Preserve the reference's recognizable front and side silhouette. A short, close-cropped, spiky, or slicked-back substitute is not an equivalent match.

### Clothing and footwear
- Fitted black short-sleeve crew-neck athletic shirt.
- Small, understated light-colored angular/WILDRUNE emblem on the left chest.
- Black athletic shorts with a light side stripe/piping and a small matching emblem near the lower hem.
- White/grey low-top sneakers with visible laces, layered panels, and a light sole.
- Keep the materials predominantly black, with restrained white/grey trim. Avoid unrelated logos and text.

## Female playable character

### Head and hair
- Young adult female presentation with a soft, refined face and natural proportions.
- Dark brown/near-black hair tied back in a high ponytail.
- Keep loose fringe/bangs and fine face-framing strands around the temples and cheeks.
- Preserve the reference's front and side hair silhouette. A tight bun or plain short bob without the loose strands is not an equivalent match.

### Clothing and footwear
- Black sleeveless cropped athletic top with a clean neckline and fitted silhouette.
- Black athletic shorts with light edge piping and a visible light drawstring at the waist.
- White/grey low-top sneakers matching the male character's footwear language.
- Keep the palette coordinated with the male design without adding unrelated logos or text.

## Customization requirements

The character-selection/customization experience must eventually support all six categories shown in the reference board:

1. Face shape.
2. Hairstyle.
3. Hair color.
4. Skin tone.
5. Clothing.
6. Accessories.

The current runtime prototype exposes only a subset of these controls. Do not describe the full customization system as implemented until each category has working selectable options, appropriate model/material support, persistence, and in-game verification.

Customization should preserve the characters' authored rig, animation compatibility, and visual coherence. Options must not produce clipping, broken skinning, or missing material assignments.

## Required art-review views

For each character and each accepted hairstyle:
- Front full-body view.
- Side full-body view.
- Rear full-body view.
- Front face close-up.
- Side face close-up.
- In-game third-person view at the normal gameplay camera distance.

Review clothing fit, hair silhouette, face details, material response, trim/emblem placement, and shoe shape. The full-body views must frame the character consistently; stray hair or accessory geometry must not distort the camera bounds.

## Acceptance rules

- Compare the actual authored output to the user-supplied board, not merely to the names of downloaded asset-pack entries.
- Source-pack assets are starting geometry only. Modify, fit, recolor, or replace them as needed to meet the target.
- A candidate hairstyle or clothing item that visibly differs from the target remains unaccepted, even if it imports and deforms.
- Both characters must have equivalent visual finish and the required customization slots.
- Final GLBs must separately pass skeleton, skinning, material, hairstyle variant, animation, size-budget, and runtime checks.
- No placeholder or diagnostic prototype may be marked runtime-ready to satisfy CI.

## Current implementation gap

The existing MPFB2 dressed scenes are inspection prototypes only. The selected asset-pack hairstyles and garments have not yet passed visual acceptance. The previous male second-hair candidate was replaced with a cleaner alternate, but it remains a candidate pending the corrected render review. The currently wired runtime controls cover character model selection, skin tone, hair color, and hairstyle only; face shape, clothing, and accessories remain unimplemented.
