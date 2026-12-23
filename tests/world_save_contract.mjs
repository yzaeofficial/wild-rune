import assert from "node:assert/strict";
import {loadWorld,saveWorld,migrateLegacyGroveSave,WORLD_SAVE_KEY,WORLD_SAVE_BACKUP_KEY} from "../web/src/worldSave";
class MemoryStorage {
 values=new Map();
 failNextPrimaryWrite=false;
 getItem(key){return this.values.get(key)??null;}
 setItem(key,value){if(key===WORLD_SAVE_KEY&&this.failNextPrimaryWrite){this.failNextPrimaryWrite=false;throw new Error("simulated quota/write failure");}this.values.set(key,value);}
}
const storage=new MemoryStorage();
const first={words:Float32Array.from({length:45},(_,i)=>i)};
const second={words:Float32Array.from({length:45},(_,i)=>i+10)};
assert.equal(loadWorld(storage),null);
saveWorld(storage,first);
assert.equal(loadWorld(storage)?.source,"primary");
storage.failNextPrimaryWrite=true;
assert.throws(()=>saveWorld(storage,second),/simulated quota/);
assert.equal(loadWorld(storage)?.snapshot.words[0],0,"failed primary write leaves the previous complete save intact");
saveWorld(storage,second);
assert.equal(loadWorld(storage)?.snapshot.words[0],10);
assert.ok(storage.getItem(WORLD_SAVE_BACKUP_KEY));
const raw=storage.getItem(WORLD_SAVE_KEY);
const corrupted=JSON.parse(raw);corrupted.words[5]=999;
storage.values.set(WORLD_SAVE_KEY,JSON.stringify(corrupted));
const recovered=loadWorld(storage);
assert.equal(recovered?.source,"backup");
assert.equal(recovered?.snapshot.words[0],0);
storage.values.set(WORLD_SAVE_KEY,"{truncated");
assert.equal(loadWorld(storage)?.source,"backup");
storage.values.clear();
assert.equal(loadWorld(storage),null);
assert.throws(()=>saveWorld(storage,{words:new Float32Array(44)}),/Invalid WorldCore/);

// A save from a newer build must remain untouched, including when a valid older backup exists.
const futurePrimary=JSON.stringify({schema:3,words:Array(45).fill(0),checksum:"future"});
storage.values.set(WORLD_SAVE_KEY,futurePrimary);
storage.values.set(WORLD_SAVE_BACKUP_KEY,raw);
assert.throws(()=>saveWorld(storage,first),/newer WILDRUNE save schema/);
assert.equal(storage.getItem(WORLD_SAVE_KEY),futurePrimary,"future primary is never overwritten");
assert.equal(storage.getItem(WORLD_SAVE_BACKUP_KEY),raw,"valid backup is preserved beside future primary");
storage.values.delete(WORLD_SAVE_KEY);
const futureBackup=JSON.stringify({schema:4,words:Array(45).fill(0),checksum:"future"});
storage.values.set(WORLD_SAVE_BACKUP_KEY,futureBackup);
assert.throws(()=>saveWorld(storage,first),/newer WILDRUNE save schema/);
assert.equal(storage.getItem(WORLD_SAVE_BACKUP_KEY),futureBackup,"future backup is never overwritten");

console.log("World save storage passed: checksum validation, last-known-good backup, interrupted write and corruption fallback.");

const inventorySave={version:1,slots:Array.from({length:24},(_,index)=>index===0?{itemId:"wood",quantity:7}:null)};
const inventoryStorage=new MemoryStorage();
saveWorld(inventoryStorage,first,inventorySave);
const inventoryLoaded=loadWorld(inventoryStorage);
assert.deepEqual(inventoryLoaded?.inventory,inventorySave,"inventory is stored and restored with the world snapshot");
const invalidInventoryEnvelope=JSON.parse(inventoryStorage.getItem(WORLD_SAVE_KEY));
invalidInventoryEnvelope.inventory.slots[0].quantity=99;
inventoryStorage.values.set(WORLD_SAVE_KEY,JSON.stringify(invalidInventoryEnvelope));
assert.equal(loadWorld(inventoryStorage),null,"corrupt inventory invalidates the matching save candidate");
assert.throws(()=>saveWorld(inventoryStorage,first,{version:1,slots:[]}),/Invalid inventory/);


const migrated=migrateLegacyGroveSave({version:1,playerX:1,playerZ:2,wood:1,stone:2,collectedMask:7,puzzleStarted:true,puzzleStep:0,puzzleSolved:true,runestoneRestored:false});
assert.ok(migrated);
assert.equal(migrated.words.length,45);
assert.equal(migrated.words[1],0);
assert.equal(migrated.words[3],1);
assert.equal(migrated.words[7],7);
assert.equal(migrated.words[17],-8);
assert.equal(migrated.words[31],-9);
assert.equal(migrateLegacyGroveSave({version:1,playerX:1,playerZ:2,wood:0,stone:0,collectedMask:7,puzzleStarted:true,puzzleStep:0,puzzleSolved:true,runestoneRestored:true})?.words[16],1);
assert.equal(migrateLegacyGroveSave({version:1,playerX:1,playerZ:2,wood:0,stone:0,collectedMask:0,puzzleStarted:false,puzzleStep:1,puzzleSolved:false,runestoneRestored:false}),null);
assert.equal(migrateLegacyGroveSave({version:1,playerX:1,playerZ:2,wood:1,stone:0,collectedMask:0,puzzleStarted:false,puzzleStep:0,puzzleSolved:false,runestoneRestored:false}),null);
console.log("Legacy Grove save migration passed: valid progress maps to v2 while inconsistent legacy data is rejected without deleting the source.");
