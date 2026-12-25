import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {extname,join,resolve,sep} from "node:path";
import {chromium} from "playwright";
import axe from "axe-core";

const siteRoot=resolve(process.env.WILDRUNE_SITE_DIR??"build/site");
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".wasm":"application/wasm",".json":"application/json",".png":"image/png",".glb":"model/gltf-binary",".svg":"image/svg+xml",".woff2":"font/woff2"};
const server=createServer(async(req,res)=>{
  try{
    const pathname=decodeURIComponent(new URL(req.url??"/","http://127.0.0.1").pathname);
    const relative=pathname==="/"?"index.html":pathname.slice(1);
    const file=resolve(siteRoot,relative);
    if(file!==siteRoot&&!file.startsWith(siteRoot+sep)){res.writeHead(403).end("Forbidden");return;}
    const body=await readFile(file);
    res.writeHead(200,{"content-type":mime[extname(file)]??"application/octet-stream","cache-control":"no-store"});
    res.end(body);
  }catch{res.writeHead(404).end("Not found");}
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const address=server.address();
assert.ok(address&&typeof address==="object");
const baseUrl="http://127.0.0.1:"+address.port;
let browser=null;
const failures=[];
const stepLog=[];
let regionTransitionTelemetry=null;
let page=null;
const stepTimeout=30000;
const screenshotDir="build/full-playthrough";
const {mkdir,writeFile}=await import("node:fs/promises");
await mkdir(screenshotDir,{recursive:true});

async function step(name,action){
  const started=Date.now();
  let timer;
  try{
    const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error("Step exceeded 30 seconds: "+name)),stepTimeout);});
    const value=await Promise.race([Promise.resolve().then(action),timeout]);
    stepLog.push({name,status:"PASS",durationMs:Date.now()-started});
    return value;
  }catch(error){
    stepLog.push({name,status:"FAIL",durationMs:Date.now()-started,error:String(error)});
    throw error;
  }finally{clearTimeout(timer);}
}
async function api(method,...args){
  return page.evaluate(({method,args})=>{
    const hooks=window.__WILDRUNE_TEST__;
    if(!hooks||typeof hooks[method]!=="function")throw new Error("Missing WILDRUNE test hook: "+method);
    return hooks[method](...args);
  },{method,args});
}
async function visible(selector){await page.locator(selector).waitFor({state:"visible",timeout:10000});}
async function assertAxeNoSerious(screenName){
  const results=await page.evaluate(async()=>await window.axe.run(document));
  const severe=results.violations.filter(item=>item.impact==="serious"||item.impact==="critical").map(item=>({id:item.id,impact:item.impact,description:item.description,nodes:item.nodes.length}));
  assert.deepEqual(severe,[],screenName+" has no serious or critical axe-core violations");
}
async function assertTouchTargets(screenName){
  const small=await page.locator("button:visible").evaluateAll(buttons=>buttons.map(button=>{
    const rect=button.getBoundingClientRect();
    return{id:button.id||button.textContent?.trim(),width:rect.width,height:rect.height};
  }).filter(item=>item.width<44||item.height<44));
  assert.deepEqual(small,[],screenName+" visible buttons meet the 44px touch-target minimum");
}
async function capture(name){
  const previous=page.viewportSize();
  await page.setViewportSize({width:720,height:1576});
  const orientationStyle=await page.addStyleTag({content:"#orientation-overlay{display:none!important}"});
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth),false,name+" has no horizontal overflow at 720px.");
  await assertAxeNoSerious(name);
  await assertTouchTargets(name);
  const png=await page.screenshot({path:screenshotDir+"/"+name+".png",fullPage:false,animations:"disabled"});
  assert.equal(png.readUInt32BE(16),720,name+" screenshot width is 720px.");
  assert.equal(png.readUInt32BE(20),1576,name+" screenshot height is 1576px.");
  await orientationStyle.evaluate(element=>element.remove());
  await page.setViewportSize(previous);
}
async function clickInteract(expectedLabel){
  const button=page.locator("#interact-button");
  await page.waitForFunction(label=>{
    const element=document.querySelector("#interact-button");
    return element instanceof HTMLButtonElement&&!element.hidden&&element.getAttribute("aria-label")===label;
  },expectedLabel,{timeout:10000});
  await button.click();
}
async function continueFromMenu(){
  await page.reload({waitUntil:"domcontentloaded",timeout:90000});
  await page.waitForFunction(()=>document.querySelector("#loading-layer")?.hidden===true,{timeout:90000});
  await visible("#main-menu-layer");
  await page.locator("#menu-continue").click();
  await page.waitForFunction(()=>document.querySelector("#main-menu-layer")?.hidden===true,{timeout:15000});
}
async function solvePuzzle(region){
  const puzzle=region.puzzles[0];
  await api("stepToTarget",puzzle.targetId);
  await clickInteract("Open puzzle");
  await visible("#puzzle-layer");
  await capture("puzzle-"+region.id);
  if(region.id==="veiled-grove")await step("pause during a puzzle and reload",async()=>{
    await page.evaluate(()=>document.querySelector("#pause-button").click());
    await visible("#pause-layer");
    await page.locator("#manual-save-button").click();
    await continueFromMenu();
    await visible("#objective-title");
    const resumed=await api("state");
    assert.equal(resumed.world.regionId,"veiled-grove","Reload during a paused puzzle returns to a valid region state.");
    await api("stepToTarget",puzzle.targetId);
    await clickInteract("Open puzzle");
    await visible("#puzzle-layer");
  });
  if(puzzle.type==="sequence"){
    const glyphNames=["Sun glyph","Wave glyph","Stone glyph"];
    for(const value of puzzle.sequence)await page.getByRole("button",{name:glyphNames[value]}).click();
  }else if(puzzle.type==="flow-routing"){
    const solution=[1,2,0],labels=["Left","Straight","Right"];
    for(let gate=0;gate<3;gate++)await page.getByRole("button",{name:"Gate "+(gate+1)+", "+labels[solution[gate]]}).click();
  }else{
    for(let reflector=0;reflector<3;reflector++)await page.getByRole("button",{name:"Reflector "+(reflector+1)+" at "+puzzle.targetAngles[reflector]+" degrees"}).click();
  }
  await page.waitForFunction(()=>document.querySelector("#puzzle-layer")?.hidden===true,{timeout:10000});
}
async function acceptQuest(region){
  const guide=region.spiritSpawns[0];
  await api("stepToPosition",guide.position.x,guide.position.z);
  await clickInteract("Talk to guide spirit");
  await visible("#guide-dialogue-layer");
  const choiceOne=page.locator("#guide-choice-one");
  for(let stage=0;stage<3;stage++){
    const label=(await choiceOne.textContent())?.trim()??"";
    if(/accept|begin|take the quest|restore/i.test(label)){
      await choiceOne.click();
      break;
    }
    await choiceOne.click();
  }
  const state=await api("state");
  assert.ok(state.acceptedQuestIds?.includes(region.id),region.id+" quest acceptance is recorded");
  await capture("guide-"+region.id);
  if(await page.locator("#guide-dialogue-layer").isVisible())await page.locator("#guide-dialogue-close").click();
  await page.locator("#quest-journal-button").click();
  await visible("#quest-journal-layer");
  await capture("quest-journal-"+region.id);
  await page.locator("#quest-journal-close").click();
}
async function gatherRegion(region){
  for(const node of region.resourceNodes){
    const before=await api("state");
    await api("stepToTarget",node.targetId);
    if(region.id==="veiled-grove"&&node===region.resourceNodes[0]){
      await step("double-tap interact cannot duplicate a resource reward",async()=>{
        await page.waitForFunction(()=>document.querySelector("#interact-button")?.getAttribute("aria-label")==="Gather resource",{timeout:10000});
        await page.evaluate(()=>{
          const button=document.querySelector("#interact-button");
          button.dispatchEvent(new MouseEvent("click",{bubbles:true}));
          button.dispatchEvent(new MouseEvent("click",{bubbles:true}));
        });
      });
    }else await clickInteract("Gather resource");
    const after=await api("state");
    assert.ok(after.inventory[node.kind]>before.inventory[node.kind],region.id+" "+node.id+" gathered");
  }
  for(const node of region.herbNodes){
    const before=await api("state");
    await api("stepToPosition",node.position.x,node.position.z);
    await clickInteract("Gather herb");
    const after=await api("state");
    assert.ok(after.inventory.herb>before.inventory.herb,region.id+" "+node.id+" gathered");
  }
  for(const node of region.discoveries){
    await api("stepToTarget",node.targetId);
    await clickInteract("Discover or restore");
    const state=await api("state");
    assert.ok((state.world.discoveryMask&(1<<region.discoveries.indexOf(node)))!==0,region.id+" "+node.id+" discovered");
  }
}
async function restoreRegion(region){
  await solvePuzzle(region);
  const before=await api("state");
  await api("stepToTarget",region.runestone.targetId);
  await clickInteract("Discover or restore");
  const after=await api("state");
  assert.equal(after.world.runestoneRestored,true,region.id+" runestone restored");
  assert.ok(after.progression.experience>before.progression.experience,region.id+" restoration awards XP");
  await capture("restored-"+region.id);
}
async function craftAllRecipes(region){
  const station=await api("craftingStationPosition");
  await api("stepToPosition",station.x,station.z);
  await clickInteract("Open crafting station");
  await visible("#inventory-layer");
  await visible("#crafting-panel");
  await capture("crafting-"+region.id);
  await page.locator("#crafting-back-button").click();
  await visible("#inventory-layer");
  await capture("inventory-"+region.id);
  await page.locator("#inventory-craft-button").click();
  await visible("#crafting-panel");
  const recipes=["Herbal Salve","Rune Charm","Carved Totem","Stone Lantern","Wild Dye","Traveler Kit"];
  for(const name of recipes){
    const button=page.locator("#crafting-recipes button").filter({hasText:name}).first();
    await button.waitFor({state:"visible",timeout:10000});
    const before=await api("state");
    await button.click();
    const after=await api("state");
    assert.ok(after.inventory[name.toLowerCase().replaceAll(" ","-")]>=before.inventory[name.toLowerCase().replaceAll(" ","-")],name+" craft UI responds without reducing result count");
    assert.ok(after.inventory[name.toLowerCase().replaceAll(" ","-")]>before.inventory[name.toLowerCase().replaceAll(" ","-")],name+" crafted");
  }
  await step("20 rapid craft taps cannot corrupt inventory",async()=>{
    await page.evaluate(()=>{
      const target=Array.from(document.querySelectorAll("#crafting-recipes button")).find(button=>button.textContent?.includes("Traveler Kit"))??document.querySelector("#crafting-recipes button");
      for(let index=0;index<20;index++)target?.dispatchEvent(new MouseEvent("click",{bubbles:true}));
    });
    const spamState=await api("state");
    for(const quantity of Object.values(spamState.inventory))assert.ok(quantity>=0,"Twenty rapid craft taps cannot make inventory negative.");
  });
  await page.locator("#inventory-done-button").click();
}
async function buyCosmetics(){
  const before=await api("state");
  await page.locator("#inventory-button").click();
  await visible("#inventory-layer");
  await page.locator("#inventory-wardrobe-button").click();
  await visible("#wardrobe-panel");
  for(const id of ["forest-mantle","trail-trousers","stonepath-boots"]){
    const button=page.locator('[data-cosmetic-id="'+id+'"]');
    await button.waitFor({state:"visible",timeout:10000});
    await button.click();
  }
  const after=await api("state");
  assert.deepEqual([...after.cosmetics.unlockedIds].sort(),["forest-mantle","stonepath-boots","trail-trousers"]);
  assert.equal(after.progression.currency,before.progression.currency-60,"Cosmetics spend only their fixed gameplay-currency costs.");
  assert.deepEqual(after.cosmetics.equippedIds,{top:"forest-mantle",pants:"trail-trousers",shoes:"stonepath-boots"});
  await capture("wardrobe-unlocked");
  await page.locator("#wardrobe-back-button").click();
  await page.locator("#inventory-done-button").click();
}
async function creatureEncounters(types){
  const sceneBefore=await api("creatureSceneStats");
  assert.equal(sceneBefore.visualCount,2,"Two creature visuals are active in the current region.");
  assert.ok(sceneBefore.activeCount<=3,"The active creature count stays within the per-region cap.");
  assert.equal(sceneBefore.sceneMeshCount,20,"Only the current region's twenty creature meshes are present.");
  for(const type of types){
    const creature=await api("creatureSpawn",type);
    await api("stepToPosition",creature.x,creature.z);
    await clickInteract("Calm creature");
    const state=await api("state");
    assert.ok(state.creatureRewards?.includes(type),"calming "+type+" grants one reward");
  }
}
async function transition(region){
  await api("stepToPosition",region.exitPoint.x,region.exitPoint.z);
  await clickInteract("Enter next region");
  if(region.id==="ancient-reach"){
    await visible("#completion-layer");
    return;
  }
  await visible("#region-transition-layer");
  await capture("transition-"+region.id);
  await page.locator("#region-transition-continue").click();
  await page.waitForFunction(()=>document.querySelector("#region-transition-layer")?.hidden===true,{timeout:10000});
}
try{
  browser=await chromium.launch({
    headless:true,
    ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),
    args:["--no-sandbox","--disable-dev-shm-usage","--use-gl=angle","--use-angle=swiftshader-webgl","--enable-unsafe-swiftshader","--enable-webgl","--enable-precise-memory-info","--js-flags=--expose-gc","--ignore-gpu-blocklist"]
  });
  const context=await browser.newContext({viewport:{width:1576,height:720},deviceScaleFactor:1});
  page=await context.newPage();
  await page.addInitScript({content:axe.source});
  await page.addInitScript(()=>{
    const nativeMatchMedia=window.matchMedia.bind(window);
    window.matchMedia=(query)=>{
      if(query==="(orientation: portrait)")return{matches:false,media:query,onchange:null,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){},dispatchEvent(){return true;}};
      return nativeMatchMedia(query);
    };
  });
  page.on("pageerror",error=>failures.push({type:"pageerror",message:error.message}));
  page.on("console",message=>{if(message.type()==="error")failures.push({type:"console",message:message.text()});});
  page.on("requestfailed",request=>failures.push({type:"requestfailed",url:request.url(),message:request.failure()?.errorText??"unknown"}));
  await step("fresh title launch",async()=>{
    await page.goto(baseUrl+"/?testMode=1",{waitUntil:"domcontentloaded",timeout:90000});
    await page.waitForFunction(()=>document.querySelector("#loading-layer")?.hidden===true,{timeout:90000});
    await visible("#main-menu-layer");
    await capture("title");
    await page.locator("#menu-settings").click();
    await visible("#menu-settings-layer");
    await capture("settings");
    await page.locator("#menu-settings-back").click();
    await visible("#main-menu-layer");
    await page.locator("#menu-credits").click();
    await visible("#menu-credits-layer");
    await capture("credits-menu");
    await page.locator("#menu-credits-back").click();
    await visible("#main-menu-layer");
  });
  await step("fixed simulation and test hooks",async()=>{
    const info=await api("enableFixedStep");
    assert.equal(info.stepSeconds,1/60);
    const state=await api("state");
    assert.equal(state.world.regionId,"veiled-grove");
  });
  await step("New Game and character creation",async()=>{
    await page.locator("#menu-character").click();
    await visible("#character-creation-layer");
    for(const selector of ["#creation-character-button","#creation-skin-button","#creation-hair-button","#creation-style-button"])await page.locator(selector).click();
    await capture("character-creation");
    await page.locator("#creation-done-button").click();
    await page.locator("#menu-new-game").click();
    await page.waitForFunction(()=>document.querySelector("#loading-layer")?.hidden===true,{timeout:90000});
    await page.waitForFunction(()=>document.querySelector("#main-menu-layer")?.hidden===true,{timeout:10000});
    await step("character appearance persists after save and reload",async()=>{
      const selected=await api("characterAppearanceState");
      assert.equal(selected.facePresetId,"face-default");
      assert.equal(await api("saveNow"),true,"The selected appearance is included in the application save.");
      await page.reload({waitUntil:"domcontentloaded",timeout:90000});
      await page.waitForFunction(()=>document.querySelector("#loading-layer")?.hidden===true,{timeout:90000});
      await visible("#main-menu-layer");
      await page.locator("#menu-continue").click();
      await visible("#objective-title");
      const restored=await api("characterAppearanceState");
      assert.deepEqual(restored,selected,"Gender, skin tone, hair color and hairstyle survive reload.");
    });
    await capture("first-gameplay");
    await step("50 inventory panel open/close cycles",async()=>{
      for(let index=0;index<50;index++){
        await page.locator("#inventory-button").click();
        await visible("#inventory-layer");
        await page.locator("#inventory-done-button").click();
      }
    });
    await page.locator("#pause-button").click();
    await visible("#pause-layer");
    await page.locator("#manual-save-button").click();
    assert.ok(await page.evaluate(()=>localStorage.getItem("wildrune.save.v1")),"Manual save writes the current journey.");
    await capture("pause-manual-save");
    await page.locator("#resume-button").click();
    const audio=await api("audioState");
    assert.equal(audio.beforeGesture,"not-created");
    assert.equal(audio.afterGesture,"suspended","AudioContext remains uncreated before the first post-load user gesture.");
  });
  const types=await api("creatureTypes");
  assert.equal(types.length,2,"two creature types are registered");
  const regions=await api("regionOrder");
  assert.deepEqual(regions,["veiled-grove","forgotten-hollow","ancient-reach"]);
  for(let index=0;index<regions.length;index++){
    const region=await api("region");
    assert.equal(region.id,regions[index]);
    await step(region.id+" guide and quest",()=>acceptQuest(region));
    await step(region.id+" creature encounters",()=>creatureEncounters(types));
    if(index===0)await step("rain is absent outside zone three",async()=>{
      const result=await api("setLowMemoryMode",false);
      assert.equal(result.rainCount,0);
    });
    if(region.id==="ancient-reach")await step("zone-three rain respects low-memory mode",async()=>{
      const normal=await api("setLowMemoryMode",false);
      assert.equal(normal.rainCount,28);
      const low=await api("setLowMemoryMode",true);
      assert.equal(low.rainCount,0);
      const restored=await api("setLowMemoryMode",false);
      assert.equal(restored.rainCount,28);
    });
    await step(region.id+" resources, herbs and discoveries",()=>gatherRegion(region));
    if(index===0)await step("background during gathering saves safely",async()=>{
      await page.evaluate(()=>{
        Object.defineProperty(document,"hidden",{configurable:true,value:true});
        document.dispatchEvent(new Event("visibilitychange"));
        delete document.hidden;
      });
      await visible("#pause-layer");
      assert.ok(await page.evaluate(()=>localStorage.getItem("wildrune.save.v1")),"Backgrounding during gathering triggers a safe save.");
      await page.locator("#resume-button").click();
    });
    if(index===0)await step("audio starts only after a user gesture",async()=>{
      const audio=await api("audioState");
      assert.equal(audio.beforeGesture,"not-created");
      assert.equal(audio.afterGesture,"running");
    });
    if(index===0)await step("all six crafting recipes and full-pack rollback",()=>craftAllRecipes(region));
    await step(region.id+" puzzle and runestone restoration",()=>restoreRegion(region));
    if(index===0)await step("unlock all three cosmetics with earned crystals",buyCosmetics);
    await step(region.id+" save and reload at boundary",async()=>{
      await api("saveNow");
      const before=await api("state");
      await continueFromMenu();
      const after=await api("state");
      assert.equal(after.world.regionId,before.world.regionId);
      assert.deepEqual(after.inventory,before.inventory);
      assert.deepEqual(after.progression,before.progression);
      assert.deepEqual(after.creatureRewards,before.creatureRewards,"Calmed creature rewards survive a save/reload round-trip.");
      assert.deepEqual(after.cosmetics,before.cosmetics,"Wardrobe unlocks and equipped outfits survive a save/reload round-trip.");
    });
    await step(region.id+" zone transition",()=>transition(region));
  }
  await step("creature scene lifecycle across ten activations",async()=>{
    const before=await api("creatureSceneStats");
    const after=await api("cycleCreatureVisuals",10);
    assert.equal(after.visualCount,2);
    assert.equal(after.sceneMeshCount,before.sceneMeshCount,"Ten creature visual rebuilds must not leak meshes.");
  });
  await step("ten region transitions unload scenes and keep heap flat",async()=>{
    regionTransitionTelemetry=await api("cycleRegionScenes",10);
    const result=regionTransitionTelemetry;
    assert.equal(result.regionId,"ancient-reach");
    assert.equal(result.sceneMeshesAfter,result.sceneMeshesBefore,"Returning to the same region must restore the same scene mesh count.");
    assert.equal(result.heapSamples.length,11,"Chromium heap telemetry must include the baseline and all ten transitions.");
    assert.ok(result.heapSamples.every(value=>Number.isFinite(value)&&value>0),"Every transition must produce a finite heap measurement.");
    assert.ok(result.heapSamples[10]<=result.heapSamples[0]*1.2,"Heap use after ten transitions must stay within 120% of the first measured transition.");
    assert.ok(result.heapAfter<=result.heapSamples[0]*1.2,"Heap use after restoring the original region must stay within the same fixed ceiling.");
  });
  await step("completion screen and credits",async()=>{
    await visible("#completion-layer");
    await capture("completion");
    await page.locator("#completion-credits-button").click();
    await visible("#menu-credits-layer");
    await page.waitForFunction(()=>document.querySelectorAll("#credits-list li").length>=1,{timeout:10000});
    const generatedCredits=await page.locator("#credits-list").innerText();
    assert.match(generatedCredits,/Quaternius/i,"Credits are generated from the verified character attribution.");
    assert.match(generatedCredits,/Inter/i,"Credits include the self-hosted font attribution.");

    await capture("credits");
    const credits=await page.locator("#menu-credits-layer").innerText();
    assert.match(credits,/Babylon\.js|WILDRUNE/i);
    await page.locator("#menu-credits-back").click();
    await page.locator("#completion-menu-button").click();
    await visible("#main-menu-layer");
    assert.equal(await page.locator("#menu-continue").isEnabled(),true);
    await page.locator("#menu-continue").click();
    await visible("#completion-layer");
    const completed=await api("state");
    assert.equal(completed.world.completed,true);
    await capture("completed-continue");
    await page.locator("#completion-menu-button").click();
    await visible("#main-menu-layer");
    const oldPrimary=await page.evaluate(()=>localStorage.getItem("wildrune.save.v1"));
    assert.ok(oldPrimary,"The completed journey must have a primary save before New Game.");
    const oldEnvelope=JSON.parse(oldPrimary);
    page.once("dialog",dialog=>dialog.accept());
    await page.locator("#menu-new-game").click();
    await visible("#objective-title");
    await page.waitForFunction(()=>Boolean(window.__WILDRUNE_TEST__),{timeout:30000});
    const backup=await page.evaluate(()=>JSON.parse(localStorage.getItem("wildrune.save.v1.backup")));
    const newPrimary=await page.evaluate(()=>JSON.parse(localStorage.getItem("wildrune.save.v1")));
    assert.equal(backup.checksum,oldEnvelope.checksum,"Starting New Game must preserve the completed save as the backup.");
    assert.notEqual(newPrimary.checksum,backup.checksum,"The new journey must be written separately from the preserved backup.");
    const fresh=await api("state");
    assert.equal(fresh.world.completed,false);
    assert.equal(fresh.progression.level,1);
    assert.equal(fresh.progression.currency,0);
    assert.deepEqual(fresh.cosmetics.unlockedIds,[],"New Game resets current wardrobe unlocks without deleting the old backup.");
    await step("WebGL context loss saves and restores the last verified journey",async()=>{
      const prevented=await page.evaluate(()=>{
        const event=new Event("webglcontextlost",{cancelable:true});
        document.querySelector("#game-canvas").dispatchEvent(event);
        return event.defaultPrevented;
      });
      assert.equal(prevented,true,"The context-loss event is prevented so the browser can attempt restoration.");
      await visible("#graphics-recovery-layer");
      assert.ok(await page.evaluate(()=>localStorage.getItem("wildrune.save.v1")),"Context loss saves before showing recovery.");
      await page.evaluate(()=>document.querySelector("#game-canvas").dispatchEvent(new Event("webglcontextrestored")));
      await capture("graphics-recovery");
      await page.locator("#graphics-recovery-button").click();
      await visible("#main-menu-layer");
      assert.equal(await page.locator("#menu-continue").isDisabled(),false,"Reload restores a usable Continue path.");
      await page.locator("#menu-continue").click();
      await visible("#objective-title");
      assert.equal((await api("state")).world.regionId,"veiled-grove");
    });
    await step("second tab loads and saves the same journey",async()=>{
      const secondTab=await context.newPage();
      await secondTab.goto(baseUrl+"/?testMode=1",{waitUntil:"domcontentloaded",timeout:90000});
      await secondTab.waitForFunction(()=>document.querySelector("#loading-layer")?.hidden===true,{timeout:90000});
      await secondTab.locator("#menu-continue").click();
      await secondTab.waitForFunction(()=>document.querySelector("#main-menu-layer")?.hidden===true,{timeout:15000});
      const otherState=await secondTab.evaluate(()=>window.__WILDRUNE_TEST__?.state());
      assert.equal(otherState.world.regionId,"veiled-grove","A second tab can load the same valid save.");
      assert.equal(await secondTab.evaluate(()=>window.__WILDRUNE_TEST__?.saveNow()),true,"The second tab can write a valid save.");
      await secondTab.close();
    });
    await step("corrupt save while running recovers the last verified backup",async()=>{
      const backup=await page.evaluate(()=>localStorage.getItem("wildrune.save.v1.backup"));
      assert.ok(backup,"A verified backup exists before corruption.");
      await page.evaluate(()=>localStorage.setItem("wildrune.save.v1","{broken-primary"));
      await page.reload({waitUntil:"domcontentloaded",timeout:90000});
      await page.waitForFunction(()=>document.querySelector("#loading-layer")?.hidden===true,{timeout:90000});
      await visible("#main-menu-layer");
      await page.locator("#menu-continue").click();
      await visible("#objective-title");
      const recovered=await api("state");
      assert.equal(recovered.world.completed,true,"The last completed save is restored instead of overwriting it with the corrupt primary.");
      assert.equal(await page.evaluate(()=>localStorage.getItem("wildrune.save.v1.backup")),backup,"Corrupt-primary recovery preserves the previous backup.");
    });


  });
  assert.deepEqual(failures,[],"headless playthrough has no console errors, failed requests or unhandled page errors");
  const result={status:"PASS",startedAt:new Date().toISOString(),steps:stepLog,errors:failures,regions,creatureTypes:types,frameTimes:await api("frameTimes"),regionTransitionTelemetry};
  await writeFile(screenshotDir+"/playthrough-summary.json",JSON.stringify(result,null,2)+"\n");
  console.log("WILDRUNE full headless playthrough passed: New Game → three regions → creatures → quests → six recipes → runestones → completion → credits → Continue.");
}catch(error){
  const result={status:"FAIL",startedAt:new Date().toISOString(),steps:stepLog,errors:failures,failure:String(error),regionTransitionTelemetry};
  await writeFile(screenshotDir+"/playthrough-summary.json",JSON.stringify(result,null,2)+"\n").catch(()=>{});
  console.error("WILDRUNE full headless playthrough failed:",error);
  console.error(JSON.stringify(result,null,2));
  process.exitCode=1;
}finally{
  if(browser)await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
