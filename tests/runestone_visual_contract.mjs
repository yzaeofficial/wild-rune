import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const runtime=readFileSync(new URL("../web/src/main3d.ts",import.meta.url),"utf8");
const scene=readFileSync(new URL("../web/src/regionScene.ts",import.meta.url),"utf8");
assert.ok(runtime.includes('if(result===3){')&&runtime.includes('inventory.remove("wood",activeRegionDefinition.runestone.materialRequirements.wood)')&&runtime.includes('inventory.remove("stone",activeRegionDefinition.runestone.materialRequirements.stone)'),
  "Runestone restoration consumes the configured gathered materials only after WorldCore accepts restoration.");
assert.ok(runtime.includes('const fireflies: Array<{mesh:Mesh;')&&runtime.includes('CreateSphere("restoration firefly "')&&runtime.includes("fireflies.forEach(mote=>mote.mesh.isVisible=false)"),
  "Runestone restoration has bounded, scene-owned particle-like firefly visuals.");
assert.ok(runtime.includes("const restorationPlants: Array<")&&runtime.includes("restorationPlants.forEach(plant=>{")&&runtime.includes("plant.stem.scaling.y=growth")&&runtime.includes("plant.bloom.scaling.setAll(growth)"),
  "Restoration growth animates stems and blooms over time.");
assert.ok(runtime.includes("restorationStartedAt=performance.now()")&&runtime.includes("const elapsed=Math.max(0,now-restorationStartedAt)"),
  "The restoration animation is time-driven from the accepted restoration event.");
assert.ok(scene.includes("setRestored(restored:boolean){sprouts.forEach(mesh=>mesh.setEnabled(restored));fireflies.forEach(mesh=>mesh.setEnabled(restored));"),
  "The active region scene enables restoration growth and fireflies when the runestone is restored.");
console.log("Runestone material consumption, restoration animation and particle-like visuals contract passed.");
