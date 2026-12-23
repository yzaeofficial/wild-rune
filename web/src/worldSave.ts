import type { WorldSnapshot } from "./worldRuntime";
import { Inventory, type InventorySaveData } from "./inventory";

export const WORLD_SAVE_KEY = "wildrune.world.save.v2";
export const WORLD_SAVE_BACKUP_KEY = WORLD_SAVE_KEY + ".backup";
const SAVE_SCHEMA = 2;
const WORD_COUNT = 45;

interface SaveEnvelope {
  readonly schema: number;
  readonly words: number[];
  readonly checksum: string;
  readonly inventory?: InventorySaveData;
  readonly inventoryChecksum?: string;
}
export interface SaveStorage {
  getItem(key:string):string|null;
  setItem(key:string,value:string):void;
}
export interface LoadedWorldSave {
  readonly snapshot:WorldSnapshot;
  readonly inventory:InventorySaveData|null;
  readonly source:"primary"|"backup";
}

function checksumText(input:string):string {
  let hash=0x811c9dc5;
  for(let i=0;i<input.length;i++){hash^=input.charCodeAt(i);hash=Math.imul(hash,0x01000193);}
  return (hash>>>0).toString(16).padStart(8,"0");
}
function checksum(words:readonly number[]):string{return checksumText(JSON.stringify(words));}
function inventoryChecksum(inventory:InventorySaveData):string{return checksumText(JSON.stringify(inventory));}
function isFutureEnvelope(raw:string|null):boolean {
  if(!raw)return false;
  try {
    const value=JSON.parse(raw) as {schema?:unknown};
    return Number.isInteger(value.schema) && (value.schema as number)>SAVE_SCHEMA;
  } catch { return false; }
}
function parseEnvelope(raw:string|null):SaveEnvelope|null {
  if(!raw)return null;
  try{
    const value=JSON.parse(raw) as Partial<SaveEnvelope>;
    if(value.schema!==SAVE_SCHEMA||!Array.isArray(value.words)||value.words.length!==WORD_COUNT||
      !value.words.every(item=>typeof item==="number"&&Number.isFinite(item))||
      typeof value.checksum!=="string"||checksum(value.words)!==value.checksum)return null;
    if(value.inventory!==undefined){
      if(typeof value.inventoryChecksum!=="string"||inventoryChecksum(value.inventory as InventorySaveData)!==value.inventoryChecksum||
        !Inventory.fromJSON(value.inventory))return null;
    }else if(value.inventoryChecksum!==undefined)return null;
    return value as SaveEnvelope;
  }catch{return null;}
}
function encode(snapshot:WorldSnapshot,inventory?:InventorySaveData):string {
  if(!(snapshot.words instanceof Float32Array)||snapshot.words.length!==WORD_COUNT||
    !Array.from(snapshot.words).every(Number.isFinite))throw new Error("Invalid WorldCore save snapshot.");
  const words=Array.from(snapshot.words);
  const envelope:SaveEnvelope={schema:SAVE_SCHEMA,words,checksum:checksum(words)};
  if(inventory!==undefined){
    const validated=Inventory.fromJSON(inventory);
    if(!validated)throw new Error("Invalid inventory save data.");
    const normalized=validated.toJSON();
    return JSON.stringify({...envelope,inventory:normalized,inventoryChecksum:inventoryChecksum(normalized)} satisfies SaveEnvelope);
  }
  return JSON.stringify(envelope);
}

/** Writes a verified last-known-good backup before atomically replacing the primary key. */
export function saveWorld(storage:SaveStorage,snapshot:WorldSnapshot,inventory?:InventorySaveData):void {
  const next=encode(snapshot,inventory);
  const current=storage.getItem(WORLD_SAVE_KEY);
  const backup=storage.getItem(WORLD_SAVE_BACKUP_KEY);
  // A newer application may have written either slot. Never downgrade or erase it.
  if(isFutureEnvelope(current)||isFutureEnvelope(backup)) {
    throw new Error("A newer WILDRUNE save schema exists; refusing to overwrite it.");
  }
  if(parseEnvelope(current))storage.setItem(WORLD_SAVE_BACKUP_KEY,current!);
  storage.setItem(WORLD_SAVE_KEY,next);
  const verified=parseEnvelope(storage.getItem(WORLD_SAVE_KEY));
  if(!verified||verified.words.some((word,index)=>word!==JSON.parse(next).words[index])||
    (inventory!==undefined&&JSON.stringify(verified.inventory)!==JSON.stringify(Inventory.fromJSON(inventory)?.toJSON()))) {
    throw new Error("WILDRUNE save verification failed; the previous backup was preserved.");
  }
}

/** Loads primary first, then the last-known-good backup if primary is malformed or corrupt. */
export function loadWorld(storage:Pick<SaveStorage,"getItem">):LoadedWorldSave|null {
  const primary=parseEnvelope(storage.getItem(WORLD_SAVE_KEY));
  if(primary)return{snapshot:{words:Float32Array.from(primary.words)},inventory:primary.inventory??null,source:"primary"};
  const backup=parseEnvelope(storage.getItem(WORLD_SAVE_BACKUP_KEY));
  if(backup)return{snapshot:{words:Float32Array.from(backup.words)},inventory:backup.inventory??null,source:"backup"};
  return null;
}

export interface LegacyGroveSave {
  readonly version:1;
  readonly playerX:number;
  readonly playerZ:number;
  readonly wood:number;
  readonly stone:number;
  readonly collectedMask:number;
  readonly puzzleStarted:boolean;
  readonly puzzleStep:number;
  readonly puzzleSolved:boolean;
  readonly runestoneRestored:boolean;
}

/** Converts the old Grove-only v1 record into a WorldCore v2 snapshot without deleting the source record. */
export function migrateLegacyGroveSave(value:unknown):WorldSnapshot|null {
  if(!value||typeof value!=="object")return null;
  const data=value as Partial<LegacyGroveSave>;
  const numbers=[data.playerX,data.playerZ,data.wood,data.stone,data.collectedMask,data.puzzleStep];
  if(data.version!==1||!numbers.every(item=>typeof item==="number"&&Number.isFinite(item))||
    (data.playerX as number)<-10||(data.playerX as number)>10||
    (data.playerZ as number)<-10||(data.playerZ as number)>10||
    !Number.isInteger(data.wood)||(data.wood as number)<0||(data.wood as number)>1||
    !Number.isInteger(data.stone)||(data.stone as number)<0||(data.stone as number)>2||
    !Number.isInteger(data.collectedMask)||(data.collectedMask as number)<0||(data.collectedMask as number)>7||
    !Number.isInteger(data.puzzleStep)||(data.puzzleStep as number)<0||(data.puzzleStep as number)>2||
    typeof data.puzzleStarted!=="boolean"||typeof data.puzzleSolved!=="boolean"||
    typeof data.runestoneRestored!=="boolean")return null;

  const mask=data.collectedMask as number;
  const expectedWood=(mask&1)?1:0;
  const expectedStone=((mask>>1)&1)+((mask>>2)&1);
  if(data.puzzleSolved&&(!data.puzzleStarted||data.puzzleStep!==0))return null;
  if(!data.puzzleStarted&&data.puzzleStep!==0)return null;
  if(data.runestoneRestored&&(!data.puzzleSolved||mask!==7||data.wood!==0||data.stone!==0))return null;
  if(!data.runestoneRestored&&(data.wood!==expectedWood||data.stone!==expectedStone))return null;

  const words=new Float32Array(WORD_COUNT);
  words.set([1,0,0]);
  words.set([
    data.playerX as number,data.playerZ as number,data.wood as number,data.stone as number,mask,
    data.puzzleStarted?1:0,data.puzzleSolved?1:0,data.puzzleStep as number,0,-1,-1,-1,0,
    data.runestoneRestored?1:0,
    -8,8,0,0,0,0,0,0,0,-1,-1,-1,0,0,
    -9,9,0,0,0,0,0,0,0,-1,-1,-1,0,0
  ],3);
  return {words};
}
