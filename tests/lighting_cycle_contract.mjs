import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html=readFileSync("web/index.html","utf8");
const runtime=readFileSync("web/src/main3d.ts","utf8");
assert.ok(html.includes('id="menu-lighting-cycle-button"'),"lighting cycle control is present in settings");
assert.ok(runtime.includes('menuLightingCycle: required<HTMLButtonElement>("menu-lighting-cycle-button")'),"lighting cycle control is bound");
assert.ok(runtime.includes('ui.menuLightingCycle.addEventListener("click",toggleLightingCycle)'),"lighting cycle toggle is wired");
assert.ok(runtime.includes('lightingCycle: lightingCycleEnabled'),"lighting cycle preference persists");
assert.ok(runtime.includes('typeof parsed.lightingCycle === "boolean"'),"lighting cycle preference restores");
assert.ok(runtime.includes('LIGHTING_PRESET_DURATION_MS=120_000'),"lighting changes slowly rather than every frame");
for(const name of ["Dawn","Daylight","Dusk"]) assert.ok(runtime.includes('name:"'+name+'"'),"lighting preset exists: "+name);
for(const field of ["scene.clearColor.copyFrom(preset.clear)","scene.fogColor.copyFrom(preset.fog)","hemi.intensity=preset.ambient","sun.intensity=preset.sun"])
  assert.ok(runtime.includes(field),"lighting preset applies "+field);
assert.ok(runtime.includes("if(!paused && dt>0){updateLightingCycle(dt);updateRainEffect(dt);}"),"lighting and weather clocks pause with gameplay");
console.log("WILDRUNE lighting cycle contract passed.");
