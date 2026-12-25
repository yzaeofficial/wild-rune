export type CosmeticSlot="top"|"pants"|"shoes";
export const COSMETIC_ITEMS=[
  {id:"forest-mantle",name:"Forest Mantle",slot:"top",cost:15,color:"#52745a"},
  {id:"trail-trousers",name:"Trail Trousers",slot:"pants",cost:20,color:"#765b45"},
  {id:"stonepath-boots",name:"Stonepath Boots",slot:"shoes",cost:25,color:"#4c535a"}
] as const;
export type CosmeticId=typeof COSMETIC_ITEMS[number]["id"];
export interface CosmeticSaveData {
  readonly unlockedIds:readonly CosmeticId[];
  readonly equippedIds:Readonly<{
    top:"starter-top"|"forest-mantle";
    pants:"starter-pants"|"trail-trousers";
    shoes:"starter-shoes"|"stonepath-boots";
  }>;
}
export const DEFAULT_COSMETIC_SAVE:CosmeticSaveData={
  unlockedIds:[],
  equippedIds:{top:"starter-top",pants:"starter-pants",shoes:"starter-shoes"}
};
export type CosmeticPurchaseResult=
  | {readonly ok:true;readonly state:CosmeticSaveData;readonly currency:number;readonly item:typeof COSMETIC_ITEMS[number]}
  | {readonly ok:false;readonly reason:"unknown"|"already-unlocked"|"insufficient-funds";readonly state:CosmeticSaveData;readonly currency:number};
export function createDefaultCosmeticSave():CosmeticSaveData {
  return{unlockedIds:[],equippedIds:{top:"starter-top",pants:"starter-pants",shoes:"starter-shoes"}};
}
export function isValidCosmeticSaveData(value:unknown):value is CosmeticSaveData {
  if(value===null||typeof value!=="object"||Array.isArray(value))return false;
  const record=value as Record<string,unknown>;
  if(!Array.isArray(record.unlockedIds)||record.unlockedIds.some(id=>!COSMETIC_ITEMS.some(item=>item.id===id))||
    new Set(record.unlockedIds).size!==record.unlockedIds.length)return false;
  const equipped=record.equippedIds;
  if(equipped===null||typeof equipped!=="object"||Array.isArray(equipped))return false;
  const ids=equipped as Record<string,unknown>;
  const unlocked=new Set(record.unlockedIds as string[]);
  const valid=(slot:CosmeticSlot,id:unknown):boolean=>{
    if(slot==="top"&&id==="starter-top")return true;
    if(slot==="pants"&&id==="starter-pants")return true;
    if(slot==="shoes"&&id==="starter-shoes")return true;
    const item=COSMETIC_ITEMS.find(candidate=>candidate.id===id);
    return !!item&&item.slot===slot&&unlocked.has(item.id);
  };
  return valid("top",ids.top)&&valid("pants",ids.pants)&&valid("shoes",ids.shoes);
}
export function purchaseCosmetic(current:CosmeticSaveData,id:string,currency:number):CosmeticPurchaseResult {
  const item=COSMETIC_ITEMS.find(candidate=>candidate.id===id);
  if(!item)return{ok:false,reason:"unknown",state:current,currency};
  if(current.unlockedIds.includes(item.id))return{ok:false,reason:"already-unlocked",state:current,currency};
  if(!Number.isSafeInteger(currency)||currency<item.cost)
    return{ok:false,reason:"insufficient-funds",state:current,currency};
  const state:CosmeticSaveData={
    unlockedIds:[...current.unlockedIds,item.id],
    equippedIds:{...current.equippedIds,[item.slot]:item.id}
  };
  return{ok:true,state,currency:currency-item.cost,item};
}
export function equipCosmetic(current:CosmeticSaveData,id:string):CosmeticSaveData|null {
  const item=COSMETIC_ITEMS.find(candidate=>candidate.id===id);
  if(!item||!current.unlockedIds.includes(item.id))return null;
  return{...current,equippedIds:{...current.equippedIds,[item.slot]:item.id}};
}
