import { AnimationGroup, ArcRotateCamera, Color3, Color4, DirectionalLight, Engine, HemisphericLight, PBRMaterial, Scene, SceneLoader, StandardMaterial, TransformNode, Vector3 } from "@babylonjs/core";
import "@babylonjs/loaders/glTF";

const canvas=document.getElementById("lab-canvas") as HTMLCanvasElement;
const state=document.getElementById("load-state") as HTMLElement;
const errorBox=document.getElementById("error") as HTMLElement;
const animationSelect=document.getElementById("animation") as HTMLSelectElement;
const skinSelect=document.getElementById("skin-tone") as HTMLSelectElement;
const hairSelect=document.getElementById("hair-color") as HTMLSelectElement;
const hairStyleSelect=document.getElementById("hair-style") as HTMLSelectElement;
const morphControls=[...document.querySelectorAll<HTMLInputElement>("[data-morph]")];
const heightInput=document.getElementById("height-scale") as HTMLInputElement;
const heightValue=document.getElementById("height-value") as HTMLOutputElement;
const viewButtons=[...document.querySelectorAll<HTMLButtonElement>("[data-view]")];
const engine=new Engine(canvas,true,{antialias:true,adaptToDeviceRatio:true,preserveDrawingBuffer:false,stencil:true,powerPreference:"high-performance"});
engine.setHardwareScalingLevel(Math.max(1,window.devicePixelRatio/1.3));
const scene=new Scene(engine);
scene.clearColor=new Color4(0.075,0.09,0.08,1);
scene.imageProcessingConfiguration.toneMappingEnabled=true;
scene.imageProcessingConfiguration.exposure=1.08;
scene.imageProcessingConfiguration.contrast=1.12;
const hemi=new HemisphericLight("soft studio fill",new Vector3(0,1,0),scene);
hemi.intensity=1.05;hemi.groundColor=new Color3(.25,.27,.24);
const key=new DirectionalLight("warm key",new Vector3(-.45,-1,.55),scene);
key.position=new Vector3(4,7,-5);key.intensity=2.1;key.diffuse=new Color3(1,.88,.72);
const rim=new DirectionalLight("cool rim",new Vector3(.5,-.3,-1),scene);
rim.position=new Vector3(-4,4,5);rim.intensity=1.15;rim.diffuse=new Color3(.63,.75,.9);
const camera=new ArcRotateCamera("inspection camera",0,Math.PI/2,1.15,new Vector3(0,1.58,0),scene);
camera.lowerRadiusLimit=.48;camera.upperRadiusLimit=8;camera.wheelPrecision=35;camera.pinchPrecision=55;
camera.panningSensibility=0;camera.inertia=.78;camera.inputs.clear();scene.activeCamera=camera;

let groups:AnimationGroup[]=[];let active:AnimationGroup|null=null;let modelRoot:TransformNode|null=null;
let bodyMeshes:any[]=[];let morphMeshes:any[]=[];let hairMeshes:any[]=[];let hairRoots:any[]=[];let activeSkeleton:any=null;let currentView="face";
const originalMaterials=new Map<any,any>();
function play(name:string):void{
 const next=groups.find(group=>group.name.toLowerCase()===name);
 if(!next)return;
 if(active===next)return;
 active?.stop();next.start(name!=="jump"&&name!=="land",name==="jump"?2.75:1);active=next;
}
function setView(view:string):void{
 currentView=view;
 viewButtons.forEach(button=>button.classList.toggle("selected",button.dataset.view===view));
 camera.alpha=view==="profile"?Math.PI/2:0;
 camera.beta=view==="body"?Math.PI/2.08:Math.PI/2.02;
 camera.radius=view==="face"?1.12:view==="profile"?3.8:4.25;
 camera.target=new Vector3(0,view==="face"?1.59:.92,0);
}
async function changeHairStyle(file:string):Promise<void>{
 if(!modelRoot||!activeSkeleton)return;
 const imported=await SceneLoader.ImportMeshAsync("",new URL("./assets/characters/",import.meta.url).href,file,scene);
 const rig=imported.skeletons.find(item=>item.bones.length===activeSkeleton.bones.length);
 if(!rig||rig.bones.some((bone:any,index:number)=>bone.name!==activeSkeleton.bones[index].name))throw new Error("Selected hairstyle is incompatible with the character rig.");
 const nextMeshes=imported.meshes.filter(mesh=>mesh.getTotalVertices()>0);
 if(!nextMeshes.length)throw new Error("Selected hairstyle contains no render mesh.");
 for(const mesh of nextMeshes){if(!mesh.skeleton)throw new Error("Selected hairstyle is not skinned.");mesh.skeleton=activeSkeleton;}
 const nextRoots=[...imported.meshes,...imported.transformNodes].filter(node=>!node.parent);
 for(const root of nextRoots)root.parent=modelRoot;
 for(const root of hairRoots)root.dispose(false,true);
 hairRoots=nextRoots;hairMeshes=nextMeshes;applyAppearance();
}
function attachRoots(result:{meshes:any[];transformNodes:any[]},parent:TransformNode):void{
 const roots=[...result.meshes,...result.transformNodes].filter(node=>!node.parent);
 for(const root of new Set(roots))root.parent=parent;
}
function cloneMaterial(mesh:any):any{
 if(!mesh.material)return null;
 const existing=originalMaterials.get(mesh);
 if(existing)return existing;
 const clone=mesh.material.clone(mesh.material.name+"-"+mesh.name+"-custom");
 if(!clone)return null;
 originalMaterials.set(mesh,clone);
 mesh.material=clone;
 return clone;
}
function recolor(meshes:any[],hex:string,kind:"skin"|"hair"):void{
 const color=Color3.FromHexString(hex);
 for(const mesh of meshes){
  const material=cloneMaterial(mesh);
  if(!material)continue;
  const materialName=String(material.name??"").toLowerCase();
  const likelyTarget=kind==="skin"?/skin|body|face|head/.test(materialName):/hair|brow/.test(materialName);
  if(!likelyTarget)continue;
  if(material instanceof PBRMaterial)material.albedoColor=color;
  else if(material instanceof StandardMaterial)material.diffuseColor=color;
 }
}
const defaultMorphs:Record<string,number>={weight_min:0.55,muscle_max:0.38,proportions_ideal:0.35,face_jaw_width_incr:0.38,face_chin_incr:0.28,face_cheekbones_incr:0.32};
function applyMorphs():void{
 const targets=[...Object.entries(defaultMorphs).map(([name,value])=>({name,value})),...morphControls.map(control=>({name:control.dataset.morph??"",value:Number(control.value)}))];
 for(const mesh of morphMeshes){
  const manager=mesh.morphTargetManager;
  if(!manager)continue;
  const byName=new Map<string,any>();
  for(let i=0;i<manager.numTargets;i++){const target=manager.getTarget(i);byName.set(String(target.name),target);}
  for(const item of targets){
   const neg=byName.get(item.name+"_decr"),pos=byName.get(item.name+"_incr");
   if(neg)neg.influence=item.value<0?-item.value:0;
   if(pos)pos.influence=item.value>0?item.value:0;
  }
 }
}
function applyAppearance():void{
 recolor(bodyMeshes,skinSelect.value,"skin");
 recolor(hairMeshes,hairSelect.value,"hair");
 applyMorphs();
 const scale=Number(heightInput.value)/100;
 if(modelRoot)modelRoot.scaling.set(scale,scale,scale);
 heightValue.value=heightInput.value+"%";
 heightValue.textContent=heightInput.value+"%";
}
async function boot():Promise<void>{
 state.textContent="Loading body and rig…";
 const rootNode=new TransformNode("customizable-traveler-root",scene);modelRoot=rootNode;
 const root=new URL("./assets/characters/",import.meta.url).href;
 const body=await SceneLoader.ImportMeshAsync("",root,"traveler_body.glb",scene);
 const skeleton=body.skeletons.find(item=>item.bones.length===53);
 if(!skeleton)throw new Error("Traveler body does not contain the expected 53-bone rig.");
 activeSkeleton=skeleton;
 const boneNames=skeleton.bones.map(bone=>bone.name);
 attachRoots(body,rootNode);bodyMeshes=body.meshes.filter(mesh=>mesh.getTotalVertices()>0);morphMeshes=[...bodyMeshes];
 groups=body.animationGroups;
 for(const required of ["idle","walk","run","jump","fall","land"])if(!groups.some(group=>group.name.toLowerCase()===required))throw new Error("Missing animation clip: "+required);
 for(const group of groups)for(const targeted of group.targetedAnimations){targeted.animation.enableBlending=true;targeted.animation.blendingSpeed=.08;}
 const parts:[string,string][]=[["traveler_hair.glb","hair"],["traveler_tshirt.glb","shirt"],["traveler_shorts.glb","shorts"],["traveler_shoes.glb","shoes"]];
 for(const [file,label] of parts){
  state.textContent="Loading "+label+"…";
  const imported=await SceneLoader.ImportMeshAsync("",root,file,scene);
  const rig=imported.skeletons.find(item=>item.bones.length===boneNames.length);
  if(!rig||rig.bones.some((bone,index)=>bone.name!==boneNames[index]))throw new Error("The "+label+" asset does not match the body skeleton.");
  let count=0;
  for(const mesh of imported.meshes){if(mesh.getTotalVertices()===0)continue;if(!mesh.skeleton)throw new Error("Unskinned "+label+" mesh: "+mesh.name);mesh.skeleton=skeleton;count++;}
  if(!count)throw new Error("No render meshes found for "+label+".");
  attachRoots(imported,rootNode);morphMeshes.push(...imported.meshes.filter(mesh=>mesh.getTotalVertices()>0));
  if(label==="hair"){hairMeshes=imported.meshes.filter(mesh=>mesh.getTotalVertices()>0);hairRoots=[...imported.meshes,...imported.transformNodes].filter(node=>node.parent===rootNode);}
 }
 applyAppearance();play("idle");setView("face");state.textContent="Model ready · appearance controls active";
}
viewButtons.forEach(button=>button.addEventListener("click",()=>setView(button.dataset.view??"face")));
animationSelect.addEventListener("change",()=>play(animationSelect.value));
skinSelect.addEventListener("change",applyAppearance);hairSelect.addEventListener("change",applyAppearance);heightInput.addEventListener("input",applyAppearance);
morphControls.forEach(control=>control.addEventListener("input",applyMorphs));
hairStyleSelect.addEventListener("change",()=>{const file=hairStyleSelect.value==="short04"?"traveler_hair_short04.glb":"traveler_hair.glb";changeHairStyle(file).catch(reason=>{errorBox.textContent=reason instanceof Error?reason.message:String(reason);errorBox.hidden=false;});});
document.getElementById("reset-view")?.addEventListener("click",()=>{skinSelect.selectedIndex=2;hairSelect.selectedIndex=1;hairStyleSelect.value="short02";morphControls.forEach(control=>control.value=control.defaultValue);heightInput.value="100";applyAppearance();setView("face");if(hairMeshes.length&&hairStyleSelect.value==="short02")changeHairStyle("traveler_hair.glb").catch(()=>{});});
let pointers=new Map<number,{x:number;y:number}>();let pinch=0;
canvas.addEventListener("pointerdown",event=>{canvas.setPointerCapture(event.pointerId);pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});if(pointers.size===2)pinch=Math.hypot([...pointers.values()][0].x-[...pointers.values()][1].x,[...pointers.values()][0].y-[...pointers.values()][1].y);});
canvas.addEventListener("pointermove",event=>{
 const previous=pointers.get(event.pointerId);if(!previous)return;
 const dx=event.clientX-previous.x,dy=event.clientY-previous.y;pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
 if(pointers.size>=2){const points=[...pointers.values()];const distance=Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y);if(pinch>0)camera.radius=Math.max(camera.lowerRadiusLimit??.48,Math.min(camera.upperRadiusLimit??8,camera.radius-(distance-pinch)*.018));pinch=distance;}
 else {camera.alpha-=dx*.006;camera.beta=Math.max(.12,Math.min(Math.PI-.12,camera.beta+dy*.004));}
});
const release=(event:PointerEvent)=>{pointers.delete(event.pointerId);pinch=0;};canvas.addEventListener("pointerup",release);canvas.addEventListener("pointercancel",release);canvas.addEventListener("lostpointercapture",release);
canvas.addEventListener("wheel",event=>{event.preventDefault();camera.radius=Math.max(camera.lowerRadiusLimit??.48,Math.min(camera.upperRadiusLimit??8,camera.radius+event.deltaY*.008));},{passive:false});
window.addEventListener("resize",()=>engine.resize());
boot().catch(reason=>{const message=reason instanceof Error?reason.message:String(reason);state.textContent="Model failed to load";errorBox.textContent=message;errorBox.hidden=false;});
engine.runRenderLoop(()=>scene.render());
