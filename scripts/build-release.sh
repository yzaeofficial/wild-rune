#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

readonly EMSDK_VERSION="7.0.5"
NODE_BIN_DIR="$(dirname "$(command -v node)")"

if ! command -v emcc >/dev/null 2>&1 || ! command -v emcmake >/dev/null 2>&1; then
  if [[ -n "${EMSDK:-}" && -f "$EMSDK/emsdk_env.sh" ]]; then
    source "$EMSDK/emsdk_env.sh"
  else
    EMSDK_DIR="${WILDRUNE_EMSDK_DIR:-$HOME/.cache/wildrune-emsdk}"
    if [[ ! -f "$EMSDK_DIR/emsdk" ]]; then
      mkdir -p "$(dirname "$EMSDK_DIR")"
      git clone --depth 1 https://github.com/emscripten-core/emsdk.git "$EMSDK_DIR"
    fi
    "$EMSDK_DIR/emsdk" install "$EMSDK_VERSION"
    "$EMSDK_DIR/emsdk" activate "$EMSDK_VERSION"
    source "$EMSDK_DIR/emsdk_env.sh"
  fi
  export PATH="$NODE_BIN_DIR:$PATH"
fi

command -v emcc >/dev/null 2>&1 || { echo "Emscripten compiler is unavailable." >&2; exit 1; }
command -v emcmake >/dev/null 2>&1 || { echo "Emscripten CMake wrapper is unavailable." >&2; exit 1; }
command -v cmake >/dev/null 2>&1 || { echo "CMake is unavailable." >&2; exit 1; }

if [[ "$(node --version)" != "v26.13.0" ]]; then
  echo "WILDRUNE release builds require Node.js v26.13.0; found $(node --version)." >&2
  exit 1
fi

if [[ ! -x node_modules/.bin/esbuild ]]; then
  npm ci --ignore-scripts --no-audit --no-fund
fi

emcmake cmake -S . -B build/wasm -DCMAKE_BUILD_TYPE=Release
cmake --build build/wasm --parallel 2

mkdir -p build/site
./node_modules/.bin/esbuild web/src/main3d.ts --bundle --minify --format=esm --platform=browser --target=es2022 --external:./wildrune.js --outfile=build/site/main.js --define:__WILDRUNE_TEST_BUILD__=false
cp web/index.html web/styles.css ATTRIBUTIONS.md build/site/
mkdir -p build/site/assets
cp -a web/assets/. build/site/assets/
cp build/wasm/wildrune.js build/wasm/wildrune.wasm build/site/

COMMIT_SHA="${VERCEL_GIT_COMMIT_SHA:-${GITHUB_SHA:-}}"
if [[ ! "$COMMIT_SHA" =~ ^[0-9a-f]{40}$ ]]; then
  echo "VERCEL_GIT_COMMIT_SHA or GITHUB_SHA must be a full 40-character commit SHA." >&2
  exit 1
fi
printf '{"sha":"%s"}\n' "$COMMIT_SHA" > build/site/version.json
echo "WILDRUNE release build created for $COMMIT_SHA"
