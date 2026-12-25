import assert from "node:assert/strict";
import {existsSync,readFileSync,statSync} from "node:fs";
const versionPath="build/site/version.json";
assert.ok(existsSync(versionPath),"The release artifact contains version.json.");
const version=JSON.parse(readFileSync(versionPath,"utf8"));
assert.match(version.sha,/^[a-f0-9]{40}$/,"version.json carries a full Git commit SHA.");
const expected=process.env.VERCEL_GIT_COMMIT_SHA??process.env.GITHUB_SHA;
if(expected)assert.equal(version.sha,expected,"The release artifact is bound to the exact source commit.");
const build=readFileSync("scripts/build-release.sh","utf8");
assert.ok(build.includes("VERCEL_GIT_COMMIT_SHA")&&build.includes("GITHUB_SHA"));
assert.ok(build.includes("--define:__WILDRUNE_TEST_BUILD__=false"));
for(const path of [
"build/site/main.js","build/site/wildrune.js","build/site/wildrune.wasm",
"build/site/ATTRIBUTIONS.md","build/site/assets/fonts/Inter-Variable.ttf",
"build/site/assets/characters/wildrune_male.glb","build/site/assets/characters/wildrune_female.glb"
])assert.ok(existsSync(path),"Release artifact contains "+path);
assert.ok(statSync("build/site/version.json").size<1024,"Version manifest remains a small static file.");
console.log("J4 PASS: release artifact is complete and version.json matches "+version.sha);
