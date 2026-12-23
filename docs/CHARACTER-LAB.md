# WILDRUNE Character Creator Foundation

**Branch:** `feature/character-creator-foundation`  
**Purpose:** First implementation batch for live appearance customization, built on the isolated Character Lab.

## Implemented in this batch

- Live skin-tone tint controls for body materials whose names identify skin, body, face or head.
- Live hair-color tint controls for hair/brow materials.
- A restrained overall scale control, presented as a provisional height control.
- Existing face, full-body and profile inspection views.
- Existing animation preview, orbit and pinch/wheel camera controls.

## Known limitations

- Overall scale is proportional scaling, not anatomically independent height adjustment.
- The current GLB set contains one face, one hairstyle, one coat, one trouser set and one pair of boots.
- Face morphs, face presets, additional hairstyles, a default T-shirt/shorts set and modular wardrobe items are not implemented in this batch.
- Material recoloring only affects meshes whose material names match the relevant skin/hair terms. If source material naming differs, a control may not affect the expected surface; this must be checked in the preview.
- This is a customization foundation, not an accepted final character model. Visual approval remains blocked until the model itself is improved and reviewed.

## Validation and release

The build script downloads pinned CC0-1.0 GLBs and checks byte sizes and Git blob hashes. The branch should receive a dedicated Vercel Preview only after its CI checks pass. No production deployment, real-money purchase path, or merge to main is in scope.
