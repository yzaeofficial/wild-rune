import {
  Color3,
  DirectionalLight,
  HemisphericLight,
  InstancedMesh,
  Mesh,
  MeshBuilder,
  Scene,
  StandardMaterial,
  TransformNode,
  Vector3,
  VertexBuffer,
  VertexData
} from "@babylonjs/core";
import type { RegionDefinition } from "./regions";

export interface RegionSceneHandle {
  readonly region: RegionDefinition;
  readonly root: TransformNode;
  readonly resourceMeshes: Map<number, Mesh>;
  readonly herbMeshes: Map<number, Mesh | InstancedMesh>;
  readonly waterSurface: Mesh;
  readonly ruinMeshes: Mesh[];
  readonly puzzleMesh: Mesh;
  readonly runestone: Mesh;
  readonly discoveryMeshes: Map<number, Mesh>;
  readonly spiritMeshes: Mesh[];
  readonly exitMarker: Mesh;
  readonly ambience: RegionDefinition["ambience"];
  terrainHeight(x: number, z: number): number;
  setRouteOpen(open: boolean): void;
  setRestored(restored: boolean): void;
  dispose(): void;
}

function color(values: readonly [number, number, number]): Color3 {
  return new Color3(values[0], values[1], values[2]);
}

export function createRegionScene(scene: Scene, region: RegionDefinition): RegionSceneHandle {
  const root = new TransformNode("region-root-" + region.id, scene);
  const materials: StandardMaterial[] = [];
  const makeMaterial = (name: string, diffuse: Color3, emissive = Color3.Black(), alpha = 1) => {
    const material = new StandardMaterial(region.id + "-" + name, scene);
    material.diffuseColor = diffuse;
    material.emissiveColor = emissive;
    material.alpha = alpha;
    material.specularColor = new Color3(0.16, 0.18, 0.16);
    materials.push(material);
    return material;
  };
  const profile = region.terrain.profile;
  const palette = profile === "karst-basin"
    ? {ground:new Color3(0.23,0.29,0.28), path:new Color3(0.49,0.55,0.52), bark:new Color3(0.19,0.24,0.23), leaf:new Color3(0.16,0.34,0.32), rock:new Color3(0.54,0.61,0.59), glow:new Color3(0.26,0.68,0.82)}
    : profile === "highland-ruins"
      ? {ground:new Color3(0.31,0.30,0.24), path:new Color3(0.62,0.51,0.35), bark:new Color3(0.27,0.25,0.18), leaf:new Color3(0.34,0.39,0.24), rock:new Color3(0.59,0.55,0.44), glow:new Color3(0.91,0.67,0.28)}
      : {ground:new Color3(0.16,0.25,0.18), path:new Color3(0.48,0.39,0.27), bark:new Color3(0.24,0.15,0.10), leaf:new Color3(0.17,0.36,0.20), rock:new Color3(0.36,0.39,0.34), glow:new Color3(0.28,0.73,0.52)};
  const groundMaterial = makeMaterial("ground", palette.ground);
  const pathMaterial = makeMaterial("path", palette.path);
  const barkMaterial = makeMaterial("bark", palette.bark);
  const leafMaterial = makeMaterial("leaf", palette.leaf);
  const rockMaterial = makeMaterial("rock", palette.rock);
  const glowMaterial = makeMaterial("glow", palette.glow, palette.glow.scale(0.35));
  const softGlowMaterial = makeMaterial("soft-glow", palette.glow, palette.glow.scale(0.55), 0.72);

  const terrainHeight = (x: number, z: number): number => {
    const h = region.terrain.height;
    return Math.sin(x*h.broadX) * Math.cos(z*h.broadZ) * h.broadAmplitude
      + Math.sin((x+z)*h.ridgeFrequency) * h.ridgeAmplitude
      + Math.sin(x*h.detailX) * Math.cos(z*h.detailZ) * h.detailAmplitude;
  };
  const attach = <T extends Mesh>(mesh: T): T => {
    mesh.parent = root;
    mesh.receiveShadows = true;
    return mesh;
  };

  const ambient = new HemisphericLight(region.id + "-ambient", Vector3.Up(), scene);
  ambient.parent = root;
  ambient.diffuse = color(region.lighting.ambientColor);
  ambient.intensity = region.lighting.ambientStrength;
  const sun = new DirectionalLight(region.id + "-sun", new Vector3(...region.lighting.sunDirection), scene);
  sun.parent = root;
  sun.diffuse = color(region.lighting.sunColor);
  sun.intensity = region.lighting.sunIntensity;
  scene.fogMode = Scene.FOGMODE_EXP2;
  scene.fogColor = color(region.lighting.fogColor);
  scene.fogDensity = region.lighting.fogDensity;

  const ground = attach(MeshBuilder.CreateGround(region.id + "-terrain", {
    width:region.terrain.width, height:region.terrain.depth,
    subdivisions:region.terrain.subdivisions, updatable:true
  }, scene));
  const positions = ground.getVerticesData(VertexBuffer.PositionKind);
  const indices = ground.getIndices();
  if (!positions || !indices) throw new Error("Region terrain mesh has no vertex data: " + region.id);
  for (let i=0;i<positions.length;i+=3) positions[i+1] = terrainHeight(positions[i],positions[i+2]);
  ground.updateVerticesData(VertexBuffer.PositionKind,positions);
  const normals:number[]=[];
  VertexData.ComputeNormals(positions,indices,normals);
  ground.setVerticesData(VertexBuffer.NormalKind,normals);
  ground.material=groundMaterial;

  const waterColor = profile === "karst-basin"
    ? new Color3(0.08,0.25,0.39)
    : profile === "highland-ruins"
      ? new Color3(0.21,0.36,0.44)
      : new Color3(0.10,0.32,0.28);
  const waterMaterial = makeMaterial("water",waterColor,waterColor.scale(0.08),0.76);
  waterMaterial.specularColor = new Color3(0.48,0.65,0.72);
  waterMaterial.backFaceCulling = false;
  const waterSurface = attach(MeshBuilder.CreateGround(region.id+"-water-surface",{
    width:region.water.width,height:region.water.depth,subdivisions:1
  },scene));
  const waterHalfWidth=region.water.width/2,waterHalfDepth=region.water.depth/2;
  const waterLevel=Math.max(
    terrainHeight(region.water.position.x-waterHalfWidth,region.water.position.z-waterHalfDepth),
    terrainHeight(region.water.position.x+waterHalfWidth,region.water.position.z-waterHalfDepth),
    terrainHeight(region.water.position.x-waterHalfWidth,region.water.position.z+waterHalfDepth),
    terrainHeight(region.water.position.x+waterHalfWidth,region.water.position.z+waterHalfDepth)
  )+0.035;
  waterSurface.position.set(region.water.position.x,waterLevel,region.water.position.z);
  waterSurface.material=waterMaterial;
  waterSurface.isPickable=false;
  waterSurface.metadata={kind:"water",waterKind:region.water.kind,regionId:region.id};

  const ruinMeshes:Mesh[]=[];
  const ruin=region.ruin;
  const ruinBaseY=terrainHeight(ruin.position.x,ruin.position.z);
  const addRuinBlock=(name:string,width:number,height:number,depth:number,localX:number,localY:number,localZ:number,tilt=0):Mesh=>{
    const block=attach(MeshBuilder.CreateBox(region.id+"-ruin-"+name,{width,height,depth},scene));
    const cosine=Math.cos(ruin.rotation),sine=Math.sin(ruin.rotation);
    block.position.set(
      ruin.position.x+localX*cosine-localZ*sine,
      ruinBaseY+localY,
      ruin.position.z+localX*sine+localZ*cosine
    );
    block.rotation.set(0,ruin.rotation,tilt);
    block.material=rockMaterial;
    block.metadata={kind:"ruin",regionId:region.id,part:name};
    ruinMeshes.push(block);
    return block;
  };
  const pillarWidth=0.62,pillarDepth=0.72;
  addRuinBlock("left-pillar",pillarWidth,ruin.height,pillarDepth,-ruin.width/2+pillarWidth/2,ruin.height/2,0);
  addRuinBlock("right-pillar",pillarWidth,ruin.height*0.82,pillarDepth,ruin.width/2-pillarWidth/2,ruin.height*0.41,0,ruin.broken?-0.08:0);
  addRuinBlock("lintel",ruin.width*(ruin.broken?0.72:1),0.62,0.82,ruin.broken?-0.2:0,ruin.height-0.24,0,ruin.broken?0.10:0);

  const pathPoints=region.terrain.pathPoints.map(point=>new Vector3(point.x,terrainHeight(point.x,point.z)+0.035,point.z));
  if(pathPoints.length>=2){
    const path=attach(MeshBuilder.CreateTube(region.id+"-path",{path:pathPoints,radius:0.54,tessellation:8,cap:Mesh.CAP_ALL},scene));
    path.material=pathMaterial;
  }

  const treeSpots=region.vegetation.treeSpots;
  if(treeSpots.length){
    const trunkSource=MeshBuilder.CreateCylinder(region.id+"-tree-trunk",{height:2.5,diameterTop:0.22,diameterBottom:0.36,tessellation:6},scene);
    attach(trunkSource); trunkSource.material=barkMaterial;
    const canopySource=MeshBuilder.CreateSphere(region.id+"-tree-canopy",{diameter:2.6,segments:6},scene);
    attach(canopySource); canopySource.material=leafMaterial;
    treeSpots.forEach((spot,index)=>{
      const scale=0.78+((index*17)%9)*0.055;
      const trunk=index===0?trunkSource:trunkSource.createInstance(region.id+"-trunk-"+index);
      const canopy=index===0?canopySource:canopySource.createInstance(region.id+"-canopy-"+index);
      trunk.parent=root; canopy.parent=root;
      trunk.position.set(spot.x,terrainHeight(spot.x,spot.z)+1.15,spot.z);
      canopy.position.set(spot.x,terrainHeight(spot.x,spot.z)+2.7*scale,spot.z);
      trunk.scaling.set(scale,scale,scale);
      canopy.scaling.set(scale,scale,scale);
    });
  }

  const rockSpots=region.vegetation.rockOutcrops;
  if(rockSpots.length){
    const rockSource=MeshBuilder.CreatePolyhedron(region.id+"-rock",{type:1,size:0.8},scene);
    attach(rockSource); rockSource.material=rockMaterial;
    rockSpots.forEach((spot,index)=>{
      const rock=index===0?rockSource:rockSource.createInstance(region.id+"-rock-"+index);
      rock.parent=root;
      rock.position.set(spot.x,terrainHeight(spot.x,spot.z)+0.35,spot.z);
      const scale=0.55+((index*11)%7)*0.09;
      rock.scaling.set(scale,scale*0.72,scale);
    });
  }

  const resourceMeshes=new Map<number,Mesh>();
  for(const node of region.resourceNodes){
    const mesh=attach(node.kind==="wood"
      ? MeshBuilder.CreateCylinder(region.id+"-resource-"+node.targetId,{height:1.15,diameterTop:0.24,diameterBottom:0.34,tessellation:7},scene)
      : MeshBuilder.CreatePolyhedron(region.id+"-resource-"+node.targetId,{type:1,size:0.62},scene));
    mesh.position.set(node.position.x,terrainHeight(node.position.x,node.position.z)+0.62,node.position.z);
    mesh.material=node.kind==="wood"?barkMaterial:rockMaterial;
    mesh.metadata={targetId:node.targetId,kind:node.kind,regionId:region.id};
    resourceMeshes.set(node.targetId,mesh);
  }

  const herbMeshes=new Map<number,Mesh|InstancedMesh>();
  const firstHerb=region.herbNodes[0];
  const herbSource=firstHerb?attach(MeshBuilder.CreateSphere(region.id+"-herb-source",{diameter:1,segments:6},scene)):undefined;
  if(firstHerb&&herbSource){
    herbSource.material=leafMaterial;
    herbSource.position.set(firstHerb.position.x,terrainHeight(firstHerb.position.x,firstHerb.position.z)+0.2,firstHerb.position.z);
    herbSource.scaling.set(0.34,0.16,0.42);
    herbSource.isPickable=false;
    herbSource.metadata={targetId:firstHerb.targetId,kind:"herb",regionId:region.id};
    herbMeshes.set(firstHerb.targetId,herbSource);
    for(const node of region.herbNodes.slice(1)){
      const mesh=herbSource.createInstance(region.id+"-herb-"+node.targetId);
      mesh.parent=root;
      mesh.position.set(node.position.x,terrainHeight(node.position.x,node.position.z)+0.2,node.position.z);
      mesh.scaling.set(0.34,0.16,0.42);
      mesh.rotation.y=node.targetId*0.71;
      mesh.isPickable=false;
      mesh.metadata={targetId:node.targetId,kind:"herb",regionId:region.id};
      herbMeshes.set(node.targetId,mesh);
    }
  }

  const puzzle=region.puzzles[0];
  const puzzleMesh=attach(MeshBuilder.CreateCylinder(region.id+"-puzzle-"+puzzle.targetId,{height:0.48,diameter:2.0,tessellation:12},scene));
  puzzleMesh.position.set(puzzle.position.x,terrainHeight(puzzle.position.x,puzzle.position.z)+0.24,puzzle.position.z);
  puzzleMesh.material=pathMaterial;
  puzzleMesh.metadata={targetId:puzzle.targetId,puzzleType:puzzle.type,regionId:region.id};
  const puzzleAccent=attach(MeshBuilder.CreateTorus(region.id+"-puzzle-accent",{diameter:1.55,thickness:0.12,tessellation:24},scene));
  puzzleAccent.position.copyFrom(puzzleMesh.position); puzzleAccent.position.y+=0.34;
  puzzleAccent.material=glowMaterial;
  const puzzlePieces=puzzle.type==="sequence"?3:puzzle.type==="flow-routing"?(puzzle.channelCount??3):(puzzle.reflectorCount??3);
  for(let i=0;i<puzzlePieces;i++){
    const angle=(Math.PI*2*i)/puzzlePieces;
    const piece=attach(puzzle.type==="light-alignment"
      ? MeshBuilder.CreateBox(region.id+"-reflector-"+i,{width:0.32,height:0.9,depth:0.18},scene)
      : MeshBuilder.CreateCylinder(region.id+"-puzzle-piece-"+i,{height:0.65,diameter:0.24,tessellation:8},scene));
    piece.position.set(puzzle.position.x+Math.cos(angle)*0.95,terrainHeight(puzzle.position.x,puzzle.position.z)+0.75,puzzle.position.z+Math.sin(angle)*0.95);
    piece.material=softGlowMaterial;
  }

  const stone=region.runestone;
  const runestone=attach(MeshBuilder.CreateCylinder(region.id+"-runestone-"+stone.targetId,{height:2.3,diameterTop:0.55,diameterBottom:1.05,tessellation:8},scene));
  runestone.position.set(stone.position.x,terrainHeight(stone.position.x,stone.position.z)+1.15,stone.position.z);
  runestone.material=rockMaterial;
  runestone.metadata={targetId:stone.targetId,kind:"runestone",regionId:region.id};
  const runeRing=attach(MeshBuilder.CreateTorus(region.id+"-runestone-ring",{diameter:1.6,thickness:0.11,tessellation:24},scene));
  runeRing.position.copyFrom(runestone.position); runeRing.position.y+=0.55; runeRing.material=glowMaterial;

  const discoveryMeshes=new Map<number,Mesh>();
  for(const discovery of region.discoveries){
    const marker=attach(MeshBuilder.CreateSphere(region.id+"-discovery-"+discovery.targetId,{diameter:0.32,segments:8},scene));
    marker.position.set(discovery.position.x,terrainHeight(discovery.position.x,discovery.position.z)+1.15,discovery.position.z);
    marker.material=softGlowMaterial;
    marker.metadata={targetId:discovery.targetId,kind:"discovery",regionId:region.id};
    discoveryMeshes.set(discovery.targetId,marker);
  }

  const spiritMeshes:Mesh[]=[];
  for(const spirit of region.spiritSpawns){
    const mote=attach(MeshBuilder.CreateSphere(region.id+"-spirit-"+spirit.id,{diameter:0.42,segments:8},scene));
    mote.position.set(spirit.position.x,terrainHeight(spirit.position.x,spirit.position.z)+spirit.height,spirit.position.z);
    mote.material=glowMaterial;
    mote.metadata={kind:"guide",guideName:"Guide Spirit",spiritId:spirit.id,behavior:spirit.behavior,regionId:region.id};
    spiritMeshes.push(mote);
  }

  const sprouts:Mesh[]=[];
  for(const [index,spot] of region.restoration.sproutSpots.entries()){
    const sprout=attach(MeshBuilder.CreateCylinder(region.id+"-sprout-"+index,{height:0.38,diameterTop:0.04,diameterBottom:0.13,tessellation:5},scene));
    sprout.position.set(spot.x,terrainHeight(spot.x,spot.z)+0.19,spot.z);
    sprout.material=leafMaterial; sprout.setEnabled(false); sprouts.push(sprout);
  }
  const fireflies:Mesh[]=[];
  for(const [index,spot] of region.restoration.fireflySpawns.entries()){
    const firefly=attach(MeshBuilder.CreateSphere(region.id+"-firefly-"+index,{diameter:0.09,segments:6},scene));
    firefly.position.set(spot.x,terrainHeight(spot.x,spot.z)+1.1,spot.z);
    firefly.material=softGlowMaterial; firefly.setEnabled(false); fireflies.push(firefly);
  }

  const exitMarker=attach(MeshBuilder.CreateTorus(region.id+"-exit-marker",{diameter:2.0,thickness:0.16,tessellation:24},scene));
  exitMarker.position.set(region.exitPoint.x,terrainHeight(region.exitPoint.x,region.exitPoint.z)+1.1,region.exitPoint.z);
  exitMarker.material=glowMaterial; exitMarker.setEnabled(false);

  return {
    region,root,resourceMeshes,herbMeshes,waterSurface,ruinMeshes,puzzleMesh,runestone,discoveryMeshes,spiritMeshes,exitMarker,ambience:region.ambience,terrainHeight,
    setRouteOpen(open:boolean){exitMarker.setEnabled(open);},
    setRestored(restored:boolean){sprouts.forEach(mesh=>mesh.setEnabled(restored));fireflies.forEach(mesh=>mesh.setEnabled(restored));},
    dispose(){root.dispose(false,false);materials.forEach(material=>material.dispose());}
  };
}
