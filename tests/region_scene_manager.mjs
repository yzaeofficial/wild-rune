import assert from "node:assert/strict";
import { NullEngine, Scene } from "@babylonjs/core";
import { REGION_BY_ID, REGION_ORDER } from "../web/src/regions";
import { RegionSceneManager } from "../web/src/regionSceneManager";
const engine = new NullEngine();
const scene = new Scene(engine);
const manager = new RegionSceneManager(scene);
const measurements: Array<{region:string;triangles:number;meshCount:number}> = [];
for (const regionId of REGION_ORDER) {
  const region = REGION_BY_ID[regionId];
  const handle = manager.activate(regionId);
  assert.equal(handle.region.id, regionId);
  assert.equal(manager.current, handle);
  const meshes = handle.root.getChildMeshes(false);
  const triangles = meshes.reduce((sum, mesh) => sum + Math.floor((mesh.getTotalIndices() ?? 0) / 3), 0);
  assert.ok(triangles <= region.budget.triangles, regionId + " triangle budget exceeded: " + triangles + " > " + region.budget.triangles);
  assert.ok(meshes.length <= region.budget.drawCalls, regionId + " draw-call upper bound exceeded: " + meshes.length + " > " + region.budget.drawCalls);
  measurements.push({region:regionId,triangles,meshCount:meshes.length});
  const previousIndex = REGION_ORDER.indexOf(regionId) - 1;
  if (previousIndex >= 0) {
    const previousId = REGION_ORDER[previousIndex];
    assert.equal(scene.meshes.some(mesh => mesh.name.startsWith(previousId + "-")), false, previousId + " meshes must unload before " + regionId);
  }
}
const current = manager.current;
assert.ok(current);
assert.equal(manager.activate(current.region.id), current);
manager.dispose();
assert.equal(current.root.isDisposed(), true);
assert.equal(manager.current, null);
assert.equal(scene.meshes.some(mesh => mesh.name.startsWith("ancient-reach-")), false);
scene.dispose();
engine.dispose();
console.log("Region scene manager lifecycle and geometry budgets passed: " + JSON.stringify(measurements));
