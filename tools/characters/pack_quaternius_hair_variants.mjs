import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {basename,dirname,join,resolve} from 'node:path';

const [firstPath,secondPath,outputPath,gender,archivePath,licensePath,manifestPath,attributionPath] = process.argv.slice(2);
assert.ok(firstPath&&secondPath&&outputPath&&['male','female'].includes(gender)&&archivePath&&licensePath&&manifestPath&&attributionPath,'Invalid hairstyle packer arguments.');
const align4=bytes=>{const padding=(4-bytes.length%4)%4;return padding?Buffer.concat([bytes,Buffer.alloc(padding)]):bytes;};
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
const first=JSON.parse(await readFile(firstPath,'utf8'));
const second=JSON.parse(await readFile(secondPath,'utf8'));
assert.equal(first.asset?.version,'2.0');assert.equal(second.asset?.version,'2.0');
assert.equal(first.skins?.length,1);assert.equal(second.skins?.length,1);
assert.deepEqual(first.skins[0].joints,second.skins[0].joints,'Hairstyles must share a humanoid skeleton.');
const firstBinary=await readFile(resolve(dirname(firstPath),first.buffers[0].uri));
const secondBinary=await readFile(resolve(dirname(secondPath),second.buffers[0].uri));
function inverseBindBytes(gltf,binary){const accessor=gltf.accessors[gltf.skins[0].inverseBindMatrices];const view=gltf.bufferViews[accessor.bufferView];const offset=(view.byteOffset??0)+(accessor.byteOffset??0);return binary.subarray(offset,offset+accessor.count*16*4);}
assert.deepEqual(inverseBindBytes(first,firstBin),inverseBindBytes(second,secondBinary),'Hairstyles must share identical inverse bind matrices.');
assert.deepEqual((first.images??[]).map(image=>image.uri),(second.images??[]).map(image=>image.ri),'Hairstyles must share one texture set.');
assert.equal(first.materials?.[0]?.name,second.materials?.[0]?.name,'Hairstyles must share one hair material.');
`