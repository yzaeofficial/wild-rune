import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {REGION_DEFINITIONS,REGION_ORDER} from "../web/src/regions.ts";
const runtime=readFileSync(new URL("../web/src/main3d.ts",import.meta.url),"utf8");
assert.deepEqual(REGION_DEFINITIONS.map(region=>region.id),REGION_ORDER);
assert.equal(REGION_DEFINITIONS.length,3);
for(const region of REGION_DEFINITIONS){
  assert.ok(region.terrain.width>0&&region.terrain.depth>0&&region.terrain.subdivisions>0,region.id+" has authored terrain");
  assert.ok(region.vegetation.species.length>0&&region.vegetation.treeSpots.length>0&&region.vegetation.rockOutcrops.length>0,region.id+" has vegetation and rock formations");
  assert.ok(region.water.width>0&&region.water.depth>0,region.id+" has water");
  assert.ok(region.ruin.width>0&&region.ruin.height>0,region.id+" has ruins");
  assert.ok(region.runestone&&region.puzzles.length>0,region.id+" has a runestone and puzzle");
  assert.ok(region.discoveries.length>=1,region.id+" has hidden discovery locations");
  assert.ok(region.spiritSpawns.length>=1,region.id+" has a guide NPC spawn");
  assert.ok(region.lighting.sunIntensity>0&&region.ambience.profile,region.id+" has a lighting and ambience preset");
  assert.ok(runtime.includes('"'+region.id+'":['),region.id+" has a dedicated synthesized music track");
  assert.ok(region.transitions.length>0,region.id+" has a progression transition");
}
console.log("Three-region content, guides, discoveries, lighting, music and ambience contract passed.");
