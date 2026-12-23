import assert from "node:assert/strict";
import { NullEngine, Scene } from "@babylonjs/core";
import { REGION_BY_ID, REGION_ORDER } from "../web/src/regions";
import { RegionSceneManager } from "../web/src/regionSceneManager";

const engine = new NullEngine();
const scene = new Scene(engine);
const manager = new RegionSceneManager(scene);
const measurements = [];

for (const regionId of REGION_ORDER) {
  const region = REGION_BY_ID[regionId];
  const handle = manager.activate(regionId);
  assert.equal(handle.region.id, regionId);
  assert.equal(manager.current, handle);

  const meshes = handle.root.getChildMeshes(false);
  const triangles = meshes.reduce((sum, mesh) => sum + Math.floor(mesh.getTotalIndices() / 3), 0);
  const meshUpperBound = meshes.length;
  assert.ok(triangles <= region.budget.triangles,
    regionId + " triangle budget exceeded: " + triangles + " > " + region.budget.triangles);
  assert.ok(meshUpperBound <= region.budget.drawCalls,
    regionId + " mesh/draw-call upper bound exceeded: " + meshUpperBound + " > " + region.budget.drawCalls);

  measurements.push({region:regionId,triangles,meshUpperBound,budgetTriangles:region.budget.triangles,budgetDrawCalls:region.budget.drawCalls});
  if (measurements.length > 1) {
    const previous = REGION_ORDER[measurements.length - 2];
    assert.equal(scene.meshes.some(mesh => mesh.name.startsWith(previous + "-")), false,
      previous + " meshes must be unloaded before " + regionId + " is active");
  }
}

const last = manager.current;
assert.ok(last);
const same = manager.activate(last.region.id);
assert.equal(same, last, "Reactivating current region must not duplicate scene objects");
manager.dispose();
assert.equal(last.root.isDisposed(), true, "Active region must be disposed on manager shutdown");
assert.equal(manager.current, null);
assert.equal(scene.meshes.some(mesh => mesh.name.startsWith("ancient-reach-")), false);
scene.dispose();
engine.dispose();
console.log("Region scene manager lifecycle and geometry budgets passed: " + JSON.stringify(measurements));
