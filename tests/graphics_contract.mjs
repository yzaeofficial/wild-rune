import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {shouldEnableRain} from "../web/src/graphics.ts";
const runtime=readFileSync(new URL("../web/src/main3d.ts",import.meta.url),"utf8");
assert.equal(shouldEnableRain("veiled-grove",false,false),false);
assert.equal(shouldEnableRain("forgotten-hollow",false,false),false);
assert.equal(shouldEnableRain("ancient-reach",false,false),true);
assert.equal(shouldEnableRain("ancient-reach",true,false),false);
assert.equal(shouldEnableRain("ancient-reach",false,true),false);
assert.ok(runtime.includes("const lightingPresets = [")&&runtime.includes("lightingPresets.length")&&runtime.includes("applyLightingPreset(index)"),
  "The three lighting presets must be selected through the settings cycle.");
assert.ok(runtime.includes("shouldEnableRain(activeRegionDefinition.id,isLowMemoryDevice(),reducedMotion)"),
  "Rain must be gated by zone, low-memory detection and reduced-motion settings.");
console.log("Lighting preset and zone-three rain contracts passed.");
