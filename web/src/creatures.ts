export type CreatureKind = "mossling" | "stoneback";
export type CreatureBehavior = "patrol" | "chase" | "return" | "calmed";

export interface CreatureSpawn {
  readonly id: string;
  readonly kind: CreatureKind;
  readonly x: number;
  readonly z: number;
  readonly patrolRadius: number;
  readonly detectionRadius: number;
  readonly despawnDistance: number;
}

export interface CreatureRuntime extends CreatureSpawn {
  x: number;
  z: number;
  heading: number;
  state: CreatureBehavior;
  active: boolean;
  patrolPhase: number;
}

export interface CreatureReward {
  readonly experience: number;
  readonly currency: number;
}

export type CreatureCalmResult =
  | {readonly ok:true;readonly reward:CreatureReward}
  | {readonly ok:false;readonly reason:"missing"|"too-far"|"already-calmed";readonly reward:CreatureReward};

interface StorageLike {
  getItem(key:string):string|null;
  setItem(key:string,value:string):void;
  removeItem?(key:string):void;
}

interface PersistedCreatureState {
  readonly version:1;
  readonly regions:Record<string,string[]>;
}

const STORAGE_KEY="wildrune.creatures.v1";
const NO_REWARD:CreatureReward={experience:0,currency:0};
const CALM_REWARD:CreatureReward={experience:12,currency:8};

function distance(ax:number,az:number,bx:number,bz:number):number {
  return Math.hypot(ax-bx,az-bz);
}

function moveToward(creature:CreatureRuntime,x:number,z:number,speed:number,dt:number):void {
  const dx=x-creature.x,dz=z-creature.z;
  const length=Math.hypot(dx,dz);
  if(length<1e-5)return;
  const step=Math.min(length,speed*dt);
  creature.x+=dx/length*step;
  creature.z+=dz/length*step;
  creature.heading=Math.atan2(dx,dz);
}

export class CreatureSystem {
  private regionId:string|null=null;
  private creatures=new Map<string,CreatureRuntime>();
  private persisted:PersistedCreatureState={version:1,regions:{}};

  constructor(private readonly storage?:StorageLike) {
    this.readPersisted();
  }

  private readPersisted():void {
    try{
      const raw=this.storage?.getItem(STORAGE_KEY);
      if(!raw)return;
      const parsed=JSON.parse(raw) as Partial<PersistedCreatureState>;
      if(parsed.version!==1||!parsed.regions||typeof parsed.regions!=="object")return;
      const regions:Record<string,string[]>={};
      for(const [region,ids] of Object.entries(parsed.regions)){
        if(Array.isArray(ids)&&ids.every(id=>typeof id==="string"))regions[region]=[...new Set(ids)];
      }
      this.persisted={version:1,regions};
    }catch{
      this.persisted={version:1,regions:{}};
    }
  }

  private writePersisted():void {
    try{this.storage?.setItem(STORAGE_KEY,JSON.stringify(this.persisted));}catch{}
  }

  enterRegion(regionId:string,spawns:readonly CreatureSpawn[]):void {
    if(!regionId.trim())throw new Error("Creature region ID is required.");
    if(spawns.length>3)throw new Error("A region may contain a maximum of three creatures.");
    const ids=new Set<string>();
    for(const spawn of spawns){
      if(!spawn.id.trim()||ids.has(spawn.id))throw new Error("Creature spawn IDs must be unique and non-empty.");
      ids.add(spawn.id);
      if(!Number.isFinite(spawn.x)||!Number.isFinite(spawn.z)||
         !Number.isFinite(spawn.patrolRadius)||spawn.patrolRadius<0||
         !Number.isFinite(spawn.detectionRadius)||spawn.detectionRadius<=0||
         !Number.isFinite(spawn.despawnDistance)||spawn.despawnDistance<=spawn.detectionRadius){
        throw new Error("Creature spawn configuration is invalid: "+spawn.id);
      }
    }
    this.dispose();
    this.regionId=regionId;
    const calmed=new Set(this.persisted.regions[regionId]??[]);
    for(const spawn of spawns){
      this.spawnPositions.set(spawn.id,{x:spawn.x,z:spawn.z});
      this.creatures.set(spawn.id,{
        ...spawn,x:spawn.x,z:spawn.z,heading:0,
        state:calmed.has(spawn.id)?"calmed":"patrol",
        active:true,patrolPhase:0
      });
    }
  }

  update(player:{readonly x:number;readonly z:number},deltaSeconds:number):void {
    if(!Number.isFinite(deltaSeconds)||deltaSeconds<=0)return;
    const dt=Math.min(deltaSeconds,0.05);
    for(const creature of this.creatures.values()){
      const playerDistance=distance(creature.x,creature.z,player.x,player.z);
      if(playerDistance>creature.despawnDistance)creature.active=false;
      else if(playerDistance<creature.despawnDistance*0.85)creature.active=true;
      if(!creature.active||creature.state==="calmed")continue;

      if(creature.state==="patrol"&&playerDistance<=creature.detectionRadius)creature.state="chase";
      else if(creature.state==="chase"&&playerDistance>creature.detectionRadius*1.4)creature.state="return";

      if(creature.state==="patrol"){
        creature.patrolPhase+=dt*0.72;
        const spawn=this.spawnPositions.get(creature.id);
        if(spawn){
          const nextX=spawn.x+Math.cos(creature.patrolPhase)*creature.patrolRadius;
          const nextZ=spawn.z+Math.sin(creature.patrolPhase)*creature.patrolRadius;
          creature.heading=Math.atan2(nextX-creature.x,nextZ-creature.z);
          creature.x=nextX;
          creature.z=nextZ;
        }
      }else if(creature.state==="chase"){
        const speed=creature.kind==="mossling"?2.4:1.7;
        moveToward(creature,player.x,player.z,speed,dt);
      }else if(creature.state==="return"){
        const speed=creature.kind==="mossling"?2.4:1.7;
        // The origin is retained in the spawn coordinates below.
        const spawn=this.spawnPositions.get(creature.id);
        if(spawn){
          moveToward(creature,spawn.x,spawn.z,speed,dt);
          if(distance(creature.x,creature.z,spawn.x,spawn.z)<0.3)creature.state="patrol";
        }
      }
    }
  }

  private spawnPositions=new Map<string,{x:number;z:number}>();

  getCreature(id:string):CreatureRuntime|undefined {
    const creature=this.creatures.get(id);
    return creature?{...creature}:undefined;
  }

  getCreatures():CreatureRuntime[] {
    return [...this.creatures.values()].map(creature=>({...creature}));
  }

  nearest(x:number,z:number,maxDistance:number):CreatureRuntime|undefined {
    let nearest:CreatureRuntime|undefined;
    let best=maxDistance;
    for(const creature of this.creatures.values()){
      if(!creature.active||creature.state==="calmed")continue;
      const d=distance(x,z,creature.x,creature.z);
      if(d<=best){best=d;nearest=creature;}
    }
    return nearest?{...nearest}:undefined;
  }

  calm(id:string,player:{readonly x:number;readonly z:number}):CreatureCalmResult {
    const creature=this.creatures.get(id);
    if(!creature)return{ok:false,reason:"missing",reward:NO_REWARD};
    if(creature.state==="calmed")return{ok:false,reason:"already-calmed",reward:NO_REWARD};
    if(!creature.active||distance(creature.x,creature.z,player.x,player.z)>1.65)
      return{ok:false,reason:"too-far",reward:NO_REWARD};
    creature.state="calmed";
    const region=this.regionId??"";
    const rewarded=new Set(this.persisted.regions[region]??[]);
    if(rewarded.has(id))return{ok:true,reward:NO_REWARD};
    rewarded.add(id);
    this.persisted.regions[region]=[...rewarded].sort();
    this.writePersisted();
    return{ok:true,reward:CALM_REWARD};
  }

  getRewardedIds(regionId=this.regionId??""):string[] {
    return [...(this.persisted.regions[regionId]??[])];
  }

  countActive():number {
    let count=0;
    for(const creature of this.creatures.values())if(creature.active)count++;
    return count;
  }

  dispose():void {
    this.creatures.clear();
    this.spawnPositions.clear();
    this.regionId=null;
  }

  resetAll():void {
    this.persisted={version:1,regions:{}};
    this.writePersisted();
    for(const creature of this.creatures.values()){creature.state="patrol";creature.active=true;}
  }
}
