import { Inventory, type InventorySaveData } from "./inventory";
import { isValidCosmeticSaveData, type CosmeticSaveData } from "./cosmetics";
import { REGION_BY_ID, REGION_ORDER, type RegionId } from "./regions";
import type { WorldSnapshot } from "./worldRuntime";

export const APPLICATION_SAVE_KEY="wildrune.save.v1";
export const APPLICATION_SAVE_BACKUP_KEY=APPLICATION_SAVE_KEY+".backup";
const APPLICATION_SCHEMA=1;
const WORLD_ABI=2;
const WORLD_WORDS=45;

export interface ApplicationSaveStorage {
  getItem(key:string):string|null;
  setItem(key:string,value:string):void;
}
export interface CharacterAppearanceSave {
  readonly skinToneId:"skin-light"|"skin-natural"|"skin-warm"|"skin-deep";
  readonly hairStyleId:"hair-style-1"|"hair-style-2"|"hair-style-3"|"hair-style-4";
  readonly hairColorId:"hair-dark"|"hair-chestnut"|"hair-ash"|"hair-blonde";
  readonly topId:"starter-top";
  readonly pantsId:"starter-pants";
  readonly shoesId:"starter-shoes";
}
export interface ApplicationSavePayload {
  readonly worldCore:{readonly abiVersion:2;readonly stateWords:readonly number[]};
  readonly player:{readonly regionId:RegionId;readonly position:{readonly x:number;readonly z:number}};
  readonly character:{readonly archetype:"male"|"female";readonly appearance:CharacterAppearanceSave};
  readonly inventory:InventorySaveData;
  readonly quests:{
    readonly activeQuestIds:readonly RegionId[];
    readonly completedQuestIds:readonly RegionId[];
    readonly objectiveProgress:Readonly<Record<string,number>>;
  };
  readonly runestones:{readonly restoredRegionIds:readonly RegionId[]};
  readonly zones:{readonly unlockedRegionIds:readonly RegionId[]};
  readonly progression:{readonly experience:number;readonly level:number;readonly currency:number};
  /** Optional additive field: old schema-v1 saves without cosmetics load with starter clothing. */
  readonly cosmetics?:CosmeticSaveData;
  readonly gathering:{readonly herbRespawnAt:readonly (readonly [number,number])[]};
}
export interface ApplicationSaveEnvelope {
  readonly format:"wildrune-save";
  readonly schemaVersion:1;
  readonly revision:number;
  readonly savedAt:string;
  readonly checksum:string;
  readonly payload:ApplicationSavePayload;
}
export type ApplicationLoadResult =
  | {readonly kind:"loaded";readonly envelope:ApplicationSaveEnvelope;readonly source:"primary"|"backup"}
  | {readonly kind:"empty"}
  | {readonly kind:"corrupt"}
  | {readonly kind:"future"};

const REGION_IDS=new Set<RegionId>(REGION_ORDER);
const SKIN_IDS=new Set(["skin-light","skin-natural","skin-warm","skin-deep"]);
const HAIR_STYLE_IDS=new Set(["hair-style-1","hair-style-2","hair-style-3","hair-style-4"]);
const HAIR_COLOR_IDS=new Set(["hair-dark","hair-chestnut","hair-ash","hair-blonde"]);
const HERB_TARGETS=new Map<number,number>(Object.values(REGION_BY_ID).flatMap(region=>region.herbNodes.map(node=>[node.targetId,node.respawnSeconds] as const)));
const OBJECTIVE_IDS=new Set(Object.values(REGION_BY_ID).flatMap(region=>region.objectives.map(objective=>objective.id)));

function isRecord(value:unknown):value is Record<string,unknown>{
  return value!==null&&typeof value==="object"&&!Array.isArray(value);
}
function isRegionId(value:unknown):value is RegionId{
  return typeof value==="string"&&REGION_IDS.has(value as RegionId);
}
function uniqueRegionIds(value:unknown):value is RegionId[]{
  return Array.isArray(value)&&value.every(isRegionId)&&new Set(value).size===value.length;
}
function isInteger(value:unknown,min:number,max:number):value is number{
  return typeof value==="number"&&Number.isSafeInteger(value)&&value>=min&&value<=max;
}
function isFiniteNumber(value:unknown):value is number{
  return typeof value==="number"&&Number.isFinite(value);
}
function canonicalize(value:unknown):unknown{
  if(Array.isArray(value))return value.map(canonicalize);
  if(isRecord(value)){
    const result:Record<string,unknown>={};
    for(const key of Object.keys(value).sort())result[key]=canonicalize(value[key]);
    return result;
  }
  return value;
}
export function canonicalApplicationPayload(payload:ApplicationSavePayload):string{
  return JSON.stringify(canonicalize(payload));
}

const SHA256_K=new Uint32Array([
  0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
  0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
  0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
  0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
  0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
  0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
  0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
  0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
]);
const rotateRight=(value:number,bits:number)=>(value>>>bits)|(value<<(32-bits));

/** Synchronous SHA-256 keeps the browser's existing save API synchronous. */
export function sha256Hex(input:string):string{
  const bytes=new TextEncoder().encode(input);
  const bitLength=bytes.length*8;
  const paddedLength=Math.ceil((bytes.length+9)/64)*64;
  const padded=new Uint8Array(paddedLength);
  padded.set(bytes);
  padded[bytes.length]=0x80;
  const view=new DataView(padded.buffer);
  view.setUint32(paddedLength-8,Math.floor(bitLength/0x100000000),false);
  view.setUint32(paddedLength-4,bitLength>>>0,false);
  const hash=new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
  const words=new Uint32Array(64);
  for(let offset=0;offset<paddedLength;offset+=64){
    for(let index=0;index<16;index++)words[index]=view.getUint32(offset+index*4,false);
    for(let index=16;index<64;index++){
      const x=words[index-15],y=words[index-2];
      const s0=rotateRight(x,7)^rotateRight(x,18)^(x>>>3);
      const s1=rotateRight(y,17)^rotateRight(y,19)^(y>>>10);
      words[index]=(words[index-16]+s0+words[index-7]+s1)>>>0;
    }
    let a=hash[0],b=hash[1],c=hash[2],d=hash[3],e=hash[4],f=hash[5],g=hash[6],h=hash[7];
    for(let index=0;index<64;index++){
      const sum1=rotateRight(e,6)^rotateRight(e,11)^rotateRight(e,25);
      const choose=(e&f)^(~e&g);
      const temp1=(h+sum1+choose+SHA256_K[index]+words[index])>>>0;
      const sum0=rotateRight(a,2)^rotateRight(a,13)^rotateRight(a,22);
      const majority=(a&b)^(a&c)^(b&c);
      const temp2=(sum0+majority)>>>0;
      h=g;g=f;f=e;e=(d+temp1)>>>0;d=c;c=b;b=a;a=(temp1+temp2)>>>0;
    }
    hash[0]=(hash[0]+a)>>>0;hash[1]=(hash[1]+b)>>>0;
    hash[2]=(hash[2]+c)>>>0;hash[3]=(hash[3]+d)>>>0;
    hash[4]=(hash[4]+e)>>>0;hash[5]=(hash[5]+f)>>>0;
    hash[6]=(hash[6]+g)>>>0;hash[7]=(hash[7]+h)>>>0;
  }
  return Array.from(hash,value=>value.toString(16).padStart(8,"0")).join("");
}

function validatePayload(value:unknown):value is ApplicationSavePayload{
  if(!isRecord(value))return false;
  const worldCore=value.worldCore,player=value.player,character=value.character,inventory=value.inventory;
  const quests=value.quests,runestones=value.runestones,zones=value.zones,progression=value.progression,gathering=value.gathering;
  if(!isRecord(worldCore)||worldCore.abiVersion!==WORLD_ABI||!Array.isArray(worldCore.stateWords)||
    worldCore.stateWords.length!==WORLD_WORDS||!worldCore.stateWords.every(isFiniteNumber))return false;
  if(!isRecord(player)||!isRegionId(player.regionId)||!isRecord(player.position)||
    !isFiniteNumber(player.position.x)||!isFiniteNumber(player.position.z))return false;
  const bounds=REGION_BY_ID[player.regionId].terrain;
  if(Math.abs(player.position.x)>bounds.width/2||Math.abs(player.position.z)>bounds.depth/2)return false;
  if(!isRecord(character)||(character.archetype!=="male"&&character.archetype!=="female")||!isRecord(character.appearance))return false;
  const appearance=character.appearance;
  if(typeof appearance.skinToneId!=="string"||!SKIN_IDS.has(appearance.skinToneId)||
    typeof appearance.hairStyleId!=="string"||!HAIR_STYLE_IDS.has(appearance.hairStyleId)||
    typeof appearance.hairColorId!=="string"||!HAIR_COLOR_IDS.has(appearance.hairColorId)||
    appearance.topId!=="starter-top"||appearance.pantsId!=="starter-pants"||appearance.shoesId!=="starter-shoes")return false;
  if(!Inventory.fromJSON(inventory))return false;
  if(!isRecord(quests)||!uniqueRegionIds(quests.activeQuestIds)||!uniqueRegionIds(quests.completedQuestIds)||!isRecord(quests.objectiveProgress))return false;
  const activeQuestIds=quests.activeQuestIds as RegionId[];
  const completedQuestIds=quests.completedQuestIds as RegionId[];
  if(activeQuestIds.some(id=>completedQuestIds.includes(id)))return false;
  for(const [id,progress] of Object.entries(quests.objectiveProgress)){
    if(!OBJECTIVE_IDS.has(id)||!isFiniteNumber(progress)||progress<0)return false;
  }
  if(!isRecord(runestones)||!uniqueRegionIds(runestones.restoredRegionIds))return false;
  const restoredRegionIds=runestones.restoredRegionIds as RegionId[];
  if(!isRecord(zones)||!uniqueRegionIds(zones.unlockedRegionIds))return false;
  const unlockedRegionIds=zones.unlockedRegionIds as RegionId[];
  if(!unlockedRegionIds.includes("veiled-grove")||!unlockedRegionIds.includes(player.regionId)||
    restoredRegionIds.some(id=>!unlockedRegionIds.includes(id)))return false;
  if(!isRecord(progression)||!isInteger(progression.experience,0,Number.MAX_SAFE_INTEGER)||
    !isInteger(progression.level,1,10)||!isInteger(progression.currency,0,Number.MAX_SAFE_INTEGER))return false;
  if(value.cosmetics!==undefined&&!isValidCosmeticSaveData(value.cosmetics))return false;
  if(!isRecord(gathering)||!Array.isArray(gathering.herbRespawnAt))return false;
  const usedTargets=new Set<number>();
  for(const entry of gathering.herbRespawnAt){
    if(!Array.isArray(entry)||entry.length!==2)return false;
    const [targetId,deadline]=entry;
    if(!isInteger(targetId,1,100000)||!HERB_TARGETS.has(targetId)||usedTargets.has(targetId)||
      !isFiniteNumber(deadline)||deadline<0||deadline>8.64e15)return false;
    usedTargets.add(targetId);
  }
  return true;
}

type ParsedEnvelope=
  | {readonly kind:"valid";readonly envelope:ApplicationSaveEnvelope}
  | {readonly kind:"future"}
  | {readonly kind:"invalid"};

function parseEnvelope(raw:string|null):ParsedEnvelope{
  if(raw===null)return{kind:"invalid"};
  try{
    const value:unknown=JSON.parse(raw);
    if(!isRecord(value))return{kind:"invalid"};
    if(isInteger(value.schemaVersion,APPLICATION_SCHEMA+1,Number.MAX_SAFE_INTEGER))return{kind:"future"};
    if(value.format!=="wildrune-save"||value.schemaVersion!==APPLICATION_SCHEMA||
      !isInteger(value.revision,0,Number.MAX_SAFE_INTEGER)||typeof value.savedAt!=="string"||
      !Number.isFinite(Date.parse(value.savedAt))||!/^sha256:[a-f0-9]{64}$/.test(String(value.checksum))||
      !validatePayload(value.payload))return{kind:"invalid"};
    const checksum="sha256:"+sha256Hex(canonicalApplicationPayload(value.payload));
    if(value.checksum!==checksum)return{kind:"invalid"};
    return{kind:"valid",envelope:value as unknown as ApplicationSaveEnvelope};
  }catch{return{kind:"invalid"};}
}

export function loadApplicationSave(storage:Pick<ApplicationSaveStorage,"getItem">):ApplicationLoadResult{
  const primaryRaw=storage.getItem(APPLICATION_SAVE_KEY);
  const backupRaw=storage.getItem(APPLICATION_SAVE_BACKUP_KEY);
  const primary=parseEnvelope(primaryRaw),backup=parseEnvelope(backupRaw);
  if(primary.kind==="future"||backup.kind==="future")return{kind:"future"};
  if(primary.kind==="valid")return{kind:"loaded",envelope:primary.envelope,source:"primary"};
  if(backup.kind==="valid")return{kind:"loaded",envelope:backup.envelope,source:"backup"};
  return primaryRaw!==null||backupRaw!==null?{kind:"corrupt"}:{kind:"empty"};
}

/** Validates the complete payload before storage, preserves the last verified backup, then reads back the new primary. */
export function saveApplicationSave(storage:ApplicationSaveStorage,payload:ApplicationSavePayload,savedAt=new Date().toISOString()):ApplicationSaveEnvelope{
  if(!validatePayload(payload))throw new Error("Invalid WILDRUNE application save payload.");
  const primaryRaw=storage.getItem(APPLICATION_SAVE_KEY);
  const backupRaw=storage.getItem(APPLICATION_SAVE_BACKUP_KEY);
  const primary=parseEnvelope(primaryRaw),backup=parseEnvelope(backupRaw);
  if(primary.kind==="future"||backup.kind==="future")throw new Error("A newer WILDRUNE save schema exists; refusing to overwrite it.");
  const current=primary.kind==="valid"?primary.envelope:backup.kind==="valid"?backup.envelope:null;
  const revision=(current?.revision??0)+1;
  const canonicalPayload=canonicalApplicationPayload(payload);
  const envelope:ApplicationSaveEnvelope={
    format:"wildrune-save",schemaVersion:APPLICATION_SCHEMA,revision,savedAt,
    checksum:"sha256:"+sha256Hex(canonicalPayload),payload
  };
  const serialized=JSON.stringify(envelope);
  if(primary.kind==="valid"&&primaryRaw!==null)storage.setItem(APPLICATION_SAVE_BACKUP_KEY,primaryRaw);
  storage.setItem(APPLICATION_SAVE_KEY,serialized);
  const verified=parseEnvelope(storage.getItem(APPLICATION_SAVE_KEY));
  if(verified.kind!=="valid"||verified.envelope.revision!==revision||verified.envelope.checksum!==envelope.checksum){
    throw new Error("WILDRUNE application save verification failed; the previous backup was preserved.");
  }
  return envelope;
}

export function toWorldSnapshot(envelope:ApplicationSaveEnvelope):WorldSnapshot{
  return{words:Float32Array.from(envelope.payload.worldCore.stateWords)};
}
