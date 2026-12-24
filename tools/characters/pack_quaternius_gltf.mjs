import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFile,writeFile,mkdir,copyFile} from "node:fs/promises";
import {dirname,basename,join,resolve} from "node:path";
const [sourceGltf,outputGlb,genderArg,archivePath,licenseSource,licenseTarget,manifestPath,attributionPath]=process.argv.slice(2);
assert.ok(sourceGltf&&outputGlb&&["male","female"].includes(genderArg)&&archivePath&&licenseSource&&licenseTarget&&manifestPath&&attributionPath,"Invalid GLB packer arguments.");
const sourcePath=resolve(sourceGltf),outputPath=resolve(outputGlb);
const align4=bytes=>{const padding=(4-(bytes.length%4))%4;return padding?Buffer.concat([bytes,Buffer.alloc(padding)]):bytes;};
const sha256=bytes=>createHash("sha256").update(bytes).digest("hex");
const gltf=JSON.parse(await readFile(sourcePath,"utf8"));
assert.equal(gltf.asset?.version,"2.0");
assert.equal(gltf.skins?.length,1);
assert.ok(gltf.skins[0].joints.length>=50);
const originalBuffer=gltf.buffers?.[0];
assert.ok(originalBuffer?.uri);
let binary=align4(await readFile(resolve(dirname(sourcePath),originalBuffer.uri)));
gltf.bufferViews??=[];
for(const image of gltf.images??[]){
  let imagePath=resolve(dirname(sourcePath),image.uri??"");
  if(!image.uri)throw new Error("Source GLTF image has no URI.");
  try{await readFile(imagePath);}catch{
    if(basename(imagePath).endsWith("_png.png"))imagePath=join(dirname(imagePath),basename(imagePath).replace("_png.png",".png"));
    else throw new Error("Missing source texture: "+imagePath);
  }
  const texture=await readFile(imagePath);
  const byteOffset=binary.length;
  binary=align4(Buffer.concat([binary,texture]));
  image.bufferView=gltf.bufferViews.length;
  image.mimeType=imagePath.toLowerCase().endsWith(".jpg")?"image/jpeg":"image/png";
  delete image.uri;
  gltf.bufferViews.push({buffer:0,byteOffset,byteLength:texture.length});
}
gltf.buffers=[{byteLength:binary.length}];
gltf.asset.generator="WILDRUNE CC0 GLB packer from Quaternius Standard glTF";
for(const material of gltf.materials??[]){
  if(/^MI_Hair_/.test(material.name??""))material.name="WILDRUNE_HAIR";
  if(material.name==="MI_Eyes")material.name="WILDRUNE_EYES";
  if(/^MI_Superhero_(Male|Female)$/i.test(material.name??""))material.name="WILDRUNE_SKIN";
}
for(const node of gltf.nodes??[]){
  if(node.mesh===undefined)continue;
  const name=node.name??"";
  if(["Face","Eyebrows"].includes(name))node.name="WILDRUNE_HAIR_STYLE_1";
  else if(/^Superhero_/i.test(name)||/^SuperHero_/i.test(name))node.name="WILDRUNE_BODY";
  else if(name==="Eyes")node.name="WILDRUNE_EYE_MESH";
}
const jsonChunk=align4(Buffer.from(JSON.stringify(gltf),"utf8")),binaryChunk=align4(binary);
const totalLength=12+8+jsonChunk.length+8+binaryChunk.length;
const header=Buffer.alloc(12);header.writeUInt32LE(0x46546c67,0);header.writeUInt32LE(2,4);header.writeUInt32LE(totalLength,8);
const jsonHeader=Buffer.alloc(8);jsonHeader.writeUInt32LE(jsonChunk.length,0);jsonHeader.writeUInt32LE(0x4e4f534a,4);
const binaryHeader=Buffer.alloc(8);binaryHeader.writeUInt32LE(binaryChunk.length,0);binaryHeader.writeUInt32LE(0x004e4942,4);
const glb=Buffer.concat([header,jsonHeader,jsonChunk,binaryHeader,binaryChunk]);
await mkdir(dirname(outputPath),{recursive:true});await writeFile(outputPath,glb);
const licenseBytes=await readFile(licenseSource),licenseText=licenseBytes.toString("utf8");
assert.match(licenseText,/CC0 1\.0 Universal/i);assert.match(licenseText,/https:\/\/creativecommons\.org\/publicdomain\/zero\/1\.0/i);
await mkdir(dirname(resolve(licenseTarget)),{recursive:true});await copyFile(licenseSource,licenseTarget);
const archiveBytes=await readFile(archivePath),glbHash=sha256(glb),archiveHash=sha256(archiveBytes),licenseHash=sha256(licenseBytes);
const sourceHash=sha256(await readFile(sourcePath)),gender=genderArg;
const sourceUrl="https://quaternius.itch.io/universal-base-characters",fileId=7251445;
const packVersion="Standard archive file #7251445; source GLTF files dated 2025-11-14 and 2025-12-16";
const entry={
 id:gender,sourceUrl,archiveName:"Universal Base Characters[Standard].zip",packVersion,
 archiveSha256:archiveHash,licenseFilePath:"web/assets/characters/licenses/License_Standard.txt",licenseSha256:licenseHash,
 sourceModelPath:"Base Characters/Godot - UE/"+(gender==="male"?"Superhero_Male_FullBody.gltf":"Superhero_Female_FullBody.gltf"),
 sourceModelSha256:sourceHash,glbPath:"web/assets/characters/wildrune_"+gender+".glb",glbSha256:glbHash,
 jointCount:gltf.skins[0].joints.length,animationCount:(gltf.animations??[]).length,byteSize:glb.length
};
let manifest;try{manifest=JSON.parse(await readFile(manifestPath,"utf8"));}catch{manifest={};}
manifest.schemaVersion=4;manifest.runtimeFormat="glTF 2.0 binary (GLB)";manifest.status="cc0-base-integrated-animation-and-visual-qa-pending";
manifest.baseAssets=(manifest.baseAssets??[]).filter(item=>item.id!==gender);manifest.baseAssets.push(entry);manifest.baseAssets.sort((a,b)=>a.id.localeCompare(b.id));
manifest.runtimeContract={...(manifest.runtimeContract??{}),format:"glTF 2.0 binary (GLB)",oneCompleteFilePerCharacter:true,requiredHairStyleVariants:1,requiredAnimations:["idle","walk","run","jump","fall","land","gather","interact"],requirements:["Complete textured humanoid base with face, hair and fitted starter outfit","Humanoid rig with at least 50 named joints and valid skin weights","Animation clips authored on this same skeleton; Q3 acceptance remains pending","All image assets embedded in the GLB; texture dimensions no greater than 1024 px","No missing textures or external runtime asset requests","Each character GLB remains at or below 8 MiB","Expose WILDRUNE_HAIR as a separate material slot and WILDRUNE_HAIR_STYLE_1 as the starter hair mesh"]};
manifest.characters=(manifest.characters??[]).map(item=>item.id===gender?{...item,path:entry.glbPath,license:"CC0-1.0",status:"integrated-base-animation-pending"}:item);
await writeFile(manifestPath,JSON.stringify(manifest,null,2)+"\n");
const attributionText=[
"# WILDRUNE Asset Attributions","","## WILDRUNE v1 character base","",
"Quaternius Universal Base Characters — free Standard archive, itch.io file ID "+fileId+". The Standard archive was downloaded through the publisher's official no-payment download flow; no account was created and no payment was made. The paid Source archive was not accessed.","",
"- Source: "+sourceUrl,
"- Archive: Universal Base Characters[Standard].zip",
"- Archive SHA-256: "+archiveHash,
"- Bundled license: web/assets/characters/licenses/License_Standard.txt",
"- Bundled license SHA-256: "+licenseHash,
"- Converted GLB: "+entry.glbPath,
"- GLB SHA-256: "+glbHash,
"- Source GLTF: "+entry.sourceModelPath,
"- Source GLTF SHA-256: "+sourceHash,
"- Rig: "+entry.jointCount+" joints; source animation clips: "+entry.animationCount+" (movement clips are a separate pending Q3 task).",
"- Image assets: embedded in GLB; resized to a maximum dimension of 1024 px by the character asset workflow.","",
"### Bundled license text","",licenseText.trim(),"",
"### Tooling","",
"- tools/characters/pack_quaternius_gltf.mjs: original WILDRUNE conversion script in this repository.",
"- ImageMagick: used only in CI to downsample referenced PNG textures to the v1 1024 px cap; version is recorded in the character inspection artifact.",
"- No runtime third-party script, analytics or paid asset service is introduced by this conversion.",""
].join("\n");
await writeFile(attributionPath,attributionText);
console.log("PACKED "+gender+" GLB "+glb.length+" bytes SHA256 "+glbHash+"; archive "+archiveHash+"; license "+licenseHash);
