export type RegionId = "veiled-grove" | "forgotten-hollow" | "ancient-reach";
export type PuzzleType = "sequence" | "flow-routing" | "light-alignment";
export type ResourceKind = "wood" | "stone";

export interface Vec2 {
  readonly x: number;
  readonly z: number;
}

export interface RegionDefinition {
  readonly id: RegionId;
  readonly name: string;
  readonly entryPoint: Vec2;
  readonly exitPoint: Vec2;
  readonly terrain: {
    readonly profile: "woodland-ridge" | "karst-basin" | "highland-ruins";
    readonly width: number;
    readonly depth: number;
    readonly subdivisions: number;
    readonly height: {
      readonly broadX: number;
      readonly broadZ: number;
      readonly broadAmplitude: number;
      readonly ridgeFrequency: number;
      readonly ridgeAmplitude: number;
      readonly detailX: number;
      readonly detailZ: number;
      readonly detailAmplitude: number;
    };
    readonly pathPoints: readonly Vec2[];
  };
  readonly water: {
    readonly kind: "pond" | "river";
    readonly position: Vec2;
    readonly width: number;
    readonly depth: number;
  };
  readonly ruin: {
    readonly position: Vec2;
    readonly width: number;
    readonly height: number;
    readonly rotation: number;
    readonly broken: boolean;
  };
  readonly vegetation: {
    readonly species: readonly string[];
    readonly treeSpots: readonly Vec2[];
    readonly rockOutcrops: readonly Vec2[];
    readonly density: {
      readonly canopy: number;
      readonly groundCover: number;
    };
  };
  readonly lighting: {
    readonly ambientColor: readonly [number, number, number];
    readonly ambientStrength: number;
    readonly sunColor: readonly [number, number, number];
    readonly sunIntensity: number;
    readonly sunDirection: readonly [number, number, number];
    readonly fogColor: readonly [number, number, number];
    readonly fogDensity: number;
  };
  readonly ambience: {
    readonly profile: "woodland-wind" | "hollow-drips" | "highland-wind";
    readonly noiseLowpassHz: number;
    readonly droneHz: number;
    readonly windGain: number;
    readonly dripIntervalMs: number | null;
    readonly resonanceHz: number;
  };
  readonly resourceNodes: readonly {
    readonly id: string;
    readonly targetId: number;
    readonly kind: ResourceKind;
    readonly position: Vec2;
    readonly yield: number;
  }[];
  readonly herbNodes: readonly { readonly id:string; readonly targetId:number; readonly position:Vec2; readonly yield:number; readonly respawnSeconds:number; }[];
  readonly spiritSpawns: readonly {
    readonly id: string;
    readonly position: Vec2;
    readonly height: number;
    readonly behavior: "gentle-wisp" | "echo-wisp" | "sun-mote";
  }[];
  readonly creatures: readonly {
    readonly id:string;
    readonly kind:"mossling"|"stoneback";
    readonly position:Vec2;
    readonly patrolRadius:number;
    readonly detectionRadius:number;
    readonly despawnDistance:number;
  }[];
  readonly puzzles: readonly {
    readonly id: string;
    readonly targetId: number;
    readonly type: PuzzleType;
    readonly name: string;
    readonly position: Vec2;
    readonly clue: string;
    readonly sequence?: readonly number[];
    readonly glyphMeanings?: readonly string[];
    readonly channelCount?: number;
    readonly targetChannel?: number;
    readonly reflectorCount?: number;
    readonly targetAngles?: readonly number[];
  }[];
  readonly runestone: {
    readonly id: string;
    readonly targetId: number;
    readonly position: Vec2;
    readonly materialRequirements: Readonly<Record<ResourceKind, number>>;
  };
  readonly restoration: {
    readonly requiredDiscoveries: number;
    readonly sproutSpots: readonly Vec2[];
    readonly fireflySpawns: readonly Vec2[];
    readonly routeOpensOnRestore: boolean;
    readonly restoredLightColor: readonly [number, number, number];
  };
  readonly objectives: readonly {
    readonly id: string;
    readonly title: string;
    readonly description: string;
    readonly completion: "resources" | "puzzle" | "runestone" | "discovery";
  }[];
  readonly discoveries: readonly {
    readonly id: string;
    readonly targetId: number;
    readonly name: string;
    readonly position: Vec2;
    readonly description: string;
  }[];
  readonly transitions: readonly {
    readonly destination: RegionId | "completion";
    readonly gatePosition: Vec2;
    readonly unlockCondition: "runestone-restored" | "all-runestones-restored";
  }[];
  readonly budget: {
    readonly triangles: number;
    readonly drawCalls: number;
    readonly textureMemoryMiB: number;
    readonly maxTextureDimension: number;
    readonly characterGlbMiB: number;
    readonly regionPayloadMiB: number;
  };
}

export const REGION_ORDER: readonly RegionId[] = [
  "veiled-grove",
  "forgotten-hollow",
  "ancient-reach"
];

export const REGION_DEFINITIONS = [
  {
    id: "veiled-grove",
    name: "The Veiled Grove",
    entryPoint: {x: -8, z: 6},
    exitPoint: {x: 8.5, z: -7.2},
    terrain: {
      profile: "woodland-ridge",
      width: 24,
      depth: 24,
      subdivisions: 40,
      height: {
        broadX: 0.34, broadZ: 0.16, broadAmplitude: 0.14,
        ridgeFrequency: 0.22, ridgeAmplitude: 0.055,
        detailX: 1.12, detailZ: 1.47, detailAmplitude: 0.026
      },
      pathPoints: [
        {x:-8,z:6},{x:-6,z:5},{x:-4,z:4},{x:-2,z:2.7},{x:0,z:1.4},
        {x:2,z:0.2},{x:4.5,z:-0.5},{x:6.2,z:-1.7},{x:8,z:-3}
      ]
    },
    water:{kind:"pond",position:{x:-8.5,z:-3.5},width:3.8,depth:3.2},
    ruin:{position:{x:-1,z:-5},width:4.2,height:3.3,rotation:0.25,broken:true},
    vegetation: {
      species: ["birch canopy", "fern", "moss", "restoration sprout"],
      treeSpots: [
        {x:-10,z:-8},{x:-10,z:1},{x:-7,z:10},{x:-4,z:9},
        {x:-1,z:10},{x:2,z:9},{x:5,z:9},{x:9,z:8},{x:10,z:4},
        {x:9,z:1},{x:10,z:-7},{x:6,z:-9},{x:2,z:-8},{x:-3,z:-7},
        {x:-9,z:-10},{x:-5,z:-2},{x:7,z:5},{x:-1,z:5},{x:3,z:6},
        {x:-10,z:6},{x:5,z:-5},{x:-6,z:1},{x:8,z:-5}
      ],
      rockOutcrops: [
        {x:-6,z:3},{x:-2,z:7},{x:2,z:7},{x:6,z:3},
        {x:8,z:6},{x:4,z:-8},{x:-5,z:-9},{x:9,z:-2}
      ],
      density: {canopy: 26, groundCover: 48}
    },
    lighting: {
      ambientColor: [0.055,0.065,0.08],
      ambientStrength: 0.8,
      sunColor: [0.83,0.88,0.76],
      sunIntensity: 1.0,
      sunDirection: [-0.45,-1,-0.35],
      fogColor: [0.24,0.32,0.26],
      fogDensity: 0.018
    },
    ambience: {
      profile: "woodland-wind",
      noiseLowpassHz: 360,
      droneHz: 54,
      windGain: 0.045,
      dripIntervalMs: null,
      resonanceHz: 432
    },
    resourceNodes: [
      {id:"grove-wood-01",targetId:1,kind:"wood",position:{x:-4.5,z:5.5},yield:1},
      {id:"grove-stone-01",targetId:2,kind:"stone",position:{x:-1.5,z:2.5},yield:1},
      {id:"grove-stone-02",targetId:3,kind:"stone",position:{x:1.5,z:0.5},yield:1},
      {id:"grove-wood-02",targetId:9,kind:"wood",position:{x:4,z:7},yield:1},
      {id:"grove-wood-03",targetId:10,kind:"wood",position:{x:-8,z:-7},yield:1},
      {id:"grove-stone-03",targetId:11,kind:"stone",position:{x:8.5,z:1.5},yield:1}
    ],
    herbNodes:[{id:"grove-herb-01",targetId:101,position:{x:3.5,z:-3.5},yield:2,respawnSeconds:45},{id:"grove-herb-02",targetId:102,position:{x:-7,z:-5},yield:2,respawnSeconds:45}],
    spiritSpawns: [
      {id:"grove-wisp",position:{x:0,z:7},height:1.4,behavior:"gentle-wisp"}
    ],
    creatures:[
      {id:"grove-mossling",kind:"mossling",position:{x:-3.5,z:5.5},patrolRadius:1.1,detectionRadius:6,despawnDistance:18},
      {id:"grove-stoneback",kind:"stoneback",position:{x:5.5,z:4.5},patrolRadius:0.8,detectionRadius:5,despawnDistance:18}
    ],
    puzzles: [
      {
        id:"grove-glyph-sequence",
        targetId:4,
        type:"sequence",
        name:"The River's Memory",
        position:{x:4.5,z:-0.5},
        clue:"The river greets the dawn; the mountain keeps its light.",
        sequence:[1,0,2],
        glyphMeanings:["sun","wave","stone"]
      }
    ],
    runestone: {
      id:"grove-runestone",
      targetId:5,
      position:{x:8,z:-3},
      materialRequirements:{wood:1,stone:1}
    },
    restoration: {
      requiredDiscoveries:0,
      sproutSpots:[
        {x:-5.8,z:3.2},{x:-3.4,z:6.3},{x:-1.1,z:5.6},{x:1.6,z:4.6},
        {x:3.2,z:2.4},{x:5.3,z:1.8},{x:6.4,z:-0.2},{x:2.8,z:-3.5},
        {x:-2.8,z:-2.5},{x:-6.1,z:-1.2},{x:-7.1,z:4.6},{x:0.2,z:8},
        {x:4.1,z:6.2},{x:7,z:-5}
      ],
      fireflySpawns:[
        {x:0,z:0},{x:1.2,z:1.3},{x:-1.8,z:0.4},{x:2.5,z:-0.2},
        {x:-2.7,z:1.8},{x:3.1,z:2.2},{x:-3.8,z:-0.8}
      ],
      routeOpensOnRestore:true,
      restoredLightColor:[0.22,0.7,0.52]
    },
    objectives: [
      {id:"grove-gather",title:"Gather for the grove",description:"Collect three wood and three stones, then craft supplies for the runestone.",completion:"resources"},
      {id:"grove-puzzle",title:"Read the old glyphs",description:"Use the verse to order the three glyphs.",completion:"puzzle"},
      {id:"grove-restore",title:"Wake the runestone",description:"Restore the runestone and reveal the northern route.",completion:"runestone"}
    ],
    discoveries: [
      {id:"grove-marker",targetId:6,name:"The Wayfarer's Mark",position:{x:-7.2,z:8.2},description:"A worn marker remembers the first travelers."},
      {id:"grove-pool",targetId:7,name:"Firefly Pool",position:{x:0.5,z:8.7},description:"Tiny lights gather where the old watercourse bends."},
      {id:"grove-mural",targetId:8,name:"Rootbound Inscription",position:{x:6.4,z:-5.2},description:"A faded carving describes the runestone's promise."}
    ],
    transitions: [
      {destination:"forgotten-hollow",gatePosition:{x:8.5,z:-7.2},unlockCondition:"runestone-restored"}
    ],
    budget: {triangles:60000,drawCalls:100,textureMemoryMiB:32,maxTextureDimension:1024,characterGlbMiB:8,regionPayloadMiB:50}
  },
  {
    id: "forgotten-hollow",
    name: "The Forgotten Hollow",
    entryPoint: {x:-8,z:8},
    exitPoint: {x:9,z:-8},
    terrain: {
      profile:"karst-basin",
      width:24,
      depth:24,
      subdivisions:36,
      height:{
        broadX:0.22,broadZ:0.28,broadAmplitude:0.22,
        ridgeFrequency:0.31,ridgeAmplitude:0.09,
        detailX:0.82,detailZ:1.13,detailAmplitude:0.04
      },
      pathPoints:[{x:-8,z:8},{x:-5,z:6},{x:-2,z:4},{x:1,z:2},{x:4,z:1},{x:7,z:-3},{x:9,z:-8}]
    },
    water:{kind:"pond",position:{x:-8.5,z:-5.5},width:3.6,depth:3.8},
    ruin:{position:{x:2,z:-5},width:4.6,height:3.6,rotation:-0.3,broken:true},
    vegetation:{
      species:["glow moss","pale cave fern","fungal lantern","hanging root"],
      treeSpots:[{x:-10,z:-9},{x:-8,z:-2},{x:-9,z:5},{x:-5,z:10},{x:1,z:10},{x:6,z:9},{x:10,z:4},{x:5,z:-10}],
      rockOutcrops:[{x:-6,z:2},{x:-2,z:7},{x:2,z:8},{x:6,z:4},{x:8,z:-1},{x:-4,z:-9}],
      density:{canopy:10,groundCover:60}
    },
    lighting:{
      ambientColor:[0.025,0.04,0.07],ambientStrength:0.95,
      sunColor:[0.35,0.48,0.58],sunIntensity:0.34,
      sunDirection:[-0.3,-1,-0.15],fogColor:[0.08,0.13,0.2],fogDensity:0.045
    },
    ambience:{
      profile:"hollow-drips",noiseLowpassHz:230,droneHz:67,windGain:0.025,
      dripIntervalMs:3200,resonanceHz:196
    },
    resourceNodes:[
      {id:"hollow-wood-01",targetId:1,kind:"wood",position:{x:-5,z:6},yield:1},
      {id:"hollow-wood-02",targetId:2,kind:"wood",position:{x:-1,z:8},yield:1},
      {id:"hollow-stone-01",targetId:3,kind:"stone",position:{x:-3,z:2},yield:1},
      {id:"hollow-stone-02",targetId:4,kind:"stone",position:{x:2,z:3},yield:1},
      {id:"hollow-stone-03",targetId:5,kind:"stone",position:{x:6,z:-1},yield:1}
    ],
    herbNodes:[{id:"hollow-herb-01",targetId:101,position:{x:0,z:-4.5},yield:2,respawnSeconds:45},{id:"hollow-herb-02",targetId:102,position:{x:7,z:6.5},yield:2,respawnSeconds:45}],
    spiritSpawns:[
      {id:"hollow-echo-wisp",position:{x:0,z:6},height:1.25,behavior:"echo-wisp"}
    ],
    creatures:[
      {id:"hollow-mossling",kind:"mossling",position:{x:-4,z:5.5},patrolRadius:1.0,detectionRadius:6,despawnDistance:18},
      {id:"hollow-stoneback",kind:"stoneback",position:{x:5,z:2.5},patrolRadius:0.8,detectionRadius:5,despawnDistance:18}
    ],
    puzzles:[
      {
        id:"hollow-flow-routing",targetId:6,type:"flow-routing",name:"The Quiet Watercourse",
        position:{x:4,z:0},clue:"Turn the three stone gates until the trickle reaches the sealed basin.",
        channelCount:3,targetChannel:2
      }
    ],
    runestone:{id:"hollow-runestone",targetId:7,position:{x:8,z:-4},materialRequirements:{wood:2,stone:3}},
    restoration:{
      requiredDiscoveries:1,
      sproutSpots:[{x:-6,z:1},{x:-4,z:4},{x:0,z:5},{x:3,z:4},{x:6,z:1},{x:7,z:-4}],
      fireflySpawns:[{x:-2,z:0},{x:0,z:2},{x:2,z:1},{x:4,z:-2}],
      routeOpensOnRestore:true,
      restoredLightColor:[0.32,0.72,0.9]
    },
    objectives:[
      {id:"hollow-gather",title:"Find the fallen timber",description:"Collect two pieces of wood and three stones.",completion:"resources"},
      {id:"hollow-puzzle",title:"Guide the water",description:"Align the three gates so water reaches the basin.",completion:"puzzle"},
      {id:"hollow-discovery",title:"Read the surveyor's mark",description:"Find one trace left by the Hollow's keepers.",completion:"discovery"},
      {id:"hollow-restore",title:"Wake the deep runestone",description:"Restore the Hollow and open the ascent.",completion:"runestone"}
    ],
    discoveries:[
      {id:"hollow-surveyor",targetId:8,name:"Surveyor's Mark",position:{x:-7,z:7},description:"An old mark maps the water's hidden route."},
      {id:"hollow-bell",targetId:9,name:"Echo Bell",position:{x:0,z:-3},description:"A hollow stone rings when the watercourse flows."},
      {id:"hollow-grotto",targetId:10,name:"Blue Grotto",position:{x:7,z:5},description:"A mineral spring glows beneath the roots."}
    ],
    transitions:[
      {destination:"veiled-grove",gatePosition:{x:-8,z:8},unlockCondition:"runestone-restored"},
      {destination:"ancient-reach",gatePosition:{x:9,z:-8},unlockCondition:"runestone-restored"}
    ],
    budget:{triangles:60000,drawCalls:100,textureMemoryMiB:32,maxTextureDimension:1024,characterGlbMiB:8,regionPayloadMiB:50}
  },
  {
    id:"ancient-reach",
    name:"The Ancient Reach",
    entryPoint:{x:-9,z:9},
    exitPoint:{x:10,z:-9},
    terrain:{
      profile:"highland-ruins",
      width:26,
      depth:26,
      subdivisions:40,
      height:{
        broadX:0.18,broadZ:0.12,broadAmplitude:0.26,
        ridgeFrequency:0.18,ridgeAmplitude:0.12,
        detailX:0.74,detailZ:0.91,detailAmplitude:0.035
      },
      pathPoints:[{x:-9,z:9},{x:-6,z:6},{x:-3,z:4},{x:0,z:2},{x:3,z:0},{x:6,z:-3},{x:10,z:-9}]
    },
    water:{kind:"river",position:{x:-10.5,z:-1},width:2.4,depth:9.5},
    ruin:{position:{x:1,z:-6},width:5.2,height:4.2,rotation:0.15,broken:false},
    vegetation:{
      species:["wind grass","pale heather","weathered cypress","sun fern"],
      treeSpots:[{x:-11,z:-10},{x:-8,z:-4},{x:-10,z:4},{x:-5,z:11},{x:1,z:11},{x:6,z:9},{x:11,z:4},{x:4,z:-11}],
      rockOutcrops:[{x:-7,z:2},{x:-3,z:8},{x:2,z:7},{x:7,z:3},{x:9,z:-2},{x:-9,z:-6},{x:-5,z:-10}],
      density:{canopy:8,groundCover:52}
    },
    lighting:{
      ambientColor:[0.11,0.095,0.075],ambientStrength:0.72,
      sunColor:[1,0.78,0.48],sunIntensity:1.12,
      sunDirection:[-0.2,-1,-0.4],fogColor:[0.37,0.31,0.22],fogDensity:0.012
    },
    ambience:{
      profile:"highland-wind",noiseLowpassHz:520,droneHz:82,windGain:0.04,
      dripIntervalMs:null,resonanceHz:294
    },
    resourceNodes:[
      {id:"reach-wood-01",targetId:1,kind:"wood",position:{x:-6,z:7},yield:1},
      {id:"reach-wood-02",targetId:2,kind:"wood",position:{x:-2,z:9},yield:1},
      {id:"reach-stone-01",targetId:3,kind:"stone",position:{x:-4,z:2},yield:1},
      {id:"reach-stone-02",targetId:4,kind:"stone",position:{x:1,z:3},yield:1},
      {id:"reach-stone-03",targetId:5,kind:"stone",position:{x:5,z:-1},yield:1},
      {id:"reach-stone-04",targetId:6,kind:"stone",position:{x:8,z:-5},yield:1}
    ],
    herbNodes:[{id:"reach-herb-01",targetId:101,position:{x:0,z:5.5},yield:2,respawnSeconds:45},{id:"reach-herb-02",targetId:102,position:{x:8,z:-7},yield:2,respawnSeconds:45}],
    spiritSpawns:[
      {id:"reach-sun-mote",position:{x:1,z:7},height:1.7,behavior:"sun-mote"}
    ],
    creatures:[
      {id:"reach-mossling",kind:"mossling",position:{x:-5,z:6.5},patrolRadius:1.1,detectionRadius:6,despawnDistance:19},
      {id:"reach-stoneback",kind:"stoneback",position:{x:6,z:5.5},patrolRadius:0.8,detectionRadius:5,despawnDistance:19}
    ],
    puzzles:[
      {
        id:"reach-light-alignment",targetId:7,type:"light-alignment",name:"The Sunward Archive",
        position:{x:4,z:-2},clue:"Turn the three reflectors until their light touches the archive seal.",
        reflectorCount:3,targetAngles:[20,145,265]
      }
    ],
    runestone:{id:"reach-runestone",targetId:8,position:{x:8,z:-5},materialRequirements:{wood:2,stone:4}},
    restoration:{
      requiredDiscoveries:2,
      sproutSpots:[{x:-6,z:2},{x:-3,z:5},{x:0,z:7},{x:4,z:5},{x:7,z:1},{x:9,z:-4}],
      fireflySpawns:[{x:-1,z:0},{x:1,z:2},{x:3,z:1},{x:5,z:-1},{x:7,z:-3}],
      routeOpensOnRestore:false,
      restoredLightColor:[0.92,0.72,0.34]
    },
    objectives:[
      {id:"reach-gather",title:"Prepare the archive",description:"Collect two pieces of wood and four stones.",completion:"resources"},
      {id:"reach-puzzle",title:"Turn the sunward mirrors",description:"Align three reflectors toward the archive seal.",completion:"puzzle"},
      {id:"reach-discoveries",title:"Recover the old records",description:"Find two inscriptions among the ruins.",completion:"discovery"},
      {id:"reach-restore",title:"Restore the last runestone",description:"Complete the initial world's final restoration.",completion:"runestone"}
    ],
    discoveries:[
      {id:"reach-inscription-a",targetId:9,name:"The First Record",position:{x:-7,z:8},description:"An inscription describes the three runestones."},
      {id:"reach-inscription-b",targetId:10,name:"The Last Keeper",position:{x:7,z:6},description:"A keeper's note speaks of the light alignment."},
      {id:"reach-observatory",targetId:11,name:"Broken Observatory",position:{x:10,z:-2},description:"The old instruments still point toward the dawn."}
    ],
    transitions:[
      {destination:"completion",gatePosition:{x:10,z:-9},unlockCondition:"all-runestones-restored"}
    ],
    budget:{triangles:60000,drawCalls:100,textureMemoryMiB:32,maxTextureDimension:1024,characterGlbMiB:8,regionPayloadMiB:50}
  }
] as const satisfies readonly RegionDefinition[];

export function validateRegionDefinitions(
  definitions: readonly RegionDefinition[] = REGION_DEFINITIONS
): void {
  const ids = new Set(definitions.map(region => region.id));
  if (ids.size !== definitions.length) throw new Error("Region ids must be unique.");
  if (definitions.length !== REGION_ORDER.length) throw new Error("All three v1 regions must be defined.");

  for (const region of definitions) {
    const halfWidth = region.terrain.width / 2;
    const halfDepth = region.terrain.depth / 2;
    for (const [label, point] of [["entry", region.entryPoint], ["exit", region.exitPoint]] as const) {
      if (!Number.isFinite(point.x) || !Number.isFinite(point.z) ||
          Math.abs(point.x) > halfWidth || Math.abs(point.z) > halfDepth) {
        throw new Error(region.id + " " + label + " point is outside its terrain bounds.");
      }
    }
    if (!Number.isFinite(region.ruin.position.x) || !Number.isFinite(region.ruin.position.z) ||
        !Number.isFinite(region.ruin.width) || !Number.isFinite(region.ruin.height) ||
        !Number.isFinite(region.ruin.rotation) || region.ruin.width <= 1 || region.ruin.height <= 1 ||
        Math.abs(region.ruin.position.x) + region.ruin.width / 2 > halfWidth ||
        Math.abs(region.ruin.position.z) + 1.0 > halfDepth) {
      throw new Error(region.id + " has invalid or out-of-bounds ruin geometry.");
    }
    if ((region.water.kind !== "pond" && region.water.kind !== "river") ||
        !Number.isFinite(region.water.position.x) || !Number.isFinite(region.water.position.z) ||
        !Number.isFinite(region.water.width) || !Number.isFinite(region.water.depth) ||
        region.water.width <= 0 || region.water.depth <= 0 ||
        Math.abs(region.water.position.x) + region.water.width / 2 > halfWidth ||
        Math.abs(region.water.position.z) + region.water.depth / 2 > halfDepth) {
      throw new Error(region.id + " has invalid or out-of-bounds water geometry.");
    }
    if (region.resourceNodes.length < 3 || region.puzzles.length < 1 ||
        region.objectives.length < 3 || region.discoveries.length < 2 ||
        region.spiritSpawns.length < 1 || region.creatures.length<1 || region.creatures.length>3) {
      throw new Error(region.id + " is missing required v1 region content.");
    }
    const creatureIds=new Set<string>();
    for(const creature of region.creatures){
      if(creatureIds.has(creature.id)||!creature.id.trim()||
         (creature.kind!=="mossling"&&creature.kind!=="stoneback")||
         !Number.isFinite(creature.position.x)||!Number.isFinite(creature.position.z)||
         Math.abs(creature.position.x)>halfWidth||Math.abs(creature.position.z)>halfDepth||
         creature.patrolRadius<0||creature.detectionRadius<=0||
         creature.despawnDistance<=creature.detectionRadius){
        throw new Error(region.id+" has invalid creature spawn data.");
      }
      creatureIds.add(creature.id);
    }
    if (region.runestone.materialRequirements.wood < 0 ||
        region.runestone.materialRequirements.stone < 0) {
      throw new Error(region.id + " has invalid runestone material requirements.");
    }
    if (region.budget.triangles > 60000 || region.budget.drawCalls > 100 ||
        region.budget.textureMemoryMiB > 32 || region.budget.maxTextureDimension > 1024 ||
        region.budget.characterGlbMiB > 8 || region.budget.regionPayloadMiB > 50) {
      throw new Error(region.id + " exceeds the documented v1 provisional asset ceilings.");
    }
  }
  for (const region of definitions) {
    for (const transition of region.transitions) {
      if (transition.destination !== "completion" && !ids.has(transition.destination)) {
        throw new Error(region.id + " references an undefined transition destination.");
      }
    }
  }
}

validateRegionDefinitions();

export const REGION_BY_ID: Readonly<Record<RegionId, RegionDefinition>> = Object.freeze(
  REGION_DEFINITIONS.reduce((byId, region) => {
    byId[region.id] = region;
    return byId;
  }, {} as Record<RegionId, RegionDefinition>)
);
