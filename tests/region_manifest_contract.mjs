import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const manifest = readFileSync("web/src/regions.ts", "utf8");
const worldCore = readFileSync("engine/src/world.cpp", "utf8");
const ids = ["veiled-grove", "forgotten-hollow", "ancient-reach"];
const orderStart = manifest.indexOf("export const REGION_ORDER");
const orderEnd = manifest.indexOf("];", orderStart);
const order = manifest.slice(orderStart, orderEnd);
for (const id of ids) assert.ok(order.includes('"'+id+'"'), "region order includes "+id);
assert.ok(order.indexOf('"veiled-grove"') < order.indexOf('"forgotten-hollow"'));
assert.ok(order.indexOf('"forgotten-hollow"') < order.indexOf('"ancient-reach"'));

const starts = ids.map(id => manifest.search(new RegExp('id:\\s*"'+id+'"')));
assert.ok(starts.every(index => index >= 0), "all three region definitions exist");
const types = [];
for (let i=0;i<ids.length;i+=1) {
  const block = manifest.slice(starts[i], starts[i+1] ?? manifest.length);
  assert.ok(/water:\s*\{\s*kind:\s*"(pond|river)"/.test(block), ids[i]+" defines a pond or river");
  assert.ok(/herbNodes:\s*\[\s*\{/.test(block), ids[i]+" defines herb nodes");
  assert.ok(/yield:\s*[1-9]/.test(block), ids[i]+" herb nodes have positive yields");
  assert.ok(/respawnSeconds:\s*[1-9]/.test(block), ids[i]+" herb nodes define respawn timers");
  assert.ok(/ruin:\s*\{\s*position:\s*\{[^}]+\}\s*,\s*width:\s*[\d.]+\s*,\s*height:\s*[\d.]+/.test(block), ids[i]+" defines a bounded ruin structure");
  for (const field of [
    "name:", "entryPoint:", "exitPoint:", "terrain:", "water:", "ruin:", "vegetation:", "herbNodes:",
    "lighting:", "ambience:", "resourceNodes:", "spiritSpawns:", "creatures:",
    "puzzles:", "runestone:", "restoration:", "objectives:",
    "discoveries:", "transitions:", "budget:"
  ]) assert.ok(block.includes(field), ids[i]+" defines "+field);
  assert.ok(/puzzles:\s*\[\s*\{[\s\S]*?targetId:\s*\d+/.test(block), ids[i]+" puzzle has a numeric target ID");
  assert.ok(/runestone:\s*\{[^}]*targetId:\s*\d+/.test(block), ids[i]+" runestone has a numeric target ID");
  assert.ok([...block.matchAll(/discoveries:\s*\[([\s\S]*?)\]/g)][0]?.[1]?.match(/targetId:\s*\d+/g)?.length >= 3, ids[i]+" discoveries have numeric target IDs");
  const puzzle = block.match(/type:\s*"(sequence|flow-routing|light-alignment)"/);
  assert.ok(puzzle, ids[i]+" defines a supported puzzle type");
  types.push(puzzle[1]);
  const budget = block.match(/budget:\s*\{([^}]+)\}/);
  assert.ok(budget, ids[i]+" declares a budget");
  const values = Object.fromEntries([...budget[1].matchAll(/(triangles|drawCalls|textureMemoryMiB|maxTextureDimension|characterGlbMiB|regionPayloadMiB):\s*(\d+)/g)].map(m=>[m[1],Number(m[2])]));
  assert.deepEqual(Object.keys(values).sort(), [
    "characterGlbMiB","drawCalls","maxTextureDimension","regionPayloadMiB","textureMemoryMiB","triangles"
  ].sort(), ids[i]+" has the complete budget schema");
  assert.ok(values.triangles <= 60000 && values.drawCalls <= 100);
  assert.ok(values.textureMemoryMiB <= 32 && values.maxTextureDimension <= 1024);
  assert.ok(values.characterGlbMiB <= 8 && values.regionPayloadMiB <= 50);
}
assert.equal(new Set(types).size, 3, "each region has a distinct puzzle type");
const groveBlock=manifest.slice(starts[0],starts[1]);
const groveResources=groveBlock.match(/resourceNodes:\s*\[([\s\S]*?)\]/)?.[1]??"";
assert.equal([...groveResources.matchAll(/kind:"wood"/g)].length,3,"Grove provides three wood nodes for crafting and restoration.");
assert.equal([...groveResources.matchAll(/kind:"stone"/g)].length,3,"Grove provides three stone nodes for crafting and restoration.");
assert.ok(groveBlock.includes("materialRequirements:{wood:1,stone:1}"),"Grove reserves one wood and one stone for its runestone.");
assert.ok(/\{9,true,\{4,7\}\}/.test(worldCore)&&/\{10,true,\{-8,-7\}\}/.test(worldCore)&&/\{11,false,\{8\.5F,1\.5F\}\}/.test(worldCore),"WorldCore mirrors all three additional Grove resource nodes.");
assert.ok(/5,\{8,-3\},1,1,6,3,0/.test(worldCore),"WorldCore Grove runestone costs match the region manifest.");
for (const id of ids) assert.ok(worldCore.includes('"'+id+'"'), "WorldCore config includes "+id);
for (const puzzle of ["Sequence", "FlowRouting", "LightAlignment"]) {
  assert.ok(worldCore.includes("WorldPuzzleType::"+puzzle), "WorldCore supports "+puzzle);
}
assert.ok(/targetAngles:\[20,145,265\]/.test(manifest), "Ancient Reach target angles match WorldCore.");
assert.ok(/kAngles\{20,145,265\}/.test(worldCore), "WorldCore light-alignment target angles are explicit.");
console.log("WILDRUNE three-region manifest contract passed.");
