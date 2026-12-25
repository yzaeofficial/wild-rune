import assert from "node:assert/strict";
import { Inventory } from "../web/src/inventory.ts";
import { createDefaultCosmeticSave,purchaseCosmetic } from "../web/src/cosmetics.ts";
import {
  APPLICATION_SAVE_KEY,APPLICATION_SAVE_BACKUP_KEY,
  loadApplicationSave,saveApplicationSave,sha256Hex
} from "../web/src/applicationSave.ts";

class MemoryStorage {
  values=new Map();
  failKey=null;
  getItem(key){return this.values.get(key)??null;}
  setItem(key,value){if(key===this.failKey)throw new Error("simulated storage failure");this.values.set(key,value);}
}
function payload(){
  const words=new Array(45).fill(0);words[0]=1;
  return {
    worldCore:{abiVersion:2,stateWords:words},
    player:{regionId:"veiled-grove",position:{x:-8,z:6}},
    character:{archetype:"male",appearance:{
      skinToneId:"skin-natural",hairStyleId:"hair-style-1",hairColorId:"hair-dark",
      topId:"starter-top",pantsId:"starter-pants",shoesId:"starter-shoes"
    }},
    inventory:new Inventory().toJSON(),
    quests:{activeQuestIds:["veiled-grove"],completedQuestIds:[],objectiveProgress:{}},
    runestones:{restoredRegionIds:[]},
    zones:{unlockedRegionIds:["veiled-grove"]},
    progression:{experience:0,level:1,currency:0},
    cosmetics:createDefaultCosmeticSave(),
    gathering:{herbRespawnAt:[[101,Date.now()+30000]]}
  };
}
assert.equal(sha256Hex(""),"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
assert.equal(sha256Hex("abc"),"ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");

const storage=new MemoryStorage();
assert.equal(loadApplicationSave(storage).kind,"empty");
const first=saveApplicationSave(storage,payload(),"2026-12-24T00:00:00.000Z");
assert.equal(first.revision,1);
assert.equal(first.checksum.startsWith("sha256:"),true);
let loaded=loadApplicationSave(storage);
assert.equal(loaded.kind,"loaded");
if(loaded.kind==="loaded"){
  assert.equal(loaded.source,"primary");
  assert.equal(loaded.envelope.payload.player.regionId,"veiled-grove");
  assert.equal(loaded.envelope.payload.inventory.slots.length,24);
  assert.deepEqual(loaded.envelope.payload.cosmetics,createDefaultCosmeticSave());
  assert.equal(loaded.envelope.payload.gathering.herbRespawnAt[0][0],101);
}
const secondPayload=payload();
const cosmeticPurchase=purchaseCosmetic(secondPayload.cosmetics,"forest-mantle",30);
assert.equal(cosmeticPurchase.ok,true);
if(!cosmeticPurchase.ok)throw new Error("Cosmetic purchase should succeed in save round-trip test.");
secondPayload.cosmetics=cosmeticPurchase.state;
secondPayload.progression.currency=cosmeticPurchase.currency;
const second=saveApplicationSave(storage,secondPayload,"2026-12-24T00:01:00.000Z");
assert.equal(second.revision,2);
loaded=loadApplicationSave(storage);
assert.equal(loaded.kind,"loaded");
if(loaded.kind==="loaded"){assert.equal(loaded.envelope.payload.progression.currency,15);assert.deepEqual(loaded.envelope.payload.cosmetics.unlockedIds,["forest-mantle"]);}
storage.values.set(APPLICATION_SAVE_KEY,"{truncated");
loaded=loadApplicationSave(storage);
assert.equal(loaded.kind,"loaded");
if(loaded.kind==="loaded"){
  assert.equal(loaded.source,"backup");
  assert.equal(loaded.envelope.revision,1);
}
storage.values.set(APPLICATION_SAVE_KEY,JSON.stringify({format:"wildrune-save",schemaVersion:2}));
assert.equal(loadApplicationSave(storage).kind,"future");
const beforePrimary=storage.getItem(APPLICATION_SAVE_KEY),beforeBackup=storage.getItem(APPLICATION_SAVE_BACKUP_KEY);
assert.throws(()=>saveApplicationSave(storage,payload()),/newer WILDRUNE save schema/);
assert.equal(storage.getItem(APPLICATION_SAVE_KEY),beforePrimary);
assert.equal(storage.getItem(APPLICATION_SAVE_BACKUP_KEY),beforeBackup);

const writeFailure=new MemoryStorage();
saveApplicationSave(writeFailure,payload(),"2026-12-24T00:00:00.000Z");
const oldPrimary=writeFailure.getItem(APPLICATION_SAVE_KEY);
const nextPayload=payload();nextPayload.progression.experience=25;
writeFailure.failKey=APPLICATION_SAVE_KEY;
assert.throws(()=>saveApplicationSave(writeFailure,nextPayload),/simulated storage failure/);
assert.equal(writeFailure.getItem(APPLICATION_SAVE_BACKUP_KEY),oldPrimary);
assert.equal(loadApplicationSave(writeFailure).kind,"loaded");
if(loadApplicationSave(writeFailure).kind==="loaded")assert.equal(loadApplicationSave(writeFailure).envelope.revision,1);

const legacyPayload=payload();
delete legacyPayload.cosmetics;
const legacyStorage=new MemoryStorage();
saveApplicationSave(legacyStorage,legacyPayload);
assert.equal(loadApplicationSave(legacyStorage).kind,"loaded","Older schema-v1 saves without the additive cosmetics field remain readable.");
const badCosmetics=payload();
badCosmetics.cosmetics={unlockedIds:[],equippedIds:{top:"forest-mantle",pants:"starter-pants",shoes:"starter-shoes"}};
assert.throws(()=>saveApplicationSave(new MemoryStorage(),badCosmetics),/Invalid WILDRUNE application save payload/);
const invalid=payload();
invalid.worldCore.stateWords.pop();
assert.throws(()=>saveApplicationSave(new MemoryStorage(),invalid),/Invalid WILDRUNE application save payload/);
const badInventory=payload();
badInventory.inventory={version:1,slots:[{itemId:"unknown",quantity:1}]};
assert.throws(()=>saveApplicationSave(new MemoryStorage(),badInventory),/Invalid WILDRUNE application save payload/);
const badPosition=payload();
badPosition.player.position.x=99;
assert.throws(()=>saveApplicationSave(new MemoryStorage(),badPosition),/Invalid WILDRUNE application save payload/);
const badQuest=payload();
badQuest.quests.activeQuestIds=["unknown"];
assert.throws(()=>saveApplicationSave(new MemoryStorage(),badQuest),/Invalid WILDRUNE application save payload/);
const recoveryStorage=new MemoryStorage();
saveApplicationSave(recoveryStorage,payload(),"2026-12-24T00:00:00.000Z");
const recoveredBackup=recoveryStorage.getItem(APPLICATION_SAVE_KEY);
const newer=payload();newer.progression.experience=40;
saveApplicationSave(recoveryStorage,newer,"2026-12-24T00:01:00.000Z");
const verifiedBackup=recoveryStorage.getItem(APPLICATION_SAVE_BACKUP_KEY);
recoveryStorage.setItem(APPLICATION_SAVE_KEY,"{damaged-primary");
const recovered=loadApplicationSave(recoveryStorage);
assert.equal(recovered.kind,"loaded");
if(recovered.kind==="loaded")assert.equal(recovered.source,"backup");
saveApplicationSave(recoveryStorage,payload(),"2026-12-24T00:02:00.000Z");
assert.equal(recoveryStorage.getItem(APPLICATION_SAVE_BACKUP_KEY),verifiedBackup,"A valid backup must not be overwritten by a corrupt primary during recovery.");
assert.equal(loadApplicationSave(recoveryStorage).kind,"loaded");
console.log("WILDRUNE application save v1 validation, SHA-256, revision, backup recovery, future-version and write-failure tests passed.");
