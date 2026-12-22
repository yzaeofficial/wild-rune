import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";

const assetDir = process.argv[2];
const manifestPath = process.argv[3];
if (!assetDir || !manifestPath) {
  throw new Error("Usage: node tests/character_assets.mjs <asset-directory> <manifest-path>");
}
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
assert.equal(manifest.status, "authored-assets-present", "Character manifest must declare authored assets before validation can pass.");
assert.deepEqual(manifest.characters.map(item => item.id), ["male", "female"]);

function readGlb(filePath) {
  const bytes = readFileSync(filePath);
  assert.equal(bytes.readUInt32LE(0), 0x46546c67, filePath + " is not a GLB file");
  assert.equal(bytes.readUInt32LE(4), 2, filePath + " is not glTF 2.0");
  const jsonLength = bytes.readUInt32LE(12);
  assert.equal(bytes.readUInt32LE(16), 0x4e4f534a, "Missing GLB JSON chunk");
  const gltf = JSON.parse(bytes.toString("utf8", 20, 20 + jsonLength));
  assert.ok(gltf.skins?.length, filePath + " has no humanoid skin");
  assert.ok(gltf.materials?.length, filePath + " has no authored materials");
  const materialNames = new Set((gltf.materials ?? []).map(item => item.name?.toLowerCase()));
  for (const slot of manifest.runtimeContract.customizableMaterialSlots) {
    assert.ok(materialNames.has(slot.name.toLowerCase()), filePath + " is missing customizable material slot " + slot.name);
  }
  assert.ok(gltf.textures?.length || gltf.images?.length, filePath + " has no texture/image resources");
  assert.ok((gltf.meshes ?? []).some(mesh =>
    (mesh.primitives ?? []).some(primitive => primitive.attributes?.JOINTS_0 !== undefined)
  ), filePath + " has no skinned geometry");
  const animationNames = new Set((gltf.animations ?? []).map(item => item.name?.toLowerCase()));
  for (const name of manifest.runtimeContract.requiredAnimations) {
    assert.ok(animationNames.has(name), filePath + " is missing animation " + name);
  }
  return { bytes, gltf, animationNames };
}

for (const character of manifest.characters) {
  assert.ok(typeof character.license === "string" && character.license.trim().length > 0 && character.license !== "pending-review", character.id + " must declare a reviewed asset license.");
  const filePath = path.join(assetDir, character.path);
  const { bytes, gltf, animationNames } = readGlb(filePath);
  assert.ok(bytes.length > 0);
  assert.ok(gltf.nodes?.some(node => node.name?.toLowerCase() === "root"), character.id + " has no named root node");
  const nodeNames = new Set((gltf.nodes ?? []).map(node => node.name?.toLowerCase()));
  for (let style = 1; style <= manifest.runtimeContract.requiredHairStyleVariants; style++) {
    assert.ok(nodeNames.has("wildrune_hair_style_" + style), character.id + " is missing hairstyle variant " + style);
  }
  console.log(character.id + ": " + bytes.length + " bytes, " + animationNames.size + " animation clips");
}

const runtime = readFileSync(new URL("../web/src/main3d.ts", import.meta.url), "utf8");
assert.ok(runtime.includes("wildrune_male.glb"));
assert.ok(runtime.includes("wildrune_female.glb"));
assert.ok(!runtime.includes("traveler_body.glb"));
assert.ok(!runtime.includes("traveler_coat.glb"));
assert.ok(runtime.includes('source.name.toLowerCase() === item.name'), "Runtime must apply appearance colors through named material slots.");
assert.ok(runtime.includes("wildrune.character.v1"), "Character appearance preferences must persist independently.");
console.log("WILDRUNE character asset contract passed.");
