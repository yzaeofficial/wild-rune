#!/usr/bin/env bash
set -euo pipefail

npm install --no-save --no-package-lock --no-audit --no-fund \
  @babylonjs/core@9.40.0 @babylonjs/loaders@9.40.0 esbuild@0.28.2 typescript@7.1.2

npx tsc --strict --noEmit --target ES2022 --module ES2022 --moduleResolution bundler web/src/character-lab.ts

out="web/lab-dist"
assets="$out/assets/characters"
mkdir -p "$assets"
npx esbuild web/src/character-lab.ts --bundle --minify --format=esm \
  --platform=browser --target=es2022 --outfile="$out/character-lab.js"
cp web/character-lab.html "$out/index.html"
cp web/character-lab.css "$out/character-lab.css"
cp web/assets/characters/manifest.json "$assets/manifest.json"

source_commit="e41b9b4368fe923ea2d83e4e635b898ce233d815"
source_base="https://raw.githubusercontent.com/kblood/CharacterCreator/$source_commit"

fetch_asset() {
  local target="$1" source="$2" expected_bytes="$3" expected_blob="$4"
  local destination="$assets/$target"
  curl --fail --location --silent --show-error --retry 3 --retry-all-errors \
    --connect-timeout 20 --max-time 180 "$source_base/$source" --output "$destination"
  test "$(stat --format='%s' "$destination")" = "$expected_bytes"
  test "$(git hash-object "$destination")" = "$expected_blob"
  echo "Verified $target"
}

fetch_asset traveler_body.glb output/base_body_anim.glb 8212156 bdbdab04eb85903e46c56ff56c7a1ea0cbe9c78b
fetch_asset traveler_hair.glb output/hair_short02.glb 1103288 55243e1eb018ca44bd890f9acacb8c874eeb96f8
fetch_asset traveler_hair_short04.glb output/hair_short04.glb 1132824 2be20f473553de135a73c04bcfaaa4b66ccca674
fetch_asset traveler_tshirt.glb output/clothing_tshirt.glb 388104 ce7966dfd52c4bc6158e1e3b21969e6a63b066da
fetch_asset traveler_shorts.glb output/clothing_shorts.glb 242008 28ad2e22376347539ebd63a6620f095241385799
fetch_asset traveler_shoes.glb output/clothing_shoes.glb 847684 aab06a01a235242c7e8aac4fda83278c6e0b42f4
fetch_asset traveler_coat.glb output/clothing_trenchcoat.glb 1006900 ea73729ee8d6215147231d900a2224399e6ca5fc
fetch_asset traveler_pants.glb output/clothing_jeans.glb 428704 10b38785efef7196bc9903c9d8cdf236d28dc584
fetch_asset traveler_boots.glb output/clothing_boots.glb 696608 7fea477d6496c9ccbfc4694a06ecebe9ed80abec

echo "Character Lab static output prepared at $out"
