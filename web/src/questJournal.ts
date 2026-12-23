import type { RegionDefinition, RegionId } from "./regions";
import type { Inventory } from "./inventory";
import type { WorldStatus } from "./worldRuntime";

export const QUEST_STORAGE_KEY="wildrune.quests.v1";
const REGION_IDS:readonly RegionId[]=["veiled-grove","forgotten-hollow","ancient-reach"];

export interface QuestObjectiveProgress {
  readonly id:string;
  readonly title:string;
  readonly description:string;
  readonly complete:boolean;
}
export interface QuestProgress {
  readonly title:string;
  readonly completed:number;
  readonly total:number;
  readonly isComplete:boolean;
  readonly objectives:readonly QuestObjectiveProgress[];
}
export interface GuideChoice {
  readonly label:string;
  readonly action:"next"|"accept"|"journal"|"close";
}
export interface GuideDialogueLine {
  readonly text:string;
  readonly choices:readonly [GuideChoice,GuideChoice];
}
export type QuestStorage=Pick<Storage,"getItem"|"setItem">;

export const GUIDE_DIALOGUE:Readonly<Record<RegionId,readonly GuideDialogueLine[]>>={
  "veiled-grove":[
    {text:"A quiet light sleeps beneath these roots. I remember the path, but the runestone must be restored.",choices:[{label:"What happened here?",action:"next"},{label:"I will help restore it.",action:"accept"}]},
    {text:"Gather the wood and stone left along the path. The old glyphs reveal the order needed to wake the stone.",choices:[{label:"Tell me about the glyphs.",action:"next"},{label:"I accept the task.",action:"accept"}]},
    {text:"Look for the sun, the wave, and the stone. Find the old traces, solve the console, then restore the runestone.",choices:[{label:"Open my journal",action:"journal"},{label:"I will begin.",action:"accept"}]}
  ],
  "forgotten-hollow":[
    {text:"The Hollow has forgotten the sound of flowing water. I can guide you through its quiet passages.",choices:[{label:"What should I look for?",action:"next"},{label:"I will help the Hollow.",action:"accept"}]},
    {text:"Gather the materials and follow the water marks. Three gates must be aligned before the basin can flow again.",choices:[{label:"Explain the gate puzzle.",action:"next"},{label:"I accept the task.",action:"accept"}]},
    {text:"Search for the remaining traces, guide the water through the gates, and restore the Hollow's runestone.",choices:[{label:"Open my journal",action:"journal"},{label:"I will begin.",action:"accept"}]}
  ],
  "ancient-reach":[
    {text:"The old Reach is dim. Its beacon once connected every region, and its light can return.",choices:[{label:"How can I restore it?",action:"next"},{label:"I will relight the Reach.",action:"accept"}]},
    {text:"Gather what remains, find the forgotten traces, and align the mirrors to guide light toward the beacon.",choices:[{label:"Tell me about the mirrors.",action:"next"},{label:"I accept the task.",action:"accept"}]},
    {text:"Follow the light paths, complete the alignment, and restore the final runestone to finish the journey.",choices:[{label:"Open my journal",action:"journal"},{label:"I will begin.",action:"accept"}]}
  ]
};

export function loadAcceptedQuests(storage:Pick<Storage,"getItem">):Set<RegionId>{
  try{
    const value:unknown=JSON.parse(storage.getItem(QUEST_STORAGE_KEY)??"[]");
    if(!Array.isArray(value))return new Set();
    return new Set(value.filter((entry):entry is RegionId=>typeof entry==="string"&&REGION_IDS.includes(entry as RegionId)));
  }catch{return new Set();}
}

export function saveAcceptedQuests(storage:QuestStorage,accepted:ReadonlySet<RegionId>):boolean{
  try{
    const valid=REGION_IDS.filter(id=>accepted.has(id));
    storage.setItem(QUEST_STORAGE_KEY,JSON.stringify(valid));
    return true;
  }catch{return false;}
}

export function getQuestProgress(region:RegionDefinition,status:WorldStatus,inventory:Inventory):QuestProgress{
  const requirements=region.runestone.materialRequirements;
  const discoveriesFound=region.discoveries.reduce((count,_item,index)=>count+((status.discoveryMask&(1<<index))?1:0),0);
  const objectives=region.objectives.map(objective=>{
    let complete=false;
    switch(objective.completion){
      case "resources":
        complete=status.runestoneRestored||(inventory.count("wood")>=requirements.wood&&inventory.count("stone")>=requirements.stone);
        break;
      case "puzzle": complete=status.puzzleSolved; break;
      case "runestone": complete=status.runestoneRestored; break;
      case "discovery": complete=discoveriesFound>=region.restoration.requiredDiscoveries; break;
    }
    return{id:objective.id,title:objective.title,description:objective.description,complete};
  });
  const completed=objectives.filter(objective=>objective.complete).length;
  return{title:region.name+" Restoration",completed,total:objectives.length,isComplete:status.runestoneRestored,objectives};
}
