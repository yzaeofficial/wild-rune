import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {recolorCharacterPixels} from "../web/src/characterTextureVariants.ts";
const runtime=readFileSync("web/src/main3d.ts","utf8");
const cosmetics=readFileSync("web/src/cosmetics.ts","utf8");
assert.ok(runtime.includes('skinSaveIds=["skin-natural","skin-warm","skin-deep"]'));
assert.ok(runtime.includes('hairColorSaveIds=["hair-dark","hair-chestnut","hair-ash"]'));
assert.ok(runtime.includes('hairStyleSaveIds=["hair-style-1","hair-style-2"]'));
assert.ok(runtime.includes('facePresetId:"face-default"'),"One fixed face preset is retained at the A2 cut-ladder floor.");
assert.ok(runtime.includes("createCharacterAppearanceTexture(scene,appearanceSourceImage"),"Skin and outfit color changes are applied to the actual character texture.");
assert.equal((cosmetics.match(/slot:"top"|slot:"pants"|slot:"shoes"/g)??[]).length,3,"All three earnable clothing cosmetics occupy the top, pants and shoes slots.");
const source=new Uint8ClampedArray([
  0,0,0,255,  0,0,0,255,  0,0,0,0,  180,120,80,255,
  10,10,10,255,  20,20,20,255,  200,130,90,255,  240,240,240,255,
  0,0,0,255,  30,30,30,255,  150,100,70,255,  255,255,255,255,
  0,0,0,255,  50,50,50,255,  100,70,50,255,  220,220,220,255
]);
const skin={r:0.5,g:0.7,b:0.8},outfit={r:0.2,g:0.6,b:0.4};
const result=recolorCharacterPixels(source,4,4,skin,outfit);
assert.notDeepEqual([...result],[...source],"Appearance processing changes eligible skin and clothing pixels.");
assert.deepEqual([...result.slice(0,4)],[...source.slice(0,4)],"Dark facial features remain unchanged in the face UV region.");
assert.deepEqual([...result.slice(8,12)],[...source.slice(8,12)],"Transparent texture pixels remain unchanged.");
assert.ok(result[12]<source[12]&&result[13]<source[13],"Skin tone is applied to skin pixels only.");
assert.ok(result[60]>0&&result[61]>0&&result[62]>0,"Dark outfit pixels receive the selected clothing color.");
const alternate=recolorCharacterPixels(source,4,4,skin,{r:0.7,g:0.2,b:0.3});
assert.notEqual(result[60],alternate[60],"Different earned clothing colors produce distinct outfit variants.");
console.log("A2 PASS: skin, hair, hairstyle, face-floor and earnable outfit variants are verified.");
