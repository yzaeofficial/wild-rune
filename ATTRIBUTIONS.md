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


## Runtime libraries, build tools and verification tools

- Babylon.js Core 9.40.0: npm package @babylonjs/core, source https://www.npmjs.com/package/@babylonjs/core, Apache-2.0. npm SHA-512 integrity: sha512-XWjjp31lrA7Oer6OmMdgoQ8Fs1Zwd9NJFhz8m4J/BX84oJ+gmzPaMQbjl2n5bQR0zwk11CFEyAleBonMw8GF3w==
- Babylon.js Loaders 9.40.0: npm package @babylonjs/loaders, source https://www.npmjs.com/package/@babylonjs/loaders, Apache-2.0. npm SHA-512 integrity: sha512-Tp91AhdU7nPq1kX+UASKxr4i3kx/SflDSWe6BxhL6YmfTCPKtHJeHW2XRL9wxx5TqLEVitkmbptkbZKxZ3e1aw==
- esbuild 0.28.2: source https://www.npmjs.com/package/esbuild, MIT. npm SHA-512 integrity: sha512-HKVLS8dvII+xoKW9kmqxbRKrnWEXfJJr/FZhhJmiqIB0e053QNYFqOBouTMO/k5sID4MvCiUCvv8b9M4h32wIA==
- TypeScript 7.1.2: source https://www.npmjs.com/package/typescript, Apache-2.0. npm SHA-512 integrity: sha512-cdQgy9zeZD9/O33DgeCRmRCC2Krndfwy28I/iE3smiIe94nXIxVHOHTWDa/uVFOXVjsUlc6IWAgtn7cGAVIEog==
- Playwright 1.57.0 and playwright-core 1.57.0: test-only browser automation, source https://www.npmjs.com/package/playwright, Apache-2.0. npm SHA-512 integrities: sha512-ilYQj1s8sr2ppEJ2YVadYBN0Mb3mdo9J0wQ+UuDhzYqURwSoW4n1Xs5vs7ORwgDGmyEh33tRMeS8KhdkMoLXQw== and sha512-agTcKlMw/mjBWOnD6kFZttAAGHgi/Nw0CZ2o6JqWSbMlI219lAFLZZCyqByTsvVAJq5XA5H8cA6PrvBRpBWEuQ==
- axe-core 4.10.3: test-only accessibility auditing, source https://www.npmjs.com/package/axe-core, MPL-2.0. npm SHA-512 integrity: sha512-Xm7bpRXnDSX2YE2YFfBk2FnF0ep6tmG7xPh8iHee8MIcrgq762Nkce856dYtJYLkuIoYZvGfTs/PbZhideTcEg==
- Node.js 26.13.0: build/test runtime, source https://nodejs.org/download/release/v26.13.0/, MIT. Exact version is pinned in package.json and CI.
- Emscripten SDK 7.0.5: C++ to WebAssembly toolchain, source https://github.com/emscripten-core/emsdk, MIT. CI pins the SDK version; LLVM components are Apache-2.0 WITH LLVM-exception and Binaryen is Apache-2.0.
- CMake: native/WebAssembly build configuration, source https://cmake.org/, BSD-3-Clause. The CI runner prints the exact installed version for each run.
- ImageMagick: CI-only image downsampling tool, source https://imagemagick.org/, ImageMagick License. Installed only in the Ubuntu 24.04 asset-inspection job; no runtime dependency.
- C++20 and WebAssembly: language/target standards used by the original gameplay core, not redistributed third-party libraries.
- First-party character conversion tools: download_quaternius_standard.mjs (Git blob SHA-1 b45bf082893c90637baac15546928ce29e720e45); inspect_quaternius_standard.sh (Git blob SHA-1 f921adf7f7bcc230dd5dc5e5f2892bea4a3ed93e); pack_quaternius_gltf.mjs (Git blob SHA-1 95a1191c6d00059a6777eedfe077f4162928a6ea); pack_quaternius_hair_variants.mjs (Git blob SHA-1 65fa8061f4f71d7b5bc10f56547e40643ddb7fa6). These are original WILDRUNE repository tools and are covered by the repository license.

- scripts/build-release.sh: original WILDRUNE production build script (version 1.0.0), source-controlled project tool, covered by the repository source license. Git blob SHA-1: 4766061cb2bf3ea3254307e8a27c30e28dcee72d. It pins Emscripten 7.0.5 and Node.js 26.13.0, builds the WASM core and self-hosted browser assets, and writes commit-bound version.json.
