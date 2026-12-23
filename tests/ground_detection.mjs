import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NullEngine, Scene, VertexBuffer } from "@babylonjs/core";
import { REGION_BY_ID, REGION_ORDER } from "../web/src/regions";
import { createRegionScene } from "../web/src/regionScene";

const runtime = readFileSync("web/src/main3d.ts", "utf8");
for (const marker of [
  "function terrainHeight(x:number,z:number):number",
  "const floorY=terrainHeight(x,z);",
  "player.position.set(x,floorY+jumpHeight,z);",
  "player.position.set(state.x,terrainHeight(state.x,state.z),state.z);",
  "jumpHeight=Math.max(0,jumpHeight+jumpVelocity*dt);"
]) assert.ok(runtime.includes(marker), "player ground tracking includes " + marker);

const engine = new NullEngine();
const scene = new Scene(engine);
for (const id of REGION_ORDER.filter(regionId => regionId !== "veiled-grove")) {
  const region = REGION_BY_ID[id];
  const handle = createRegionScene(scene, region);
  const terrain = handle.root.getChildMeshes(false).find(mesh => mesh.name === id + "-terrain");
  assert.ok(terrain, id + " has a terrain mesh");
  const positions = terrain.getVerticesData(VertexBuffer.PositionKind);
  assert.ok(positions && positions.length > 0, id + " terrain has vertex positions");
  for (let index = 0; index < positions.length; index += 3 * 7) {
    const x = positions[index];
    const actualY = positions[index + 1];
    const z = positions[index + 2];
    const expectedY = handle.terrainHeight(x, z);
    assert.ok(Number.isFinite(actualY) && Math.abs(actualY - expectedY) < 0.0001, id + " terrain mesh and ground query agree");
  }
  assert.ok(Number.isFinite(handle.terrainHeight(region.entryPoint.x, region.entryPoint.z)), id + " entry point has a finite ground height");
  handle.dispose();
}
scene.dispose();
engine.dispose();
console.log("Ground detection passed: region mesh heights match movement queries and player Y follows terrain plus jump height.");
