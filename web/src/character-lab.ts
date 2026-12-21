import { AnimationGroup, Color3, Color4, DirectionalLight, Engine, HemisphericLight, PBRMaterial, Scene, SceneLoader, Vector3 } from "@babylonjs/core";
import "@babylonjs/loaders/glTF";

const canvas=document.getElementById("lab-canvas") as HTMLCanvasElement;
const state=document.getElementById("load-state") as HTMLElement;
const errorBox=document.getElementById("error") as HTMLElement;
const animationSelect=document.getElementById("animation") as HTMLSelectElement;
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

const camera=new (await import("@babylonjs/core")).ArcRotateCamera("inspection camera",Math.PI,Math.PI/2,1.15,new Vector3(0,1.58,0),scene);
camera.lowerRadiusLimit=.48;camera.upperRadiusLimit=8;camera.wheelPrecision=35;camera.pinchPrecision=55;
camera.panningSensibility=0;camera.inertia=.78;camera.inputs.clear();scene.activeCamera=camera;
let groups:AnimationGroup[]=[];let active:AnimationGroup|null=null;
let currentView="face";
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
async function boot():Promise<void>{
 state.textContent="Loading body and rig…";
 const root=new URL("./assets/characters/",import.meta.url).href;
 const body=await SceneLoader.ImportMeshAsync("",root,"traveler_body.glb",scene);
 const skeleton=body.skeletons.find(item=>item.bones.length===53);
 if(!skeleton)throw new Error("Traveler body does not contain the expected 53-bone rig.");
 const boneNames=skeleton.bones.map(bone=>bone.name);
 const roots=new Set([...body.meshes,...body.transformNodes].filter(node=>!node.parent));
 roots.forEach(node=>{node.parent=null;});
 groups=body.animationGroups;
 for(const required of ["idle","walk","run","jump","fall","land"])if(!groups.some(group=>group.name.toLowerCase()===required))throw new Error("Missing animation clip: "+required);
 for(const group of groups)for(const targeted of group.targetedAnimations){targeted.animation.enableBlending=true;targeted.animation.blendingSpeed=.08;}
 const parts:[string,string][]=[["traveler_hair.glb","hair"],["traveler_coat.glb","coat"],["traveler_pants.glb","trousers"],["traveler_boots.glb","boots"]];
 for(const [file,label] of parts){
  state.textContent="Loading "+label+"…";
  const imported=await SceneLoader.ImportMeshAsync("",root,file,scene);
  const rig=imported.skeletons.find(item=>item.bones.length===boneNames.length);
  if(!rig||rig.bones.some((bone,index)=>bone.name!==boneNames[index]))throw new Error("The "+label+" asset does not match the body skeleton.");
  let count=0;
  for(const mesh of imported.meshes){if(mesh.getTotalVertices()===0)continue;if(!mesh.skeleton)throw new Error("Unskinned "+label+" mesh: "+mesh.name);mesh.skeleton=skeleton;count++;}
  if(!count)throw new Error("No render meshes found for "+label+".");
  for(const node of [...imported.meshes,...imported.transformNodes])if(!node.parent)node.parent=null;
  // Preserve each GLB's authored transforms; the source assets share the same origin and bind pose.
 }
 play("idle");setView("face");state.textContent="Model ready · 53-bone rig";
}
viewButtons.forEach(button=>button.addEventListener("click",()=>setView(button.dataset.view??"face")));
animationSelect.addEventListener("change",()=>play(animationSelect.value));
document.getElementById("reset-view")?.addEventListener("click",()=>setView("face"));
let pointers=new Map<number,{x:number;y:number}>();let pinch=0;
canvas.addEventListener("pointerdown",event=>{canvas.setPointerCapture(event.pointerId);pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});if(pointers.size===2)pinch=Math.hypot([...pointers.values()][0].x-[...pointers.values()][1].x,[...pointers.values()][0].y-[...pointers.values()][1].y);});
canvas.addEventListener("pointermove",event=>{
 const previous=pointers.get(event.pointerId);if(!previous)return;
 const dx=event.clientX-previous.x,dy=event.clientY-previous.y;pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
 if(pointers.size>=2){const points=[...pointers.values()];const distance=Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y);if(pinch>0)camera.radius=Math.max(camera.lowerRadiusLimit??.48,Math.min(camera.upperRadiusLimit??8,camera.radius-(distance-pinch)*.018));pinch=distance;}
 else {camera.alpha-=dx*.006;camera.beta=Math.max(.12,Math.min(Math.PI-.12,camera.beta+dy*.004));}
});
const release=(event:PointerEvent)=>{pointers.delete(event.pointerId);pinch=0;};canvas.addEventListener("pointerup",release);canvas.addEventListener("pointercancel",release);canvas.addEventListener("lostpointercapture",release);\ncanvas.addEventListener("wheel",event=>{event.preventDefault();camera.radius=Math.max(camera.lowerRadiusLimit??.48,Math.min(camera.upperRadiusLimit??8,camera.radius+event.deltaY*.008));},{passive:false});
window.addEventListener("resize",()=>engine.resize());
boot().catch(reason=>{const message=reason instanceof Error?reason.message:String(reason);state.textContent="Model failed to load";errorBox.textContent=message;errorBox.hidden=false;});
engine.runRenderLoop(()=>scene.render());
