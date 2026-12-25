import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,existsSync} from "node:fs";
import {resolve,dirname,join,sep} from "node:path";
import {fileURLToPath} from "node:url";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const manifestPath=join(root,"web/assets/characters/manifest.json");
const manifest=JSON.parse(readFileSync(manifestPath,"utf8"));
const attributionPath=join(root,"ATTRIBUTIONS.md");
assert.ok(existsSync(attributionPath),"Root ATTRIBUTIONS.md must record exact shipped character provenance.");
assert.ok(Array.isArray(manifest.baseAssets)&&manifest.baseAssets.length>=2,
  "Both male and female base character asset records must be declared.");
const attribution=readFileSync(attributionPath,"utf8");
const sourceRecord=JSON.parse(readFileSync(join(root,"web/assets/characters/asset-source.json"),"utf8"));
assert.equal(sourceRecord.status,"official-standard-archive-inspected-and-verified","Official Standard archive inspection must be complete before character integration.");
assert.equal(sourceRecord.downloadUrl,"https://quaternius.itch.io/universal-base-characters/download/7251445");
assert.equal(sourceRecord.licenseClaim,"Bundled License_Standard.txt from the exact official Standard archive inspected; CC0 1.0 Universal.");

function digest(path){
  const bytes=readFileSync(path);
  return createHash("sha256").update(bytes).digest("hex");
}
function readGlb(path){
  const bytes=readFileSync(path);
  assert.ok(bytes.length>=20,path+" must contain a GLB header and JSON chunk.");
  assert.equal(bytes.readUInt32LE(0),0x46546c67,path+" GLB magic.");
  assert.equal(bytes.readUInt32LE(4),2,path+" must be glTF 2.0.");
  assert.equal(bytes.readUInt32LE(8),bytes.length,path+" GLB byte length must match its header.");
  assert.equal(bytes.readUInt32LE(16),0x4e4f534a,path+" must begin with a JSON chunk.");
  const chunkLength=bytes.readUInt32LE(12);
  const gltf=JSON.parse(bytes.toString("utf8",20,20+chunkLength));
  assert.ok(gltf.skins?.some(skin=>Array.isArray(skin.joints)&&skin.joints.length>=10),path+" must contain a humanoid skin with a real joint hierarchy.");
  assert.ok((gltf.meshes??[]).some(mesh=>(mesh.primitives??[]).some(p=>p.attributes?.JOINTS_0!==undefined&&p.attributes?.WEIGHTS_0!==undefined)),path+" must contain skinned geometry.");
  return bytes;
}
for(const expectedId of ["male","female"]){
  const entry=manifest.baseAssets.find(asset=>asset.id===expectedId);
  assert.ok(entry,"Missing "+expectedId+" CC0 base asset record.");
  assert.ok(entry.sourceUrl==="https://quaternius.com/packs/universalbasecharacters"||entry.sourceUrl==="https://quaternius.itch.io/universal-base-characters",
    expectedId+" must cite an official Quaternius source for the first candidate.");
  assert.match(entry.archiveName,/Universal Base Characters\[Standard\]\.zip/i,
    "The free Standard archive must be used; paid Source archive is excluded.");
  assert.ok(entry.packVersion&&entry.packVersion!=="unknown",expectedId+" pack version must be pinned.");
  assert.match(entry.archiveSha256,/^[a-f0-9]{64}$/,"Exact Standard archive SHA-256 is required.");
  assert.equal(entry.archiveSha256,sourceRecord.archiveSha256,"Manifest and source record must identify the same official archive.");
  assert.match(entry.licenseSha256,/^[a-f0-9]{64}$/,"Bundled license SHA-256 is required.");
  assert.match(entry.licenseFilePath,/License_Standard\.txt$/i,"License must come from the archive's bundled license file.");
  const licensePath=resolve(root,entry.licenseFilePath);
  assert.ok(licensePath.startsWith(root+sep)&&existsSync(licensePath),"The extracted archive license must be committed for CI inspection.");
  assert.equal(digest(licensePath),entry.licenseSha256,"Bundled license checksum mismatch.");
  const license=readFileSync(licensePath,"utf8");
  assert.match(license,/CC0 1\.0 Universal/i,"Bundled archive license must explicitly state CC0 1.0 Universal.");
  assert.match(license,/https:\/\/creativecommons\.org\/publicdomain\/zero\/1\.0/i,"Bundled license must identify the CC0 1.0 legal code.");
  const glbPath=resolve(root,entry.glbPath);
  assert.ok(glbPath.startsWith(root+sep)&&existsSync(glbPath),"A complete rigged humanoid GLB must be included.");
  const glbBytes=readGlb(glbPath);
  assert.equal(createHash("sha256").update(glbBytes).digest("hex"),entry.glbSha256,"GLB checksum mismatch.");
  assert.ok(attribution.includes(entry.archiveSha256)&&attribution.includes(entry.licenseSha256)&&attribution.includes(entry.glbSha256),
    "ATTRIBUTIONS.md must record archive, bundled license and integrated GLB checksums.");
  assert.ok(attribution.includes(entry.sourceUrl)&&attribution.includes(entry.archiveName),
    "ATTRIBUTIONS.md must record the official source URL and exact archive filename.");
}
console.log("A1 PASS: two rigged humanoid GLBs have source, Standard archive and bundled CC0 license provenance.");
