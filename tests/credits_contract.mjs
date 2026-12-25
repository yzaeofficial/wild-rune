import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const html=readFileSync("web/index.html","utf8");
const attribution=readFileSync("ATTRIBUTIONS.md","utf8");
const runtime=readFileSync("web/src/main3d.ts","utf8");
assert.ok(html.includes('id="credits-list"')&&html.includes('href="./ATTRIBUTIONS.md"'),"Credits view links to the shipped attribution record.");
assert.ok(runtime.includes('fetch("./ATTRIBUTIONS.md",{cache:"no-store"})'),"Credits are generated from the attribution source at runtime.");
for(const current of ["Babylon.js","C++20","WebAssembly","Quaternius Universal Base Characters","Inter variable font","CC0 1.0 Universal","SIL Open Font License 1.1"])
  assert.ok(attribution.includes(current),"current runtime source and license are credited: "+current);
for(const excluded of ["Pants 03 and Shoes 02 asset packs (CC-BY)","Mixamo"])
  assert.ok(!attribution.includes(excluded),"unintegrated or excluded asset must not appear in shipped credits: "+excluded);
console.log("WILDRUNE runtime credits contract passed.");
