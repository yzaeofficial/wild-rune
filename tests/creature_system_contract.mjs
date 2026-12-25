import assert from "node:assert/strict";
import {CreatureSystem} from "../web/src/creatures.ts";

class MemoryStorage {
  values=new Map();
  getItem(key){return this.values.get(key)??null;}
  setItem(key,value){this.values.set(key,value);}
  removeItem(key){this.values.delete(key);}
}

const spawns=[
  {id:"grove-mossling",kind:"mossling",x:-3,z:4,patrolRadius:1.2,detectionRadius:6,despawnDistance:18},
  {id:"grove-stoneback",kind:"stoneback",x:4,z:-2,patrolRadius:0.8,detectionRadius:5,despawnDistance:18}
];
const storage=new MemoryStorage();
const system=new CreatureSystem(storage);

assert.throws(()=>system.enterRegion("too-many",[
  ...spawns,{...spawns[0],id:"third"},{...spawns[1],id:"fourth"}
]),/maximum of three/i);
system.enterRegion("veiled-grove",spawns);
assert.equal(system.countActive(),2);
assert.deepEqual(new Set(system.getCreatures().map(item=>item.kind)),new Set(["mossling","stoneback"]));

system.update({x:-2,z:4},1/60);
assert.equal(system.getCreature("grove-mossling").state,"chase","Nearby player should trigger detection and chase.");
for(let i=0;i<12;i++)system.update({x:-2,z:4},1/60);
system.update({x:10,z:10},1/60);
assert.equal(system.getCreature("grove-mossling").state,"return","Creature should return after the player leaves its chase radius.");
for(let i=0;i<180;i++)system.update({x:10,z:10},1/60);
assert.equal(system.getCreature("grove-mossling").state,"patrol","Creature should resume patrol at its spawn.");

const near={x:system.getCreature("grove-mossling").x,z:system.getCreature("grove-mossling").z};
const calmed=system.calm("grove-mossling",near);
assert.equal(calmed.ok,true);
assert.equal(calmed.reward.currency,8);
assert.equal(system.calm("grove-mossling",near).ok,false,"A spawn can only be calmed and rewarded once.");
assert.equal(system.getCreature("grove-mossling").state,"calmed");

const stoneback=system.getCreature("grove-stoneback");
assert.ok(stoneback);
system.update({x:stoneback.x,z:stoneback.z},1/60);
assert.equal(system.getCreature("grove-stoneback").state,"chase","Stoneback detects and chases the player.");
const stonebackNow=system.getCreature("grove-stoneback");
const stonebackCalm=system.calm("grove-stoneback",{x:stonebackNow.x,z:stonebackNow.z});
assert.equal(stonebackCalm.ok,true,"Stoneback can be calmed with one interaction.");
assert.equal(stonebackCalm.reward.experience,12);
assert.equal(stonebackCalm.reward.currency,8);
assert.equal(system.calm("grove-stoneback",{x:stonebackNow.x,z:stonebackNow.z}).ok,false,"Stoneback reward is once per spawn.");

const reloaded=new CreatureSystem(storage);
reloaded.enterRegion("veiled-grove",spawns);
assert.equal(reloaded.getCreature("grove-mossling").state,"calmed","Calmed state must survive reload.");
assert.equal(reloaded.getCreature("grove-stoneback").state,"calmed","Stoneback calm state must survive reload.");
assert.equal(reloaded.calm("grove-mossling",near).ok,false,"Reload must not grant a duplicate reward.");

reloaded.update({x:100,z:100},1/60);
assert.equal(reloaded.getCreature("grove-stoneback").active,false,"Distant creatures should despawn.");
reloaded.update({x:4,z:-2},1/60);
assert.equal(reloaded.getCreature("grove-stoneback").active,true,"A creature should reactivate near its spawn.");

for(let index=0;index<10;index++){
  reloaded.enterRegion("region-"+index,spawns.map((spawn,i)=>({...spawn,id:"r"+index+"-"+i})));
  assert.ok(reloaded.countActive()<=3,"Zone transitions must respect the active creature cap.");
}
reloaded.dispose();
assert.equal(reloaded.countActive(),0,"Disposing a region must release all creature state.");
const boundaryStorage=new MemoryStorage();
const boundary=new CreatureSystem(boundaryStorage);
boundary.enterRegion("veiled-grove",[spawns[0]]);
boundary.update({x:spawns[0].x,z:spawns[0].z},1/60);
assert.equal(boundary.getCreature(spawns[0].id)?.state,"chase","Creature enters chase before the boundary.");
boundary.enterRegion("forgotten-hollow",[{...spawns[0],id:"hollow-mossling",x:2,z:3}]);
assert.equal(boundary.getCreature(spawns[0].id),undefined,"Leaving the region disposes the chased creature instance.");
assert.equal(boundary.getCreature("hollow-mossling")?.state,"patrol","The new region starts with its own creature state.");
console.log("Creature behavior, rewards, persistence, cap, despawn and transition lifecycle contracts passed.");
