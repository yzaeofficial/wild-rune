# WILDRUNE Asset Attributions

## WILDRUNE v1 character base

Quaternius Universal Base Characters — free Standard archive, itch.io file ID 7251445. The Standard archive was downloaded through the publisher's official no-payment download flow; no account was created and no payment was made. The paid Source archive was not accessed.

- Source: https://quaternius.itch.io/universal-base-characters
- Archive: Universal Base Characters[Standard].zip
- Archive SHA-256: fdbf1804c90dfc1ea03e992bff7da2dfd1a79318e13270a660180f9308455f40
- Bundled license: web/assets/characters/licenses/License_Standard.txt
- Bundled license SHA-256: 0f4beaf0fe360a7732e58bbe3dbf60a2422367fbea60cb9ea4add968f383268e
- Converted GLB: web/assets/characters/wildrune_female.glb
- GLB SHA-256: 762b6deb53ffe401db10c9d9cbccd024f8831c7c96e290a77352c32078d99268
- Source GLTF: Base Characters/Godot - UE/Superhero_Female_FullBody.gltf
- Source GLTF SHA-256: adedf28000a0716f689b009a70314506fc62f827498f77ba852acb5610f3f3f4
- Rig: 65 joints; source animation clips: 0 (movement clips are a separate pending Q3 task).
- Image assets: embedded in GLB; resized to a maximum dimension of 1024 px by the character asset workflow.

### Bundled license text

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

### Tooling

- tools/characters/pack_quaternius_gltf.mjs: original WILDRUNE conversion script in this repository.
- ImageMagick: used only in CI to downsample referenced PNG textures to the v1 1024 px cap; version is recorded in the character inspection artifact.
- No runtime third-party script, analytics or paid asset service is introduced by this conversion.
