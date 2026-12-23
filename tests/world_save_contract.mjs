import assert from "node:assert/strict";
import {loadWorld,saveWorld,WORLD_SAVE_KEY,WORLD_SAVE_BACKUP_KEY} from "../web/src/worldSave";
class MemoryStorage {
 values=new Map<string,string>();
 failNextPrimaryWrite=false;
 getItem(key:string){return this.values.get(key)??null;}
 setItem(key:string,value:string){if(key===WORLD_SAVE_KEY&&this.failNextPrimaryWrite){this.failNextPrimaryWrite=false;throw new Error("simulated quota/write failure");}this.values.set(key,value);}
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
const raw=storage.getItem(WORLD_SAVE_KEY)!;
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
console.log("World save storage passed: checksum validation, last-known-good backup, interrupted write and corruption fallback.");
