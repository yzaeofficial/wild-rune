import assert from "node:assert/strict";
import {readdirSync,readFileSync,statSync,mkdirSync,writeFileSync} from "node:fs";
import {join,relative,resolve} from "node:path";
import {gzipSync} from "node:zlib";
const site=resolve("build/site");
assert.ok(statSync(site).isDirectory(),"The release build artifact must be present in the v1 gate.");
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(join(dir,entry.name)):[join(dir,entry.name)]);}
function dimensions(bytes){
  if(bytes.length>=24&&bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return{width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20),format:"png"};
  if(bytes.length>4&&bytes[0]===0xff&&bytes[1]===0xd8){
    let offset=2;
    while(offset+9<bytes.length){
      if(bytes[offset]!==0xff){offset++;continue;}
      const marker=bytes[offset+1],length=bytes.readUInt16BE(offset+2);
      if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker))return{height:bytes.readUInt16BE(offset+5),width:bytes.readUInt16BE(offset+7),format:"jpeg"};
      offset+=2+length;
    }
  }
  return null;
}
function inspectGlb(path){
  const bytes=readFileSync(path);
  assert.equal(bytes.readUInt32LE(0),0x46546c67,path+" is a GLB container.");
  assert.equal(bytes.readUInt32LE(4),2,path+" uses GLB 2.0.");
  const jsonLength=bytes.readUInt32LE(12);
  const json=JSON.parse(bytes.toString("utf8",20,20+jsonLength).trim());
  const accessors=json.accessors??[];
  let triangles=0;
  for(const mesh of json.meshes??[])for(const primitive of mesh.primitives??[]){
    if((primitive.mode??4)!==4)continue;
    const count=primitive.indices===undefined?accessors[primitive.attributes?.POSITION]?.count:accessors[primitive.indices]?.count;
    assert.ok(Number.isInteger(count),path+" has measurable triangle geometry.");
    triangles+=Math.floor(count/3);
  }
  const binStart=20+jsonLength+8;
  const views=json.bufferViews??[];
  const textures=[];
  for(const image of json.images??[]){
    let imageBytes;
    if(typeof image.uri==="string"&&image.uri.startsWith("data:"))imageBytes=Buffer.from(image.uri.slice(image.uri.indexOf(",")+1),"base64");
    else if(Number.isInteger(image.bufferView)){
      const view=views[image.bufferView];
      assert.ok(view,path+" references a valid image buffer view.");
      const start=binStart+(view.byteOffset??0);
      imageBytes=bytes.subarray(start,start+view.byteLength);
    }else throw new Error(path+" contains a texture that cannot be measured.");
    const size=dimensions(imageBytes);
    assert.ok(size&&size.width>0&&size.height>0,path+" contains an image with measurable dimensions.");
    textures.push(size);
  }
  return{bytes:bytes.length,triangles,textures};
}
const files=walk(site);
const totalBytes=files.reduce((sum,path)=>sum+statSync(path).size,0);
const gzipBytes=files.reduce((sum,path)=>sum+gzipSync(readFileSync(path),{level:9}).length,0);
const externalCharacterTextures=files.filter(path=>/assets\/characters\/textures\/.*\.png$/i.test(path));
assert.ok(externalCharacterTextures.length>=2,"Both gender-specific character appearance textures ship with the release.");
const externalTextureSizes=externalCharacterTextures.map(path=>({file:relative(site,path),...dimensions(readFileSync(path))}));
for(const texture of externalTextureSizes)assert.ok(texture&&texture.width===1024&&texture.height===1024,"Character appearance texture dimensions are measured and remain 1024x1024.");
const glbs=files.filter(path=>path.toLowerCase().endsWith(".glb"));
assert.ok(glbs.length>=4,"All four character base/hair GLBs must be in the release build.");
const characters=glbs.map(path=>({file:relative(site,path),...inspectGlb(path)}));
for(const character of characters){
  assert.ok(character.bytes<=8*1024*1024,character.file+" exceeds the 8 MiB optimized GLB budget.");
  assert.ok(character.triangles<=60000,character.file+" exceeds the 60,000 triangle ceiling.");
  for(const texture of character.textures)assert.ok(Math.max(texture.width,texture.height)<=1024,character.file+" has a texture above 1024px.");
}
const largestTexture=Math.max(0,...characters.flatMap(character=>character.textures.map(texture=>Math.max(texture.width,texture.height))),...externalTextureSizes.map(texture=>Math.max(texture.width,texture.height)));
const maxBaseGpu=Math.max(0,...characters.filter(character=>/wildrune_(male|female)\.glb$/i.test(character.file)).map(character=>character.textures.reduce((sum,texture)=>sum+texture.width*texture.height*4*4/3,0)));
const maxHairGpu=Math.max(0,...characters.filter(character=>/wildrune_hair_(male|female)\.glb$/i.test(character.file)).map(character=>character.textures.reduce((sum,texture)=>sum+texture.width*texture.height*4*4/3,0)));
const estimatedGpuBytes=maxBaseGpu+maxHairGpu;
const payloadLimit=50*1024*1024;
assert.ok(totalBytes<=payloadLimit,"Uncompressed first-playable payload exceeds 50 MiB.");
assert.ok(gzipBytes<=payloadLimit,"Gzip-compressed first-playable payload exceeds 50 MiB.");
assert.ok(estimatedGpuBytes<=32*1024*1024,"Estimated active character GPU textures exceed 32 MiB.");
const report={payloadBytes:totalBytes,payloadGzipBytes:gzipBytes,payloadLimitBytes:payloadLimit,largestTextureDimension:largestTexture,estimatedActiveCharacterGpuBytes:Math.ceil(estimatedGpuBytes),characters,externalCharacterTextures:externalTextureSizes};
mkdirSync("build/evidence",{recursive:true});
writeFileSync("build/evidence/performance-budget.json",JSON.stringify(report,null,2)+"\n");
console.log("I1 PASS: "+JSON.stringify(report));
