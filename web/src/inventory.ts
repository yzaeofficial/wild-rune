export const INVENTORY_CAPACITY=24;
export const ITEM_STACK_LIMIT=20;

export type ItemId=
  |"wood"|"stone"|"herb"
  |"herbal-salve"|"rune-charm"|"carved-totem"
  |"stone-lantern"|"wild-dye"|"traveler-kit";
export type MaterialItemId="wood"|"stone"|"herb";
export interface ItemDefinition {
  readonly id:ItemId;
  readonly name:string;
  readonly kind:"material"|"crafted";
  readonly description:string;
}
export interface InventorySlot {
  readonly itemId:ItemId;
  readonly quantity:number;
}
export interface InventorySaveData {
  readonly version:1;
  readonly slots:readonly (InventorySlot|null)[];
}
export interface CraftingRecipe {
  readonly id:string;
  readonly name:string;
  readonly description:string;
  readonly ingredients:Readonly<Partial<Record<MaterialItemId,number>>>;
  readonly result:ItemId;
  readonly quantity:number;
}
export const ITEMS:Readonly<Record<ItemId,ItemDefinition>>={
  wood:{id:"wood",name:"Wood",kind:"material",description:"A sturdy natural building material."},
  stone:{id:"stone",name:"Stone",kind:"material",description:"Weathered stone gathered from the regions."},
  herb:{id:"herb",name:"Herb",kind:"material",description:"A useful plant gathered along quiet paths."},
  "herbal-salve":{id:"herbal-salve",name:"Herbal Salve",kind:"crafted",description:"A fragrant blend prepared from gathered herbs."},
  "rune-charm":{id:"rune-charm",name:"Rune Charm",kind:"crafted",description:"A small charm shaped from stone and herbs."},
  "carved-totem":{id:"carved-totem",name:"Carved Totem",kind:"crafted",description:"A wooden marker with a stone base."},
  "stone-lantern":{id:"stone-lantern",name:"Stone Lantern",kind:"crafted",description:"A carefully fitted stone lantern."},
  "wild-dye":{id:"wild-dye",name:"Wild Dye",kind:"crafted",description:"A natural pigment made from herbs and mineral dust."},
  "traveler-kit":{id:"traveler-kit",name:"Traveler Kit",kind:"crafted",description:"A compact kit assembled from gathered materials."}
};
export const RECIPES:readonly CraftingRecipe[]=[
  {id:"herbal-salve",name:"Herbal Salve",description:"Prepare a simple herbal blend.",ingredients:{herb:2,wood:1},result:"herbal-salve",quantity:1},
  {id:"rune-charm",name:"Rune Charm",description:"Shape a charm from stone and herbs.",ingredients:{stone:2,herb:1},result:"rune-charm",quantity:1},
  {id:"carved-totem",name:"Carved Totem",description:"Carve a wooden marker with a stone base.",ingredients:{wood:3,stone:1},result:"carved-totem",quantity:1},
  {id:"stone-lantern",name:"Stone Lantern",description:"Fit stone pieces into a small lantern.",ingredients:{stone:3,wood:2},result:"stone-lantern",quantity:1},
  {id:"wild-dye",name:"Wild Dye",description:"Mix herbs with mineral dust to make pigment.",ingredients:{herb:3,stone:1},result:"wild-dye",quantity:1},
  {id:"traveler-kit",name:"Traveler Kit",description:"Assemble a useful kit for long journeys.",ingredients:{wood:2,stone:2,herb:2},result:"traveler-kit",quantity:1}
];
const ITEM_IDS=new Set<ItemId>(Object.keys(ITEMS) as ItemId[]);
function validQuantity(value:number):boolean{return Number.isSafeInteger(value)&&value>0;}
function isItemId(value:unknown):value is ItemId{return typeof value==="string"&&ITEM_IDS.has(value as ItemId);}

export class Inventory {
  private items:(InventorySlot|null)[];
  constructor(slots?:readonly (InventorySlot|null)[]){
    this.items=Array.from({length:INVENTORY_CAPACITY},(_,index)=>{
      const slot=slots?.[index]??null;
      if(slot===null)return null;
      if(!isItemId(slot.itemId)||!validQuantity(slot.quantity)||slot.quantity>ITEM_STACK_LIMIT)
        throw new Error("Invalid inventory slot at index "+index+".");
      return {itemId:slot.itemId,quantity:slot.quantity};
    });
    if(slots&&slots.length>INVENTORY_CAPACITY)throw new Error("Inventory exceeds its slot capacity.");
  }
  get slots():readonly (InventorySlot|null)[]{return this.items.map(slot=>slot?{...slot}:null);}
  count(itemId:ItemId):number{return this.items.reduce((total,slot)=>total+(slot?.itemId===itemId?slot.quantity:0),0);}
  add(itemId:ItemId,quantity:number):number{
    if(!Number.isSafeInteger(quantity)||quantity<0)throw new Error("Item quantity must be a non-negative integer.");
    let remaining=quantity;
    for(const slot of this.items){
      if(slot?.itemId===itemId&&slot.quantity<ITEM_STACK_LIMIT){
        const added=Math.min(ITEM_STACK_LIMIT-slot.quantity,remaining);
        (slot as {itemId:ItemId;quantity:number}).quantity+=added;
        remaining-=added;
        if(remaining===0)return 0;
      }
    }
    for(let index=0;index<this.items.length&&remaining>0;index++){
      if(this.items[index]===null){
        const added=Math.min(ITEM_STACK_LIMIT,remaining);
        this.items[index]={itemId,quantity:added};
        remaining-=added;
      }
    }
    return remaining;
  }
  remove(itemId:ItemId,quantity:number):boolean{
    if(!validQuantity(quantity)||this.count(itemId)<quantity)return false;
    let remaining=quantity;
    for(let index=0;index<this.items.length&&remaining>0;index++){
      const slot=this.items[index];
      if(slot?.itemId!==itemId)continue;
      const removed=Math.min(slot.quantity,remaining);
      remaining-=removed;
      this.items[index]=slot.quantity===removed?null:{itemId,quantity:slot.quantity-removed};
    }
    return remaining===0;
  }
  removeSlot(index:number,quantity:number):boolean{
    if(!Number.isInteger(index)||index<0||index>=INVENTORY_CAPACITY||!validQuantity(quantity))return false;
    const slot=this.items[index];
    if(!slot||slot.quantity<quantity)return false;
    this.items[index]=slot.quantity===quantity?null:{itemId:slot.itemId,quantity:slot.quantity-quantity};
    return true;
  }
  transfer(sourceIndex:number,targetIndex:number,quantity:number):boolean{
    if(!Number.isInteger(sourceIndex)||!Number.isInteger(targetIndex)||sourceIndex<0||targetIndex<0||
      sourceIndex>=INVENTORY_CAPACITY||targetIndex>=INVENTORY_CAPACITY||sourceIndex===targetIndex||!validQuantity(quantity))return false;
    const source=this.items[sourceIndex],target=this.items[targetIndex];
    if(!source||source.quantity<quantity)return false;
    if(target&&(target.itemId!==source.itemId||target.quantity+quantity>ITEM_STACK_LIMIT))return false;
    this.items[targetIndex]=target
      ?{itemId:target.itemId,quantity:target.quantity+quantity}
      :{itemId:source.itemId,quantity};
    this.items[sourceIndex]=source.quantity===quantity?null:{itemId:source.itemId,quantity:source.quantity-quantity};
    return true;
  }
  craft(recipeId:string,atCraftingStation:boolean,reservedMaterials:Readonly<Partial<Record<MaterialItemId,number>>>={}):boolean{
    if(!atCraftingStation)return false;
    const recipe=RECIPES.find(entry=>entry.id===recipeId);
    if(!recipe)return false;
    const trial=new Inventory(this.items);
    for(const [itemId,quantity] of Object.entries(recipe.ingredients) as [MaterialItemId,number][]){
      const reserved=reservedMaterials[itemId]??0;
      if(trial.count(itemId)-reserved<quantity||!trial.remove(itemId,quantity))return false;
    }
    if(trial.add(recipe.result,recipe.quantity)>0)return false;
    this.items=trial.items;
    return true;
  }
  toJSON():InventorySaveData{return{version:1,slots:this.slots};}
  static fromJSON(value:unknown):Inventory|null{
    if(!value||typeof value!=="object")return null;
    const data=value as {version?:unknown;slots?:unknown};
    if(data.version!==1||!Array.isArray(data.slots)||data.slots.length!==INVENTORY_CAPACITY)return null;
    try{
      const slots=data.slots.map((slot:unknown)=>{
        if(slot===null)return null;
        if(!slot||typeof slot!=="object")throw new Error("Invalid slot.");
        const entry=slot as {itemId?:unknown;quantity?:unknown};
        if(!isItemId(entry.itemId)||typeof entry.quantity!=="number")throw new Error("Invalid slot.");
        return{itemId:entry.itemId,quantity:entry.quantity};
      });
      return new Inventory(slots);
    }catch{return null;}
  }
}
