import assert from "node:assert/strict";
import {resolve,dirname} from "node:path";
import {pathToFileURL} from "node:url";
import {NullEngine,Scene} from "@babylonjs/core";
import {WorldRuntime} from "../web/src/worldRuntime";
import {RegionSceneManager} from "../web/src/regionSceneManager";
import {REGION_BY_ID,REGION_ORDER} from "../web/src/regions";
import {loadWorld,saveWorld} from "../web/src/worldSave";
const modulePath=resolve(process.argv[2]??"build/wasm/wildrune.js");
const factory=(await import(pathToFileURL(modulePath).href)).default;
const game=await factory({locateFile:file=>resolve(dirname(modulePath),file)});
const world=new WorldRuntime(game),engine=new NullEngine(),scene=new Scene(engine),manager=new RegionSceneManager(scene);
const storageValues=new Map();
const storage={getItem:key=>storageValues.get(key)??null,setItem:(key,value)=>storageValues.set(key,value)};
function walkTo(targetId){
 const target=world.targetPosition(targetId);
 for(let i=0;i<900;i++){const state=world.status,dx=target.x-state.x,dz=target.z-state.z,distance=Math.hypot(dx,dz);if(distance<=1.3)return;world.move(dx/distance,dz/distance,.1);}
 assert.fail("WorldCore player failed to reach target "+targetId);
}
function syncScene(){
 const state=world.status,handle=manager.activate(state.regionId);
 assert.equal(handle.waterSurface.metadata.waterKind,handle.region.water.kind,state.regionId+" water surface is created from its region definition");
 assert.equal(handle.waterSurface.isPickable,false,state.regionId+" water surface does not intercept gameplay targets");
 assert.ok(handle.ruinMeshes.length>=3,state.regionId+" builds its ruin structure with two pillars and a lintel");
 assert.equal(handle.herbMeshes.size,handle.region.herbNodes.length,state.regionId+" builds all herb gathering instances");
 assert.ok(handle.ruinMeshes.every(mesh=>mesh.metadata.kind==="ruin"&&mesh.metadata.regionId===state.regionId),state.regionId+" ruin parts are tagged for cleanup and inspection");
 handle.region.resourceNodes.forEach((node,index)=>handle.resourceMeshes.get(node.targetId)?.setEnabled((state.collectedMask&(1<<index))===0));
 handle.region.discoveries.forEach((node,index)=>handle.discoveryMeshes.get(node.targetId)?.setEnabled((state.discoveryMask&(1<<index))===0));
 handle.setRestored(state.runestoneRestored);handle.setRouteOpen(state.runestoneRestored);return handle;
}
function boundaryRoundTrip(expectedRegion){
 const before=world.exportState();
 saveWorld(storage,before);
 manager.dispose();world.reset();
 const persisted=loadWorld(storage);
 assert.ok(persisted,"zone boundary writes a valid browser save");
 assert.equal(persisted.source,"primary");
 assert.equal(world.importState(persisted.snapshot),true,"full WorldCore state restores from browser save after simulated reload");
 assert.equal(world.status.regionId,expectedRegion);
 const handle=syncScene();assert.equal(handle.region.id,expectedRegion);assert.equal(manager.current,handle);
 const previous=REGION_ORDER[REGION_ORDER.indexOf(expectedRegion)-1];
 if(previous)assert.equal(scene.meshes.some(mesh=>mesh.name.startsWith(previous+"-")),false,"previous region scene is unloaded");
}
function completeRegion(regionId){
 const region=REGION_BY_ID[regionId];
 for(const node of region.resourceNodes){walkTo(node.targetId);assert.equal(world.interact(node.targetId),1,regionId+" resource collected");}
 for(const node of region.discoveries){walkTo(node.targetId);assert.equal(world.interact(node.targetId),9,regionId+" discovery collected");}
 const puzzle=region.puzzles[0];walkTo(puzzle.targetId);assert.equal(world.interact(puzzle.targetId),2,regionId+" puzzle opens");
 if(puzzle.type==="sequence"){for(const glyph of puzzle.sequence)world.activateGlyph(glyph);}
 else if(puzzle.type==="flow-routing"){[1,2,0].forEach((orientation,gate)=>world.setFlowGate(gate,orientation));}
 else{puzzle.targetAngles.forEach((angle,index)=>world.setReflectorAngle(index,angle));}
 assert.equal(world.status.puzzleSolved,true,regionId+" puzzle solved");
 walkTo(region.runestone.targetId);assert.equal(world.interact(region.runestone.targetId),3,regionId+" runestone restored");
 assert.equal(world.status.runestoneRestored,true);
 const handle=syncScene();assert.equal(handle.runestone.isEnabled(),true);
}
world.reset();
for(let index=0;index<REGION_ORDER.length;index++){
 const regionId=REGION_ORDER[index];assert.equal(world.status.regionId,regionId);completeRegion(regionId);
 if(index<REGION_ORDER.length-1){assert.equal(world.transitionToNext(),1);const next=world.status.regionId;assert.equal(next,REGION_ORDER[index+1]);syncScene();boundaryRoundTrip(next);}
}
assert.equal(world.status.completed,true);assert.equal(world.transitionToNext(),2);boundaryRoundTrip("ancient-reach");
assert.equal(world.status.completed,true,"completed ending state survives the browser save round-trip");
manager.dispose();scene.dispose();engine.dispose();
console.log("WorldCore + Babylon integration passed: three-region playthrough, puzzles, restoration, scene unload and boundary save/reload.");
