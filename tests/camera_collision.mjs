import assert from "node:assert/strict";
import { NullEngine, Scene, MeshBuilder, TransformNode, Vector3 } from "@babylonjs/core";
import { resolveCameraPosition } from "../web/src/cameraCollision";

const engine = new NullEngine();
const scene = new Scene(engine);
const playerRoot = new TransformNode("player-root", scene);
const playerBody = MeshBuilder.CreateBox("player-body", { width: 0.8, height: 1.8, depth: 0.8 }, scene);
playerBody.parent = playerRoot;
playerBody.position.set(0, 1, 0.45);
playerBody.computeWorldMatrix(true);

const target = new Vector3(0, 1, 0);
const desired = new Vector3(0, 1, 6);
const wall = MeshBuilder.CreateBox("camera-wall", { width: 4, height: 3, depth: 0.2 }, scene);
wall.position.set(0, 1, 3);
wall.computeWorldMatrix(true);

const blocked = resolveCameraPosition(scene, target, desired, playerRoot, 0.18, 0.35);
assert.ok(blocked.z < 2.65, "camera stops before the wall with a safety margin");
assert.ok(blocked.z > 0.18, "camera retains a usable distance from the target");

wall.setEnabled(false);
const clear = resolveCameraPosition(scene, target, desired, playerRoot, 0.18, 0.35);
assert.ok(Vector3.Distance(clear, desired) < 0.0001, "camera keeps its desired position when unobstructed");

playerBody.isPickable = true;
const excluded = resolveCameraPosition(scene, target, desired, playerRoot, 0.18, 0.35);
assert.ok(Vector3.Distance(excluded, desired) < 0.0001, "player meshes do not block their own follow camera");

scene.dispose();
engine.dispose();
console.log("Camera collision passed: wall occlusion, clearance, unobstructed follow and player-self exclusion.");
