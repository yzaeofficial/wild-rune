import assert from "node:assert/strict";
import { REGION_BY_ID } from "../web/src/regions";
import { isRegionPositionBlocked } from "../web/src/worldCollision";

for (const id of ["forgotten-hollow", "ancient-reach"] as const) {
  const region = REGION_BY_ID[id];
  const tree = region.vegetation.treeSpots[0];
  const rock = region.vegetation.rockOutcrops[0];
  assert.ok(isRegionPositionBlocked(tree.x, tree.z, region), id + " blocks movement through a tree trunk");
  assert.ok(isRegionPositionBlocked(rock.x, rock.z, region), id + " blocks movement through a rock outcrop");
  assert.equal(isRegionPositionBlocked(region.entryPoint.x, region.entryPoint.z, region), false, id + " entry point remains accessible");
  assert.equal(isRegionPositionBlocked(0, 0, region), false, id + " open traversal area remains accessible");
  assert.ok(isRegionPositionBlocked(region.terrain.width, 0, region), id + " rejects movement beyond world bounds");
}
const hollow = REGION_BY_ID["forgotten-hollow"];
assert.ok(isRegionPositionBlocked(Number.NaN, 0, hollow), "non-finite movement coordinates are rejected");
console.log("World collision passed: both non-Grove regions block tree/rock penetration while preserving entry and open traversal.");
