import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const scene=readFileSync("web/src/regionScene.ts","utf8");
for(const marker of [
  "createRegionScene(scene: Scene, region: RegionDefinition)",
  "region.terrain.height","region.vegetation.treeSpots","region.vegetation.rockOutcrops",
  "region.water","waterSurface","waterMaterial","waterKind:region.water.kind",
  "region.ruin","ruinMeshes",'kind:"ruin"',"region.herbNodes","herbMeshes",'kind:"herb"',"herbSource.createInstance","CreateBox",
  "region.resourceNodes","region.spiritSpawns","region.puzzles[0]",
  "region.runestone","region.discoveries","region.restoration.sproutSpots",
  "region.restoration.fireflySpawns","region.exitPoint",
  "setRouteOpen(open:boolean)","setRestored(restored:boolean)",
  "dispose(){root.dispose(false,false)"
]) assert.ok(scene.includes(marker),"region scene builder includes "+marker);
assert.ok(scene.includes('puzzle.type==="sequence"')&&scene.includes('puzzle.type==="flow-routing"')&&scene.includes('puzzle.type==="light-alignment"'));
assert.ok(scene.includes("materials.forEach(material=>material.dispose())"),"scene materials unload with the region");
console.log("WILDRUNE data-driven region scene contract passed.");
