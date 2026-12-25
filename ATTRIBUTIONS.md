# WILDRUNE Asset Attributions

## WILDRUNE v1 CC0 character assets

Quaternius Universal Base Characters, free Standard archive (itch.io file ID 7251445). The archive was retrieved through the official no-payment flow. No account was created and no payment was made. The paid Source archive was not used.

- Official pack: https://quaternius.itch.io/universal-base-characters
- Archive: Universal Base Characters[Standard].zip
- Archive SHA-256: fdbf1804c90dfc1ea03e992bff7da2dfd1a79318e13270a660180f9308455f40
- License text: web/assets/characters/licenses/License_Standard.txt
- License SHA-256: 0f4beaf0fe360a7732e58bbe3dbf60a2422367fbea60cb9ea4add968f383268e
- License: CC0 1.0 Universal; public-domain dedication; legal code: https://creativecommons.org/publicdomain/zero/1.0/

## Player base models

### female rigged humanoid base
- Source: https://quaternius.itch.io/universal-base-characters
- Archive: Universal Base Characters[Standard].zip
- Archive SHA-256: fdbf1804c90dfc1ea03e992bff7da2dfd1a79318e13270a660180f9308455f40
- Bundled CC0 license: web/assets/characters/licenses/License_Standard.txt (SHA-256 0f4beaf0fe360a7732e58bbe3dbf60a2422367fbea60cb9ea4add968f383268e)
- Source GLTF: Base Characters/Godot - UE/Superhero_Female_FullBody.gltf (SHA-256 adedf28000a0716f689b009a70314506fc62f827498f77ba852acb5610f3f3f4)
- Release GLB: web/assets/characters/wildrune_female.glb (SHA-256 e2f04abadab8c989a9643daa26e19beff9f117de879a5b48d4f165d2c1d914fa)
- Rig joints: 65; source animation clips: 0. Runtime-authored keyframe clips are implemented separately.
- Binary size: 5149216 bytes

### male rigged humanoid base
- Source: https://quaternius.itch.io/universal-base-characters
- Archive: Universal Base Characters[Standard].zip
- Archive SHA-256: fdbf1804c90dfc1ea03e992bff7da2dfd1a79318e13270a660180f9308455f40
- Bundled CC0 license: web/assets/characters/licenses/License_Standard.txt (SHA-256 0f4beaf0fe360a7732e58bbe3dbf60a2422367fbea60cb9ea4add968f383268e)
- Source GLTF: Base Characters/Godot - UE/Superhero_Male_FullBody.gltf (SHA-256 e7fcea214ecf8855afbf910b50de6f9c7d1decfb71ca28bad8a4481452dafeb4)
- Release GLB: web/assets/characters/wildrune_male.glb (SHA-256 2f52efae1d2c562b9f46d6c06f26b7e2b81e9bbe46d29c62e9a49cac8a8a518d)
- Rig joints: 65; source animation clips: 0. Runtime-authored keyframe clips are implemented separately.
- Binary size: 4622720 bytes

## Hairstyle meshes

### female two-style hair asset
- Source: https://quaternius.itch.io/universal-base-characters
- Archive: Universal Base Characters[Standard].zip
- Archive SHA-256: fdbf1804c90dfc1ea03e992bff7da2dfd1a79318e13270a660180f9308455f40
- Bundled CC0 license: web/assets/characters/licenses/License_Standard.txt (SHA-256 0f4beaf0fe360a7732e58bbe3dbf60a2422367fbea60cb9ea4add968f383268e)
- Source GLTF 1: Hairstyles/Rigged to Head Bone/glTF (Godot -Unreal)/Hair_Buns.gltf (SHA-256 cbdd6f509ec8f1021361b53da6fa1a077b95762ebc8bc2d8acae59bb0cb263c1)
- Source GLTF 2: Hairstyles/Rigged to Head Bone/glTF (Godot -Unreal)/Hair_Long.gltf (SHA-256 27e2c63e8f98c79fb600268ffcc92b36c621b8653b5a7dcbadb08328f3f887a9)
- Release GLB: web/assets/characters/wildrune_hair_female.glb (SHA-256 e191069f066a8461878b8d9cc6af51ee594037e0e584e34687d904c413fb753a)
- Rig joints: 65; hairstyle variants: WILDRUNE_HAIR_STYLE_1, WILDRUNE_HAIR_STYLE_2
- Binary size: 2502664 bytes

### male two-style hair asset
- Source: https://quaternius.itch.io/universal-base-characters
- Archive: Universal Base Characters[Standard].zip
- Archive SHA-256: fdbf1804c90dfc1ea03e992bff7da2dfd1a79318e13270a660180f9308455f40
- Bundled CC0 license: web/assets/characters/licenses/License_Standard.txt (SHA-256 0f4beaf0fe360a7732e58bbe3dbf60a2422367fbea60cb9ea4add968f383268e)
- Source GLTF 1: Hairstyles/Rigged to Head Bone/glTF (Godot -Unreal)/Hair_SimpleParted.gltf (SHA-256 fe0f354d7f95d83d38e15c60794dcc063fa4d60550706f3d7ba51491cdc07c56)
- Source GLTF 2: Hairstyles/Rigged to Head Bone/glTF (Godot -Unreal)/Hair_Buzzed.gltf (SHA-256 6e709c691d4feccda9788df917bf9604e751f02da21cee2bc81bcc3d26b3b580)
- Release GLB: web/assets/characters/wildrune_hair_male.glb (SHA-256 1643cb7424f53921edf1c0d3b036cd563511aa0f5c92765316778bf51f3f28df)
- Rig joints: 65; hairstyle variants: WILDRUNE_HAIR_STYLE_1, WILDRUNE_HAIR_STYLE_2
- Binary size: 1822992 bytes

## Build tools

- tools/characters/pack_quaternius_gltf.mjs: original repository converter for self-contained rigged base GLBs.
- tools/characters/pack_quaternius_hair_variants.mjs: original repository converter for two rigged hairstyle variants per character.
- ImageMagick (CI build-time only): downsamples model textures to the 1024 px cap.

### Exact bundled license text

This is the standard FREE version of the Universal Base Characters Kit, which only contains 
a portion of the models . You can buy the SOURCE version which has all the models with rigged .blends,
and Unity(URP), Unreal Engine and Godot projects
with custom shaders already set up.

You can get the other version from the website https://quaternius.com

-------------------------------------------------------
License:
CC0 1.0 Universal (CC0 1.0) 
Public Domain Dedication
https://creativecommons.org/publicdomain/zero/1.0/

------------------------------------------------------
Models by @Quaternius
Consider supporting me on Patreon!

https://www.patreon.com/quaternius

-------------------------------------------------------
Join the Discord Server:
https://discord.gg/vJqnRUYRfT


## User-interface font

- Family: Inter variable font, `Inter[opsz,wght].ttf`.
- Source: https://github.com/google/fonts/tree/ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9/ofl/inter
- Source repository revision: `ba5b6e57f9ba58c967fbe54dafb5eaa12fcc77c9`
- Release file: `web/assets/fonts/Inter-Variable.ttf`
- SHA-256: `29160a80ff49ddcab2c97711247e08b1fab27a484a329ce8b813d820dc559031`
- License: SIL Open Font License 1.1.
- Bundled license: `web/assets/fonts/OFL.txt`
- License SHA-256: `5b9321a4298cfeb6b34354164a1c3afc3db114569984c502b9b35d988fd58c57`
- The font is self-hosted; no Google Fonts or other third-party runtime request is made.
