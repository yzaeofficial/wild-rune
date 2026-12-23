import assert from "node:assert/strict";
import { NullEngine, Scene } from "@babylonjs/core";
import { RegionSceneManager } from "../web/src/regionSceneManager";

const engine = new NullEngine();
const scene = new Scene(engine);
const manager = new RegionSceneManager(scene);

const grove = manager.activate("veiled-grove");
assert.equal(grove.region.id, "veiled-grove");
assert.equal(manager.current, grove);
const groveRoot = grove.root;
const groveMeshNames = scene.meshes.filter(mesh => mesh.name.startsWith("veiled-grove-"));
assert.ok(groveMeshNames.length > 0, "Grove scene should create region meshes");

const hollow = manager.activate("forgotten-hollow");
assert.equal(hollow.region.id, "forgotten-hollow");
assert.equal(manager.current, hollow);
assert.equal(groveRoot.isDisposed(), true, "Previous region root must be disposed before next region is active");
assert.equal(scene.meshes.some(mesh => mesh.name.startsWith("veiled-grove-")), false,
  "Previous region meshes must be unloaded");
assert.ok(scene.meshes.some(mesh => mesh.name.startsWith("forgotten-hollow-")),
  "New region meshes should be present");

const same = manager.activate("forgotten-hollow");
assert.equal(same, hollow, "Reactivating current region must not duplicate scene objects");

manager.dispose();
assert.equal(hollow.root.isDisposed(), true, "Active region must be disposed on manager shutdown");
assert.equal(manager.current, null);
assert.equal(scene.meshes.some(mesh => mesh.name.startsWith("forgotten-hollow-")), false);
scene.dispose();
engine.dispose();
console.log("Region scene manager lifecycle passed: activate, unload-before-load, idempotent activate, dispose.");
