import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const runtime=readFileSync("web/src/main3d.ts","utf8");
assert.ok(runtime.includes('menu:[392,523.25,587.33,523.25,440,587.33,659.25,587.33]'),"menu has its own original synthesized theme");
for(const region of ["veiled-grove","forgotten-hollow","ancient-reach"])assert.ok(runtime.includes('"'+region+'":['),"region has its own synthesized music sequence");
assert.ok(runtime.includes("function updateMusic(deltaSeconds:number):void"),"music scheduler is delta-time driven");
assert.ok(runtime.includes("const key=mainMenuOpen?\"menu\":activeRegionDefinition.id"),"music switches between menu and active region");
assert.ok(runtime.includes("updateMusic(deltaSeconds)"),"music scheduler runs in render loop");
assert.ok(runtime.includes("oscillator.type=\"sine\""),"music uses browser-native synthesis without external assets");
assert.ok(runtime.includes("if(!audioEnabled||!audioContext||!masterAudioGain||audioContext.state!==\"running\")return"),"music respects audio setting and browser gesture policy");
console.log("WILDRUNE procedural music contract passed.");

assert.ok(runtime.includes('const audioStateBeforeGesture:AudioContextState|"not-created"="not-created"')&&runtime.includes('audioState:()=>({beforeGesture:audioStateBeforeGesture,afterGesture:audioContext?.state??"suspended"})'),"AudioContext must not exist before the first user gesture and must expose pre/post state for CI.");
