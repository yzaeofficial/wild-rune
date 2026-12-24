import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {extname,resolve,sep} from "node:path";
import {chromium} from "playwright";

const root=resolve(process.env.WILDRUNE_SITE_DIR??"build/site");
const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".wasm":"application/wasm",".json":"application/json",".glb":"model/gltf-binary",".png":"image/png",".woff2":"font/woff2"};
const server=createServer(async(req,res)=>{
  try{
    const path=decodeURIComponent(new URL(req.url??"/","http://127.0.0.1").pathname);
    const file=resolve(root,path==="/"?"index.html":path.slice(1));
    if(file!==root&&!file.startsWith(root+sep)){res.writeHead(403).end();return;}
    const body=await readFile(file);
    res.writeHead(200,{"content-type":types[extname(file)]??"application/octet-stream","cache-control":"no-store"});
    res.end(body);
  }catch{
    if(res.headersSent){if(!res.writableEnded)res.destroy();return;}
    if(!res.writableEnded)res.writeHead(404).end();
  }
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const address=server.address();
const url="http://127.0.0.1:"+address.port;
let browser;
try{
  browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),args:["--no-sandbox","--disable-dev-shm-usage","--use-gl=angle","--use-angle=swiftshader-webgl","--enable-unsafe-swiftshader","--enable-webgl","--ignore-gpu-blocklist"]});
  const page=await browser.newPage({viewport:{width:1576,height:720}});
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("console",message=>{if(message.type()==="error")errors.push(message.text());});
  await page.goto(url+"/?testMode=1",{waitUntil:"domcontentloaded",timeout:90000});
  await page.waitForFunction(()=>document.querySelector("#loading-layer")?.hidden===true,{timeout:90000});
  await page.locator("#main-menu-layer").waitFor({state:"visible"});
  await page.locator("#menu-new-game").click();
  await page.waitForFunction(()=>document.querySelector("#main-menu-layer")?.hidden===true,{timeout:15000});
  const inspect=()=>page.evaluate(()=>{
    const hook=window.__WILDRUNE_TEST__;
    if(!hook||typeof hook.characterSceneStats!=="function")throw new Error("Missing test-only characterSceneStats() inspection hook.");
    return hook.characterSceneStats();
  });
  const first=await inspect();
  assert.ok(first.activeCharacterId==="male"||first.activeCharacterId==="female");
  const inactiveIds=[];
  let previousState=first;
  for(let i=0;i<10;i++){
    await page.locator("#pause-button").click();
    const navigation=page.waitForNavigation({waitUntil:"domcontentloaded",timeout:90000});
    await page.locator("#character-button").click();
    await navigation;
    await page.waitForFunction(()=>document.querySelector("#loading-layer")?.hidden===true,{timeout:90000});
    await page.locator("#main-menu-layer").waitFor({state:"visible",timeout:15000});
    await page.locator("#menu-continue").click();
    await page.waitForFunction(()=>document.querySelector("#main-menu-layer")?.hidden===true,{timeout:15000});
    const current=await inspect();
    assert.notEqual(current.activeCharacterId,previousState.activeCharacterId,"Each toggle switches the active body.");
    assert.ok(current.activeMeshCount>0&&current.activeMaterialCount>0&&current.activeTextureCount>0,"Active character retains meshes, materials and textures.");
    assert.deepEqual(current.inactiveCharacterMeshIds,[],"Inactive character meshes must be disposed.");
    assert.deepEqual(current.inactiveCharacterMaterialIds,[],"Inactive character materials must be disposed.");
    assert.deepEqual(current.inactiveCharacterTextureIds,[],"Inactive character textures must be disposed.");
    inactiveIds.push(current.activeCharacterId);
    previousState=current;
  }
  const final=await inspect();
  assert.equal(final.switchCount,10,"Exactly ten male/female switches were performed.");
  assert.deepEqual(errors,[],"No browser errors while character assets switch.");
  console.log("A4 PASS: ten male/female switches retain only the active character's meshes, materials and textures.");
}catch(error){
  console.error("A4 FAIL:",error);
  process.exitCode=1;
}finally{
  if(browser)await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
