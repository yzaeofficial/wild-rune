import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFile,writeFile,mkdir} from "node:fs/promises";
import {basename,dirname,join,resolve} from "node:path";

const [firstPath,secondPath,outputPath,gender,archivePath,licensePath,manifestPath,attributionPath]=process.argv.slice(2);
assert.ok(firstPath&&secondPath&&outputPath&&["male","female"].includes(gender)&&archivePath&&licensePath&&manifestPath&&attributionPath,"Invalid hairstyle packer arguments.");
const align4=bytes=>{const padding=(4-bytes.length%4)%4;return padding?Buffer.concat([bytes,Buffer.alloc(padding)]):bytes;};
const sha256=bytes=>createHash("sha256").update(bytes).digest("hex");
const first=JSON.parse(await readFile(firstPath,"utf8"));
const second=JSON.parse(await readFile(secondPath,"utf8"));
assert.equal(first.asset?.version,"2.0");
assert.equal(second.asset?.version,"2.0");
assert.equal(first.skins?.length,1);
assert.equal(second.skins?.length,1);
assert.deepEqual(first.skins[0].joints,second.skins[0].joints,"Hairstyles must share a humanoid skeleton.");
const firstBinary=await readFile(resolve(dirname(firstPath),first.buffers[0].uri));
const secondBinary=await readFile(resolve(dirname(secondPath),second.buffers[0].uri));
function inverseBindBytes(gltf,binary){
 const accessor=gltf.accessors[gltf.skins[0].inverseBindMatrices];
 const view=gltf.bufferViews[accessor.bufferView];
 const offset=(view.byteOffset??0)+(accessor.byteOffset??0);
 return binary.subarray(offset,offset+accessor.count*16*4);
}
assert.deepEqual(inverseBindBytes(first,firstBinary),inverseBindBytes(second,secondBinary),"Hairstyles must share identical inverse bind matrices.");
assert.deepEqual((first.images??[]).map(image=>image.uri),(second.images??[]).map(image=>image.uri),"Hairstyles must share one texture set.");
assert.equal(first.materials?.[0]?.name,second.materials?.[0]?.name,"Hairstyles must share one hair material.");
const armature=first.nodes.findIndex(node=>node.name==="Armature");
assert.ok(armature>=0,"Hairstyle GLTF has no Armature root.");
const firstHairNode=first.nodes.find(node=>node.mesh!==undefined);
const secondHairNode=second.nodes.find(node=>node.mesh!==undefined);
assert.ok(firstHairNode&&secondHairNode);
firstHairNode.name="WILDRUNE_HAIR_STYLE_1";
let binary=align4(firstBinary);
const secondOffset=binary.length;
binary=align4(Buffer.concat([binary,secondBinary]));
const viewMap=new Map();
for(let index=0;index<second.bufferViews.length;index++){
 const view=second.bufferViews[index];
 viewMap.set(index,first.bufferViews.length);
 first.bufferViews.push({...view,buffer:0,byteOffset:secondOffset+(view.byteOffset??0)});
}
const accessorMap=new Map();
for(let index=0;index<second.accessors.length;index++){
 const accessor=second.accessors[index];
 accessorMap.set(index,first.accessors.length);
 first.accessors.push({...accessor,bufferView:accessor.bufferView===undefined?undefined:viewMap.get(accessor.bufferView)});
}
function remap(value){
 if(Array.isArray(value))return value.map(remap);
 if(value&&typeof value==="object"){
  const output={};
  for(const [key,item] of Object.entries(value)){
   if(["POSITION","NORMAL","TEXCOORD_0","TEXCOORD_1","TEXCOORD_2","TEXCOORD_3","TEXCOORD_4","COLOR_0","COLOR_1","COLOR_2","JOINTS_0","WEIGHTS_0","indices"].includes(key)&&typeof item==="number")output[key]=accessorMap.get(item);
   else output[key]=remap(item);
  }
  return output;
 }
 return value;
}
const secondMesh=remap(second.meshes[secondHairNode.mesh]);
const secondMeshIndex=first.meshes.length;
first.meshes.push(secondMesh);
first.nodes.push({name:"WILDRUNE_HAIR_STYLE_2",mesh:secondMeshIndex,skin:0});
first.nodes[armature].children??=[];
first.nodes[armature].children.push(first.nodes.length-1);
for(const image of first.images??[]){
 assert.ok(image.uri,"Hair image must be external in the source GLTF.");
 let imagePath=resolve(dirname(firstPath),image.uri);
 try{await readFile(imagePath);}catch{
  if(basename(imagePath).endsWith("_png.png"))imagePath=join(dirname(firstPath),basename(imagePath).replace("_png.png",".png"));
  else throw new Error("Missing hair image "+imagePath);
 }
 const texture=await readFile(imagePath);
 const offset=binary.length;
 binary=align4(Buffer.concat([binary,texture]));
 image.bufferView=first.bufferViews.length;
 image.mimeType=imagePath.toLowerCase().endsWith(".jpg")?"image/jpeg":"image/png";
 delete image.uri;
 first.bufferViews.push({buffer:0,byteOffset:offset,byteLength:texture.length});
}
first.buffers=[{byteLength:binary.length}];
for(const material of first.materials??[])material.name="WILDRUNE_HAIR";
first.asset.generator="WILDRUNE CC0 dual hairstyle GLB packer";
const jsonChunk=align4(Buffer.from(JSON.stringify(first),"utf8"));
const binaryChunk=align4(binary);
const total=12+8+jsonChunk.length+8+binaryChunk.length;
const header=Buffer.alloc(12);
header.writeUInt32LE(0x46546c67,0);
header.writeUInt32LE(2,4);
header.writeUInt32LE(total,8);
const jsonHeader=Buffer.alloc(8);
jsonHeader.writeUInt32LE(jsonChunk.length,0);
jsonHeader.writeUInt32LE(0x4e4f534a,4);
const binaryHeader=Buffer.alloc(8);
binaryHeader.writeUInt32LE(binaryChunk.length,0);
binaryHeader.writeUInt32LE(0x004e4942,4);
const glb=Buffer.concat([header,jsonHeader,jsonChunk,binaryHeader,binaryChunk]);
await mkdir(dirname(resolve(outputPath)),{recursive:true});
await writeFile(outputPath,glb);

const archive=await readFile(archivePath);
const license=await readFile(licensePath);
const licenseText=license.toString("utf8");
assert.match(licenseText,/CC0 1\.0 Universal/i);
assert.match(licenseText,/https:\/\/creativecommons\.org\/publicdomain\/zero\/1\.0/i);
let manifest=JSON.parse(await readFile(manifestPath,"utf8"));
const entry={
 gender,
 sourceUrl:"https://quaternius.itch.io/universal-base-characters",
 archiveName:"Universal Base Characters[Standard].zip",
 packVersion:"Standard archive file #7251445; "+basename(firstPath)+" + "+basename(secondPath),
 archiveSha256:sha256(archive),
 licenseFilePath:"web/assets/characters/licenses/License_Standard.txt",
 licenseSha256:sha256(license),
 sourceModelPaths:[
  "Hairstyles/Rigged to Head Bone/glTF (Godot -Unreal)/"+basename(firstPath),
  "Hairstyles/Rigged to Head Bone/glTF (Godot -Unreal)/"+basename(secondPath)
 ],
 sourceModelSha256s:[sha256(await readFile(firstPath)),sha256(await readFile(secondPath))],
 glbPath:"web/assets/characters/wildrune_hair_"+gender+".glb",
 glbSha256:sha256(glb),
 byteSize:glb.length,
 jointCount:first.skins[0].joints.length,
 hairstyleOptions:["WILDRUNE_HAIR_STYLE_1","WILDRUNE_HAIR_STYLE_2"]
};
manifest.runtimeContract={...(manifest.runtimeContract??{}),requiredHairStyleVariants:2};
manifest.hairAssets=(manifest.hairAssets??[]).filter(asset=>asset.gender!==gender);
manifest.hairAssets.push(entry);
manifest.hairAssets.sort((a,b)=>a.gender.localeCompare(b.gender));
await writeFile(manifestPath,JSON.stringify(manifest,null,2)+"\n");

const baseLines=(manifest.baseAssets??[]).flatMap(asset=>[
 "### "+asset.id+" rigged humanoid base",
 "- Source: "+asset.sourceUrl,
 "- Archive: "+asset.archiveName,
 "- Archive SHA-256: "+asset.archiveSha256,
 "- Bundled CC0 license: "+asset.licenseFilePath+" (SHA-256 "+asset.licenseSha256+")",
 "- Source GLTF: "+asset.sourceModelPath+" (SHA-256 "+asset.sourceModelSha256+")",
 "- Release GLB: "+asset.glbPath+" (SHA-256 "+asset.glbSha256+")",
 "- Rig joints: "+asset.jointCount+"; source animation clips: "+asset.animationCount+". Runtime-authored keyframe clips are implemented separately.",
 "- Binary size: "+asset.byteSize+" bytes",
 ""
]);
const hairLines=(manifest.hairAssets??[]).flatMap(asset=>[
 "### "+asset.gender+" two-style hair asset",
 "- Source: "+asset.sourceUrl,
 "- Archive: "+asset.archiveName,
 "- Archive SHA-256: "+asset.archiveSha256,
 "- Bundled CC0 license: "+asset.licenseFilePath+" (SHA-256 "+asset.licenseSha256+")",
 ...asset.sourceModelPaths.map((path,index)=>"- Source GLTF "+(index+1)+": "+path+" (SHA-256 "+asset.sourceModelSha256s[index]+")"),
 "- Release GLB: "+asset.glbPath+" (SHA-256 "+asset.glbSha256+")",
 "- Rig joints: "+asset.jointCount+"; hairstyle variants: "+asset.hairstyleOptions.join(", "),
 "- Binary size: "+asset.byteSize+" bytes",
 ""
]);
const attribution=[
 "# WILDRUNE Asset Attributions",
 "",
 "## WILDRUNE v1 CC0 character assets",
 "",
 "Quaternius Universal Base Characters, free Standard archive (itch.io file ID 7251445). The archive was retrieved through the official no-payment flow. No account was created and no payment was made. The paid Source archive was not used.",
 "",
 "- Official pack: https://quaternius.itch.io/universal-base-characters",
 "- Archive: Universal Base Characters[Standard].zip",
 "- Archive SHA-256: "+entry.archiveSha256,
 "- License text: web/assets/characters/licenses/License_Standard.txt",
 "- License SHA-256: "+entry.licenseSha256,
 "- License: CC0 1.0 Universal; public-domain dedication; legal code: https://creativecommons.org/publicdomain/zero/1.0/",
 "",
 "## Player base models",
 "",
 ...baseLines,
 "## Hairstyle meshes",
 "",
 ...hairLines,
 "## Build tools",
 "",
 "- tools/characters/pack_quaternius_gltf.mjs: original repository converter for self-contained rigged base GLBs.",
 "- tools/characters/pack_quaternius_hair_variants.mjs: original repository converter for two rigged hairstyle variants per character.",
 "- ImageMagick (CI build-time only): downsamples model textures to the 1024 px cap.",
 "",
 "### Exact bundled license text",
 "",
 licenseText.trim(),
 ""
].join("\n");
await writeFile(attributionPath,attribution);
console.log("PACKED "+gender+" hairstyles "+glb.length+" bytes SHA-256 "+entry.glbSha256+"; 65-joint skin; manifest and attributions updated.");
