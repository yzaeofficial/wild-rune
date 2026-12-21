import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";

const assetDir = process.argv[2];
const manifestPath = process.argv[3];
if (!assetDir || !manifestPath) {
  throw new Error("Usage: node tests/character_assets.mjs <asset-directory> <manifest-path>");
}
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const character = manifest.character;
assert.equal(character.license, "CC0-1.0", "Character license must be explicitly CC0-1.0");
assert.equal(character.parts.length, 5, "The shipped traveler uses five reviewed GLB parts");

function readGlb(filePath) {
  const bytes = requireBuffer(filePath);
  assert.equal(bytes.readUInt32LE(0), 0x46546c67, filePath + " is not a GLB file");
  assert.equal(bytes.readUInt32LE(4), 2, filePath + " has an unsupported GLB version");
  const jsonLength = bytes.readUInt32LE(12);
  const jsonType = bytes.readUInt32LE(16);
  assert.equal(jsonType, 0x4e4f534a, filePath + " is missing its JSON chunk");
  const gltf = JSON.parse(bytes.toString("utf8", 20, 20 + jsonLength));
  const binHeader = 20 + jsonLength;
  assert.ok(binHeader + 8 <= bytes.length, filePath + " is missing its BIN chunk");
  const binLength = bytes.readUInt32LE(binHeader);
  assert.equal(bytes.readUInt32LE(binHeader + 4), 0x004e4942, filePath + " is missing its BIN chunk type");
  const bin = bytes.subarray(binHeader + 8, binHeader + 8 + binLength);
  return { bytes, gltf, bin };
}
function requireBuffer(filePath) {
  return require("node:fs").readFileSync(filePath);
}
function jointNames(gltf) {
  const skin = gltf.skins?.[0];
  assert.ok(skin, "GLB is missing a skin");
  assert.equal(skin.joints.length, character.skeleton.boneCount, "Unexpected rig bone count");
  return skin.joints.map(index => gltf.nodes[index]?.name ?? "");
}
function inverseBindMatrices(gltf, bin) {
  const index = gltf.skins[0].inverseBindMatrices;
  assert.ok(Number.isInteger(index), "Skin is missing inverse bind matrices");
  const accessor = gltf.accessors[index];
  assert.equal(accessor.componentType, 5126, "Inverse bind matrices must use float32");
  assert.equal(accessor.type, "MAT4", "Inverse bind accessor must use MAT4");
  const view = gltf.bufferViews[accessor.bufferView];
  const start = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
  const values = [];
  for (let i = 0; i < accessor.count * 16; i++) values.push(bin.readFloatLE(start + i * 4));
  return values;
}
function triangleCount(gltf) {
  let total = 0;
  for (const mesh of gltf.meshes ?? []) {
    for (const primitive of mesh.primitives ?? []) {
      assert.ok(primitive.mode === undefined || primitive.mode === 4, "Only triangle-list primitives are allowed");
      const accessorIndex = primitive.indices ?? primitive.attributes?.POSITION;
      assert.ok(Number.isInteger(accessorIndex), "Mesh primitive has no index/position accessor");
      const count = gltf.accessors[accessorIndex].count;
      assert.equal(count % 3, 0, "Triangle primitive has an incomplete triangle");
      total += count / 3;
    }
  }
  return total;
}
function hasSkinnedRenderable(gltf) {
  return (gltf.nodes ?? []).some(node => Number.isInteger(node.mesh) && Number.isInteger(node.skin));
}

const parsed = [];
let actualTotalBytes = 0;
let actualTotalTriangles = 0;
for (const part of character.parts) {
  assert.equal(part.license, "CC0-1.0", part.id + " does not have an approved license");
  const filePath = path.join(assetDir, part.path);
  const parsedGlb = readGlb(filePath);
  const {bytes,gltf,bin} = parsedGlb;
  assert.equal(bytes.length, part.bytes, part.id + " file size differs from manifest");
  assert.equal(gltf.asset?.version, "2.0", part.id + " is not glTF 2.0");
  assert.ok(hasSkinnedRenderable(gltf), part.id + " has no skinned render mesh");
  const joints = jointNames(gltf);
  const matrices = inverseBindMatrices(gltf, bin);
  const triangles = triangleCount(gltf);
  assert.equal(triangles, part.triangles, part.id + " triangle count differs from manifest");
  actualTotalBytes += bytes.length;
  actualTotalTriangles += triangles;
  parsed.push({part,gltf,joints,matrices});
}
const body = parsed.find(item => item.part.id === "body");
assert.ok(body, "Traveler body is missing");
for (const item of parsed) {
  assert.deepEqual(item.joints, body.joints, item.part.id + " bone names/order differ from body");
  assert.equal(item.matrices.length, body.matrices.length, item.part.id + " inverse-bind matrix count differs");
  for (let i=0;i<body.matrices.length;i++) {
    assert.ok(Math.abs(item.matrices[i] - body.matrices[i]) <= 1e-6,
      item.part.id + " inverse-bind matrix mismatch at value " + i);
  }
}
const animations = new Set((body.gltf.animations ?? []).map(animation => animation.name?.toLowerCase()));
for (const required of character.requiredAnimationGroups) {
  assert.ok(animations.has(required), "Traveler body is missing animation: " + required);
}
assert.equal(actualTotalBytes, character.totalBytes, "Total asset bytes differ from manifest");
assert.equal(actualTotalTriangles, character.totalTriangleCount, "Total triangle count differs from manifest");
assert.ok(actualTotalBytes <= character.maxDownloadBytes, "Traveler exceeds the provisional mobile download budget");
assert.ok(actualTotalTriangles <= character.maxTriangleCount, "Traveler exceeds the provisional triangle budget");

const runtimePath = new URL("../web/src/main3d.ts", import.meta.url);
const runtime = await readFile(runtimePath, "utf8");
assert.ok(runtime.includes("traveler_body.glb"), "3D runtime is not loading the imported body");
assert.ok(runtime.includes("attachRiggedPart"), "3D runtime is not sharing the humanoid rig");
assert.ok(!runtime.includes("traveler torso"), "Primitive humanoid torso fallback must not return");
assert.ok(!runtime.includes("using temporary placeholder"), "Silent placeholder fallback must not return");

console.log(
  "Traveler asset gate passed: " +
  actualTotalBytes.toLocaleString("en-US") + " bytes, " +
  actualTotalTriangles.toLocaleString("en-US") + " triangles, " +
  character.skeleton.boneCount + " shared bones, " +
  animations.size + " animation clips."
);
