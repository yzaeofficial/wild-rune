import type { WorldSnapshot } from "./worldRuntime";

export const WORLD_SAVE_KEY = "wildrune.world.save.v2";
export const WORLD_SAVE_BACKUP_KEY = WORLD_SAVE_KEY + ".backup";
const SAVE_SCHEMA = 2;
const WORD_COUNT = 45;

interface SaveEnvelope {
  readonly schema: number;
  readonly words: number[];
  readonly checksum: string;
}
export interface SaveStorage {
  getItem(key:string):string|null;
  setItem(key:string,value:string):void;
}
export interface LoadedWorldSave {
  readonly snapshot:WorldSnapshot;
  readonly source:"primary"|"backup";
}

function checksum(words:readonly number[]):string {
  const input=JSON.stringify(words);
  let hash=0x811c9dc5;
  for(let i=0;i<input.length;i++){hash^=input.charCodeAt(i);hash=Math.imul(hash,0x01000193);}
  return (hash>>>0).toString(16).padStart(8,"0");
}
function parseEnvelope(raw:string|null):SaveEnvelope|null {
  if(!raw)return null;
  try{
    const value=JSON.parse(raw) as Partial<SaveEnvelope>;
    if(value.schema!==SAVE_SCHEMA||!Array.isArray(value.words)||value.words.length!==WORD_COUNT||
      !value.words.every(item=>typeof item==="number"&&Number.isFinite(item))||
      typeof value.checksum!=="string"||checksum(value.words)!==value.checksum)return null;
    return value as SaveEnvelope;
  }catch{return null;}
}
function encode(snapshot:WorldSnapshot):string {
  if(!(snapshot.words instanceof Float32Array)||snapshot.words.length!==WORD_COUNT||
    !Array.from(snapshot.words).every(Number.isFinite))throw new Error("Invalid WorldCore save snapshot.");
  const words=Array.from(snapshot.words);
  return JSON.stringify({schema:SAVE_SCHEMA,words,checksum:checksum(words)} satisfies SaveEnvelope);
}

/** Writes a verified last-known-good backup before atomically replacing the primary key. */
export function saveWorld(storage:SaveStorage,snapshot:WorldSnapshot):void {
  const next=encode(snapshot);
  const current=storage.getItem(WORLD_SAVE_KEY);
  if(parseEnvelope(current))storage.setItem(WORLD_SAVE_BACKUP_KEY,current!);
  storage.setItem(WORLD_SAVE_KEY,next);
}

/** Loads primary first, then the last-known-good backup if primary is malformed or corrupt. */
export function loadWorld(storage:Pick<SaveStorage,"getItem">):LoadedWorldSave|null {
  const primary=parseEnvelope(storage.getItem(WORLD_SAVE_KEY));
  if(primary)return{snapshot:{words:Float32Array.from(primary.words)},source:"primary"};
  const backup=parseEnvelope(storage.getItem(WORLD_SAVE_BACKUP_KEY));
  if(backup)return{snapshot:{words:Float32Array.from(backup.words)},source:"backup"};
  return null;
}
