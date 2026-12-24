#!/usr/bin/env bash
set -euo pipefail

readonly SOURCE_URL="https://quaternius.itch.io/universal-base-characters/download/15861669"
readonly EXPECTED_ARCHIVE="Universal Base Characters[Standard].zip"
readonly OUT_DIR="${WILDRUNE_CHARACTER_INSPECTION_DIR:-build/character-inspection}"
readonly WORK_DIR="${RUNNER_TEMP:-/tmp}/wildrune-quaternius-standard"
readonly ARCHIVE_PATH="$WORK_DIR/$EXPECTED_ARCHIVE"
readonly EXTRACT_DIR="$WORK_DIR/extracted"

mkdir -p "$OUT_DIR" "$WORK_DIR" "$EXTRACT_DIR"
if [[ -n "${WILDRUNE_CHARACTER_ARCHIVE:-}" ]]; then
  test -f "$WILDRUNE_CHARACTER_ARCHIVE"
  cp "$WILDRUNE_CHARACTER_ARCHIVE" "$ARCHIVE_PATH"
else
  echo "Downloading the free Standard archive from the official Quaternius itch.io endpoint."
  curl --fail --location --retry 2 --retry-all-errors --connect-timeout 30 --max-time 720 \
    --user-agent "WILDRUNE-V1-CC0-Asset-Verification/1.0" \
    "$SOURCE_URL" --output "$ARCHIVE_PATH"
fi

file "$ARCHIVE_PATH" | tee "$OUT_DIR/archive-file-type.txt"
unzip -tq "$ARCHIVE_PATH"
ARCHIVE_SHA="$(sha256sum "$ARCHIVE_PATH" | awk '{print $1}')"
ARCHIVE_BYTES="$(stat -c '%s' "$ARCHIVE_PATH")"
unzip -q "$ARCHIVE_PATH" -d "$EXTRACT_DIR"

find "$EXTRACT_DIR" -type f -printf '%P\t%s bytes\n' | sort > "$OUT_DIR/archive-file-inventory.txt"
find "$EXTRACT_DIR" -type f -iname '*license*.txt' -print | sort > "$OUT_DIR/license-candidates.txt"
if [[ ! -s "$OUT_DIR/license-candidates.txt" ]]; then
  echo "No bundled license text file found in the Standard archive." >&2
  exit 1
fi

: > "$OUT_DIR/license-excerpts.txt"
while IFS= read -r license_path; do
  echo "===== $license_path =====" >> "$OUT_DIR/license-excerpts.txt"
  cat "$license_path" >> "$OUT_DIR/license-excerpts.txt"
  printf '\n' >> "$OUT_DIR/license-excerpts.txt"
done < "$OUT_DIR/license-candidates.txt"

if ! grep -Eiq 'CC0[[:space:]]+1\.0|Creative Commons Zero|Public Domain Dedication' "$OUT_DIR/license-excerpts.txt"; then
  echo "The bundled license does not identify CC0 1.0 / Creative Commons Zero." >&2
  exit 1
fi
if ! grep -Eiq 'creativecommons\.org/publicdomain/zero/1\.0' "$OUT_DIR/license-excerpts.txt"; then
  echo "The bundled license does not link to the CC0 1.0 legal code." >&2
  exit 1
fi

find "$EXTRACT_DIR" -type f \( -iname '*.glb' -o -iname '*.gltf' -o -iname '*.fbx' -o -iname '*.blend' \) -printf '%P\t%s bytes\n' | sort > "$OUT_DIR/model-files.txt"
if [[ ! -s "$OUT_DIR/model-files.txt" ]]; then
  echo "No supported humanoid model files were found in the Standard archive." >&2
  exit 1
fi

python3 - "$OUT_DIR" "$ARCHIVE_SHA" "$ARCHIVE_BYTES" "$SOURCE_URL" "$EXPECTED_ARCHIVE" "$OUT_DIR/license-candidates.txt" <<'PY'
import hashlib,json,os,sys
out,archive_sha,archive_bytes,source,archive_name,license_list=sys.argv[1:]
licenses=[]
for line in open(license_list,encoding="utf-8"):
    path=line.rstrip("\n")
    with open(path,"rb") as stream: data=stream.read()
    licenses.append({"path":os.path.relpath(path,os.environ.get("RUNNER_TEMP","/tmp")),"sha256":hashlib.sha256(data).hexdigest(),"bytes":len(data)})
result={
 "sourceUrl":source,
 "archiveName":archive_name,
 "archiveBytes":int(archive_bytes),
 "archiveSha256":archive_sha,
 "licenseCandidates":licenses,
 "licenseTermsMatched":"CC0 1.0 Universal / Creative Commons Zero and official legal-code URL",
 "inspectionStatus":"archive-valid-and-bundled-license-is-cc0"
}
with open(os.path.join(out,"archive-inspection.json"),"w",encoding="utf-8") as f:
    json.dump(result,f,indent=2)
    f.write("\n")
PY

cp "$ARCHIVE_PATH" "$OUT_DIR/"
mkdir -p "$OUT_DIR/licenses"
while IFS= read -r license_path; do cp "$license_path" "$OUT_DIR/licenses/"; done < "$OUT_DIR/license-candidates.txt"
echo "Quaternius Standard archive integrity and bundled CC0 license inspection completed."
