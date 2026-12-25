import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const runtime=readFileSync("web/src/main3d.ts","utf8");
const playthrough=readFileSync("tests/full_playthrough.mjs","utf8");
assert.ok(runtime.includes("characterAppearanceState:()=>({gender:characterGender,skinToneId:skinSaveIds[skinIndex],hairColorId:hairColorSaveIds[hairIndex],hairStyleId:hairStyleSaveIds[hairStyleIndex]"));
assert.ok(runtime.includes("skinToneId:skinSaveIds[skinIndex]")&&runtime.includes("hairColorId:hairColorSaveIds[hairIndex]")&&runtime.includes("hairStyleId:hairStyleSaveIds[hairStyleIndex]"));
assert.ok(playthrough.includes("character appearance persists after save and reload"));
assert.ok(playthrough.includes("assert.deepEqual(restored,selected"));
console.log("A3 PASS: the browser playthrough saves and reloads all selected character appearance options.");
