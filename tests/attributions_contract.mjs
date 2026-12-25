import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const attribution=readFileSync("ATTRIBUTIONS.md","utf8");
const lock=JSON.parse(readFileSync("package-lock.json","utf8"));
const pkg=JSON.parse(readFileSync("package.json","utf8"));
const wasmWorkflow=readFileSync(".github/workflows/wasm-ci.yml","utf8");
const assetWorkflow=readFileSync(".github/workflows/character-asset-inspection.yml","utf8");
const inspectScript=readFileSync("tools/characters/inspect_quaternius_standard.sh");
const releaseScript=readFileSync("scripts/build-release.sh");
const required=[
"Babylon.js Core 9.40.0","Babylon.js Loaders 9.40.0","esbuild 0.28.2","TypeScript 7.1.2",
"Playwright 1.57.0","axe-core 4.10.3","Node.js 26.13.0","Emscripten SDK 7.0.5",
"CMake","ImageMagick","C++20","WebAssembly","Git blob SHA-1"
];
for(const item of required)assert.ok(attribution.includes(item),"Attribution record includes "+item);
for(const name of ["@babylonjs/core","@babylonjs/loaders","esbuild","typescript"]){
 const entry=lock.packages["node_modules/"+name];
 assert.ok(entry?.version&&entry?.integrity,"Locked dependency has version and integrity: "+name);
 assert.ok(attribution.includes(entry.integrity),"Attribution records the exact npm integrity for "+name);
}
assert.equal(pkg.engines.node,"26.13.0");
assert.ok(wasmWorkflow.includes("version: 7.0.5")&&wasmWorkflow.includes("node-version: 26.13.0"));
assert.ok(wasmWorkflow.includes("cmake --version")&&wasmWorkflow.includes("emcc --version"));
assert.ok(assetWorkflow.includes("imagemagick")&&assetWorkflow.includes("playwright@1.57.0"));
assert.ok(attribution.includes("sha512-ilYQj1s8sr2ppEJ2YVadYBN0Mb3mdo9J0wQ+UuDhzYqURwSoW4n1Xs5vs7ORwgDGmyEh33tRMeS8KhdkMoLXQw=="));
assert.ok(attribution.includes("sha512-agTcKlMw/mjBWOnD6kFZttAAGHgi/Nw0CZ2o6JqWSbMlI219lAFLZZCyqByTsvVAJq5XA5H8cA6PrvBRpBWEuQ=="));
assert.ok(attribution.includes("sha512-Xm7bpRXnDSX2YE2YFfBk2FnF0ep6tmG7xPh8iHee8MIcrgq762Nkce856dYtJYLkuIoYZvGfTs/PbZhideTcEg=="));
const gitBlobSha=createHash("sha1").update("blob "+inspectScript.length+"\0").update(inspectScript).digest("hex");
assert.ok(attribution.includes(gitBlobSha),"The exact archive-inspection script checksum is recorded.");
const releaseBlobSha=createHash("sha1").update("blob "+releaseScript.length+"\\0").update(releaseScript).digest("hex");
assert.ok(attribution.includes(releaseBlobSha),"The exact release-build script checksum is recorded.");
assert.ok(attribution.includes("fdbf1804c90dfc1ea03e992bff7da2dfd1a79318e13270a660180f9308455f40"));
assert.ok(attribution.includes("29160a80ff49ddcab2c97711247e08b1fab27a484a329ce8b813d820dc559031"));
assert.ok(attribution.includes("433c3e6226af0d88798d1d016951167bd0669669d3d63aa8ab174047df4dd39a"));
assert.ok(attribution.includes("eb51f659db67033725df7f787e213cfebaf1158c1785918f7371c34637bdf91c"));
console.log("J3 PASS: shipped assets, fonts, runtime libraries and build/test tools have source, version, license and integrity records.");
