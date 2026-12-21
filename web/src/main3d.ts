import {
  Color3,
  Color4,
  DirectionalLight,
  Engine,
  FreeCamera,
  HemisphericLight,
  Mesh,
  MeshBuilder,
  PBRMaterial,
  PointLight,
  Scene,
  ShadowGenerator,
  StandardMaterial,
  TransformNode,
  Vector3
} from "@babylonjs/core";
import createWildRuneModule from "./wildrune.js";

type WildRuneModule = Awaited<ReturnType<typeof createWildRuneModule>>;

const SAVE_KEY = "wildrune.grove.save.v1";
const canvas = document.querySelector<HTMLCanvasElement>("#game-canvas");
if (!canvas) throw new Error("Missing game canvas.");

const ui = {
  state: required<HTMLElement>("runtime-state"),
  wood: required<HTMLElement>("wood-count"),
  stone: required<HTMLElement>("stone-count"),
  objective: required<HTMLElement>("objective-title"),
  objectiveCopy: required<HTMLElement>("objective-copy"),
  interact: required<HTMLButtonElement>("interact-button"),
  pause: required<HTMLButtonElement>("pause-button"),
  pauseLayer: required<HTMLElement>("pause-layer"),
  resume: required<HTMLButtonElement>("resume-button"),
  restart: required<HTMLButtonElement>("restart-button"),
  reset: required<HTMLButtonElement>("reset-button"),
  jump: required<HTMLButtonElement>("jump-button"),
  sprint: required<HTMLButtonElement>("sprint-button"),
  puzzle: required<HTMLElement>("puzzle-layer"),
  glyphStatus: required<HTMLElement>("glyph-status"),
  message: required<HTMLElement>("status-message"),
  fps: required<HTMLElement>("fps-readout"),
  joystick: required<HTMLElement>("joystick"),
  knob: required<HTMLElement>("joystick-knob")
};

function required<T extends HTMLElement>(id: string): T {
  const item = document.getElementById(id);
  if (!item) throw new Error("Missing UI element: " + id);
  return item as T;
}

function showMessage(message: string): void {
  ui.message.textContent = message;
  ui.message.classList.add("visible");
  window.setTimeout(() => ui.message.classList.remove("visible"), 2400);
}

async function boot(): Promise<void> {
  ui.state.textContent = "Loading 3D world…";
  const game = await createWildRuneModule({
    locateFile: (path) => new URL(path, import.meta.url).href
  });

  const engine = new Engine(canvas, true, {
    preserveDrawingBuffer: false,
    stencil: true,
    antialias: true,
    adaptToDeviceRatio: true,
    powerPreference: "high-performance"
  });
  engine.setHardwareScalingLevel(Math.max(1, window.devicePixelRatio / 1.35));

  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.56, 0.69, 0.65, 1);
  scene.fogMode = Scene.FOGMODE_EXP2;
  scene.fogColor = new Color3(0.56, 0.69, 0.65);
  scene.fogDensity = 0.012;
  scene.collisionsEnabled = false;

  const hemi = new HemisphericLight("forest ambient", new Vector3(0, 1, 0), scene);
  hemi.intensity = 0.88;
  hemi.groundColor = new Color3(0.22, 0.28, 0.22);

  const sun = new DirectionalLight("late afternoon sun", new Vector3(-0.55, -1, 0.35), scene);
  sun.position = new Vector3(10, 18, -8);
  sun.intensity = 1.05;
  const shadows = new ShadowGenerator(768, sun);
  shadows.useBlurExponentialShadowMap = true;
  shadows.blurKernel = 12;

  function material(name: string, color: Color3, roughness = 0.92): PBRMaterial {
    const mat = new PBRMaterial(name, scene);
    mat.albedoColor = color;
    mat.roughness = roughness;
    mat.metallic = 0;
    return mat;
  }

  const groundMat = material("deep moss earth", new Color3(0.20, 0.29, 0.22));
  const pathMat = material("worn forest path", new Color3(0.43, 0.38, 0.27));
  const barkMat = material("warm tree bark", new Color3(0.25, 0.16, 0.10));
  const leafMats = [
    material("fern canopy", new Color3(0.16, 0.31, 0.19)),
    material("deep canopy", new Color3(0.11, 0.25, 0.17)),
    material("sunlit canopy", new Color3(0.27, 0.39, 0.22))
  ];
  const stoneMat = material("weathered stone", new Color3(0.39, 0.43, 0.39));
  const goldMat = material("rune gold", new Color3(0.66, 0.52, 0.27), 0.55);
  const runeGlow = new StandardMaterial("rune glow", scene);
  runeGlow.diffuseColor = new Color3(0.20, 0.68, 0.58);
  runeGlow.emissiveColor = new Color3(0.12, 0.65, 0.52);

  const ground = MeshBuilder.CreateGround("grove terrain", {
    width: 24,
    height: 24,
    subdivisions: 40
  }, scene);
  ground.material = groundMat;
  ground.receiveShadows = true;

  const pathPoints = [
    new Vector3(-8, 0.025, 6), new Vector3(-6, 0.025, 5),
    new Vector3(-4, 0.025, 4), new Vector3(-2, 0.025, 2.7),
    new Vector3(0, 0.025, 1.4), new Vector3(2, 0.025, 0.2),
    new Vector3(4.5, 0.025, -0.5), new Vector3(6.2, 0.025, -1.7),
    new Vector3(8, 0.025, -3)
  ];
  const path = MeshBuilder.CreateTube("winding trail", {
    path: pathPoints,
    radius: 0.72,
    tessellation: 8,
    cap: Mesh.CAP_ALL
  }, scene);
  path.scaling.y = 0.025;
  path.material = pathMat;

  const trunkBase = MeshBuilder.CreateCylinder("tree trunk source", {
    height: 2.2, diameterTop: 0.22, diameterBottom: 0.58, tessellation: 7
  }, scene);
  trunkBase.material = barkMat;
  trunkBase.position.y = -30;
  const canopyBases = leafMats.map((mat, index) => {
    const mesh = MeshBuilder.CreateSphere("canopy source " + index, {
      diameter: 2.5 + index * 0.15, segments: 7
    }, scene);
    mesh.material = mat;
    mesh.position.y = -30;
    return mesh;
  });

  const obstacles: Array<{x:number; z:number; radius:number}> = [];
  const treeSpots = [
    [-10,-8],[-8,-3],[-10,1],[-7,10],[-4,9],[-1,10],[2,9],[5,9],[9,8],
    [10,4],[9,1],[10,-7],[6,-9],[2,-8],[-3,-7],[-9,-10],[-5,-2],[7,5],
    [-1,5],[3,6],[-10,6],[10,-10],[5,-5],[-6,1],[0,-10],[8,-5]
  ];
  treeSpots.forEach(([x,z], index) => {
    const trunk = trunkBase.createInstance("tree trunk " + index);
    trunk.position.set(x, 1.1, z);
    trunk.scaling.set(0.82 + (index % 3) * 0.12, 0.85 + (index % 4) * 0.12, 0.82 + (index % 2) * 0.16);
    const canopy = canopyBases[index % canopyBases.length].createInstance("tree crown " + index);
    canopy.position.set(x, 2.65 + (index % 3) * 0.16, z);
    canopy.scaling.set(1.05 + (index % 2) * 0.18, 0.95 + (index % 3) * 0.12, 1.05);
    obstacles.push({x, z, radius:0.58});
  });

  const rockBase = MeshBuilder.CreateIcoSphere("rock source", { radius:0.55, subdivisions:1 }, scene);
  rockBase.material = stoneMat;
  rockBase.position.y = -30;
  const rockSpots = [[-6,3],[-2,7],[2,7],[6,3],[-9,-5],[8,6],[4,-8],[-5,-9],[9,-2]];
  rockSpots.forEach(([x,z], index) => {
    const rock = rockBase.createInstance("mossy rock " + index);
    rock.position.set(x, 0.24, z);
    rock.scaling.set(1.1 + (index % 3) * 0.25, 0.55 + (index % 2) * 0.2, 0.85);
    rock.rotation.y = index * 0.73;
    obstacles.push({x, z, radius:0.62});
  });

  // Small fern clusters use shared source meshes and instances to keep the scene light.
  const fernMat = material("fern green", new Color3(0.30, 0.43, 0.25));
  const fernBase = MeshBuilder.CreateCylinder("fern blade source", {
    height:0.72, diameterTop:0.015, diameterBottom:0.10, tessellation:5
  }, scene);
  fernBase.material = fernMat;
  fernBase.position.y = -30;
  for (let i = 0; i < 72; i++) {
    const angle = i * 2.399;
    const radius = 3.5 + (i % 7) * 0.85;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (Math.abs(x) < 2.2 && z > -4 && z < 6) continue;
    const fern = fernBase.createInstance("fern " + i);
    fern.position.set(x, 0.34, z);
    fern.rotation.z = (i % 5) * 0.13;
    fern.rotation.y = angle;
  }

  function box(name: string, size: Vector3, position: Vector3, mat: PBRMaterial): Mesh {
    const mesh = MeshBuilder.CreateBox(name, {width:size.x,height:size.y,depth:size.z}, scene);
    mesh.position.copyFrom(position);
    mesh.material = mat;
    mesh.receiveShadows = true;
    return mesh;
  }

  // Ruined stones frame the old altar.
  box("broken altar left", new Vector3(0.55,2.3,0.65), new Vector3(7.1,1.15,-3.5), stoneMat);
  box("broken altar right", new Vector3(0.55,1.8,0.65), new Vector3(8.9,0.9,-3.5), stoneMat);
  const runeBase = MeshBuilder.CreateCylinder("ancient runestone", {
    height:2.65, diameterTop:0.78, diameterBottom:1.0, tessellation:6
  }, scene);
  runeBase.position.set(8,1.3,-3);
  runeBase.material = stoneMat;
  runeBase.receiveShadows = true;
  const runeFace = box("rune inscription", new Vector3(0.09,1.25,0.12), new Vector3(8,1.5,-2.48), runeGlow);
  runeFace.rotation.z = 0.35;
  const runeLight = new PointLight("runestone light", new Vector3(8,2.1,-2.3), scene);
  runeLight.diffuse = new Color3(0.24,0.85,0.68);
  runeLight.intensity = 0.75;
  runeLight.range = 7;

  // The glyph console is a distinct, readable landmark.
  const consoleBase = MeshBuilder.CreateBox("glyph console", {width:1.25,height:0.5,depth:0.9}, scene);
  consoleBase.position.set(4.5,0.28,-0.5);
  consoleBase.material = stoneMat;
  const glyphPlate = MeshBuilder.CreateBox("glyph plate", {width:0.72,height:0.06,depth:0.56}, scene);
  glyphPlate.position.set(4.5,0.58,-0.5);
  glyphPlate.material = goldMat;

  const resourceMeshes = new Map<number, Mesh>();
  const woodMesh = MeshBuilder.CreateCylinder("fallen wood", {
    height:1.25, diameter:0.34, tessellation:7
  }, scene);
  woodMesh.rotation.z = Math.PI / 2;
  woodMesh.position.set(-4.5,0.18,5.5);
  woodMesh.material = barkMat;
  resourceMeshes.set(1, woodMesh);

  [[-1.5,2.5],[1.5,0.5]].forEach(([x,z], index) => {
    const stone = MeshBuilder.CreateIcoSphere("gather stone " + index, {radius:0.42,subdivisions:1},scene);
    stone.position.set(x,0.32,z);
    stone.scaling.set(1.2,0.8,1);
    stone.material = stoneMat;
    resourceMeshes.set(index + 2, stone);
  });

  const spiritMat = new StandardMaterial("woodland spirit glow", scene);
  spiritMat.diffuseColor = new Color3(0.65,0.9,0.78);
  spiritMat.emissiveColor = new Color3(0.22,0.7,0.52);
  spiritMat.alpha = 0.82;
  const spirit = MeshBuilder.CreateSphere("woodland spirit", {diameter:0.72,segments:10},scene);
  spirit.position.set(0,1.4,7);
  spirit.material = spiritMat;
  const spiritLight = new PointLight("spirit soft light", spirit.position.clone(), scene);
  spiritLight.diffuse = new Color3(0.32,0.85,0.65);
  spiritLight.intensity = 0.35;
  spiritLight.range = 3;

  // A small procedural traveler keeps the first build independent of unlicensed external models.
  const player = new TransformNode("traveler root", scene);
  const tunicMat = material("traveler forest tunic", new Color3(0.31,0.36,0.27));
  const clothMat = material("traveler leather", new Color3(0.25,0.17,0.11));
  const skinMat = material("traveler skin", new Color3(0.69,0.48,0.34));
  const bootMat = material("traveler boots", new Color3(0.16,0.13,0.10));
  function part(name:string, mesh:Mesh, pos:Vector3, mat:PBRMaterial):Mesh {
    mesh.name = name;
    mesh.parent = player;
    mesh.position.copyFrom(pos);
    mesh.material = mat;
    shadows.addShadowCaster(mesh);
    return mesh;
  }
  const torso = part("traveler torso",
    MeshBuilder.CreateCapsule("torso", {height:1.15,radius:0.34},scene),
    new Vector3(0,1.15,0),tunicMat);
  const head = part("traveler head",
    MeshBuilder.CreateSphere("head", {diameter:0.48,segments:10},scene),
    new Vector3(0,1.95,0.02),skinMat);
  const hair = part("traveler hair",
    MeshBuilder.CreateSphere("hair", {diameter:0.5,segments:8},scene),
    new Vector3(0,2.08,0.015),clothMat);
  hair.scaling.y = 0.52;
  const pack = part("traveler pack",
    MeshBuilder.CreateBox("pack", {width:0.48,height:0.58,depth:0.24},scene),
    new Vector3(0,1.35,-0.3),clothMat);
  const leftArm = part("left arm",
    MeshBuilder.CreateCapsule("left arm", {height:0.78,radius:0.13},scene),
    new Vector3(-0.42,1.28,0),tunicMat);
  const rightArm = part("right arm",
    MeshBuilder.CreateCapsule("right arm", {height:0.78,radius:0.13},scene),
    new Vector3(0.42,1.28,0),tunicMat);
  const leftLeg = part("left leg",
    MeshBuilder.CreateCapsule("left leg", {height:0.72,radius:0.15},scene),
    new Vector3(-0.19,0.52,0),bootMat);
  const rightLeg = part("right leg",
    MeshBuilder.CreateCapsule("right leg", {height:0.72,radius:0.15},scene),
    new Vector3(0.19,0.52,0),bootMat);
  void torso; void head; void pack;

  const camera = new FreeCamera("third person follow camera", new Vector3(0,4,-7), scene);
  camera.fov = 0.82;
  camera.minZ = 0.1;
  camera.maxZ = 100;
  camera.inputs.clear();
  camera.setTarget(new Vector3(0,1,0));
  scene.activeCamera = camera;

  let cameraYaw = 0;
  let cameraPitch = 0.18;
  const cameraDistance = 6.4;
  let stickX = 0;
  let stickY = 0;
  let sprinting = false;
  let paused = false;
  let jumpVelocity = 0;
  let jumpHeight = 0;
  let activeTarget = 0;
  let previousTime = 0;
  let hudElapsed = 0;
  let frameCount = 0;
  let fpsTimer = 0;

  function save(): void {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        version:1,
        playerX:game._wr_player_x(), playerZ:game._wr_player_z(),
        wood:game._wr_wood(), stone:game._wr_stone(),
        collectedMask:game._wr_collected_mask(),
        puzzleStarted:game._wr_puzzle_started()===1,
        puzzleStep:game._wr_puzzle_step(),
        puzzleSolved:game._wr_puzzle_solved()===1,
        runestoneRestored:game._wr_runestone_restored()===1
      }));
    } catch {
      showMessage("Local saving is unavailable in this browser session.");
    }
  }

  function load(): void {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw) as Record<string, unknown>;
      const nums = [data.playerX,data.playerZ,data.wood,data.stone,data.collectedMask,data.puzzleStep];
      if (data.version !== 1 || !nums.every(v=>typeof v==="number" && Number.isFinite(v)) ||
          typeof data.puzzleStarted!=="boolean" || typeof data.puzzleSolved!=="boolean" ||
          typeof data.runestoneRestored!=="boolean") return;
      game._wr_load_state(
        data.playerX as number,data.playerZ as number,data.wood as number,data.stone as number,
        data.collectedMask as number,data.puzzleStarted?1:0,data.puzzleStep as number,
        data.puzzleSolved?1:0,data.runestoneRestored?1:0
      );
    } catch {
      showMessage("A saved grove could not be loaded. A fresh grove is ready.");
    }
  }
  load();

  function canMoveTo(x:number,z:number):boolean {
    if (x < -10 || x > 10 || z < -10 || z > 10) return false;
    return !obstacles.some(o => {
      const dx=x-o.x, dz=z-o.z;
      return dx*dx+dz*dz < o.radius*o.radius;
    });
  }

  function updateHud():void {
    ui.wood.textContent = String(game._wr_wood());
    ui.stone.textContent = String(game._wr_stone());
    const restored = game._wr_runestone_restored()===1;
    const solved = game._wr_puzzle_solved()===1;
    ui.objective.textContent = restored ? "The grove remembers its light." :
      solved ? "The glyphs have answered." : "A quiet light waits beyond the trees.";
    ui.objectiveCopy.textContent = restored ?
      "The ancient runestone is awake. The first path through the Veiled Grove is restored." :
      "Gather one wood and two stones. Read the glyph console, then restore the runestone.";
    const targets = [1,2,3,4,5];
    activeTarget = targets.find(id=>game._wr_can_interact(id)===1) ?? 0;
    ui.interact.hidden = activeTarget===0 || paused;
    ui.interact.textContent = activeTarget<=3 ? "Gather" : activeTarget===4 ? "Read glyphs" : "Restore runestone";
    ui.state.textContent = paused ? "Paused" : "3D world running";
    resourceMeshes.forEach((mesh,id)=>mesh.setEnabled((game._wr_collected_mask() & (1<<(id-1)))===0));
    if (restored) {
      runeGlow.emissiveColor = new Color3(0.25,0.95,0.72);
      runeLight.intensity = 1.2;
    }
    ui.puzzle.hidden = game._wr_puzzle_started()!==1 || solved || paused;
  }

  function interact():void {
    if (!activeTarget || paused) return;
    const result = game._wr_interact(activeTarget);
    const messages:Record<number,string> = {
      1:"Gathered. Added to your pack.",
      2:"The console opens. Choose the glyphs in the correct order.",
      3:"The runestone is restored. The grove begins to awaken.",
      5:"Move closer to the marked place.",
      6:"Solve the glyph sequence first.",
      7:"You still need more gathered materials.",
      8:"This resource has already been collected."
    };
    showMessage(messages[result] ?? "Nothing happens.");
    if (result===2) ui.puzzle.hidden=false;
    if (result===3) {
      runeBase.scaling.y=1.04;
      showMessage("The runestone is restored. The grove has changed.");
    }
    updateHud();
    save();
  }

  function activateGlyph(value:number):void {
    const result = game._wr_activate_glyph(value);
    ui.glyphStatus.textContent = result===2 ? "Sequence complete." :
      result===3 ? "Not quite. Try the sequence again." :
      "Glyph " + (game._wr_puzzle_step()+1) + " of 3";
    if (result===2) showMessage("The glyph sequence is complete.");
    updateHud();
    save();
  }

  function setPaused(value:boolean):void {
    paused=value;
    ui.pauseLayer.hidden=!paused;
    ui.pause.textContent=paused?"Resume":"Pause";
    if (paused) { stickX=0;stickY=0;sprinting=false;ui.knob.style.transform="translate(0,0)";save(); }
    updateHud();
  }

  ui.interact.addEventListener("click",interact);
  ui.pause.addEventListener("click",()=>setPaused(!paused));
  ui.resume.addEventListener("click",()=>setPaused(false));
  ui.restart.addEventListener("click",()=>{game._wr_reset();localStorage.removeItem(SAVE_KEY);setPaused(false);ui.puzzle.hidden=true;updateHud();showMessage("The grove has been reset.");});
  ui.reset.addEventListener("click",()=>{game._wr_reset();localStorage.removeItem(SAVE_KEY);setPaused(false);ui.puzzle.hidden=true;updateHud();showMessage("A new journey begins.");});
  document.querySelectorAll<HTMLButtonElement>("[data-glyph]").forEach(button=>{
    button.addEventListener("click",()=>activateGlyph(Number(button.dataset.glyph)));
  });

  let joystickPointer=-1;
  function updateStick(event:PointerEvent):void {
    const rect=ui.joystick.getBoundingClientRect();
    const dx=event.clientX-(rect.left+rect.width/2);
    const dy=event.clientY-(rect.top+rect.height/2);
    const max=rect.width*0.34;
    const length=Math.hypot(dx,dy);
    const scale=length>max?max/length:1;
    const x=dx*scale, y=dy*scale;
    stickX=x/max;
    stickY=y/max;
    if (Math.hypot(stickX,stickY)<0.12) {stickX=0;stickY=0;}
    ui.knob.style.transform="translate("+x+"px,"+y+"px)";
  }
  ui.joystick.addEventListener("pointerdown",event=>{
    if(paused)return;
    joystickPointer=event.pointerId;
    ui.joystick.setPointerCapture(event.pointerId);
    updateStick(event);
  });
  ui.joystick.addEventListener("pointermove",event=>{if(event.pointerId===joystickPointer)updateStick(event);});
  const releaseStick=()=>{joystickPointer=-1;stickX=0;stickY=0;ui.knob.style.transform="translate(0,0)";};
  ui.joystick.addEventListener("pointerup",releaseStick);
  ui.joystick.addEventListener("pointercancel",releaseStick);
  ui.joystick.addEventListener("lostpointercapture",releaseStick);

  let cameraPointer=-1;
  let lastPointerX=0;
  let lastPointerY=0;
  canvas.addEventListener("pointerdown",event=>{
    if(event.pointerType==="mouse" && event.button!==0)return;
    if(cameraPointer!==-1)return;
    cameraPointer=event.pointerId;
    lastPointerX=event.clientX;
    lastPointerY=event.clientY;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove",event=>{
    if(event.pointerId!==cameraPointer || paused)return;
    const dx=event.clientX-lastPointerX;
    const dy=event.clientY-lastPointerY;
    lastPointerX=event.clientX;
    lastPointerY=event.clientY;
    cameraYaw-=dx*0.006;
    cameraPitch=Math.max(-0.05,Math.min(0.55,cameraPitch+dy*0.003));
  });
  const releaseCamera=()=>{cameraPointer=-1;};
  canvas.addEventListener("pointerup",releaseCamera);
  canvas.addEventListener("pointercancel",releaseCamera);
  canvas.addEventListener("lostpointercapture",releaseCamera);

  ui.sprint.addEventListener("pointerdown",event=>{event.preventDefault();ui.sprint.setPointerCapture(event.pointerId);sprinting=true;ui.sprint.classList.add("active");});
  const stopSprint=()=>{sprinting=false;ui.sprint.classList.remove("active");};
  ui.sprint.addEventListener("pointerup",stopSprint);
  ui.sprint.addEventListener("pointercancel",stopSprint);
  ui.sprint.addEventListener("lostpointercapture",stopSprint);
  ui.jump.addEventListener("click",()=>{if(!paused&&jumpHeight<=0.02)jumpVelocity=5.1;});

  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){save();setPaused(true);}
  });

  const playerPosition=new Vector3(-8,0,6);
  player.position.copyFrom(playerPosition);
  shadows.addShadowCaster(runeBase);
  shadows.addShadowCaster(woodMesh);
  shadows.addShadowCaster(spirit);
  scene.onBeforeRenderObservable.add(()=>{
    const now=performance.now();
    const dt=previousTime===0?0:Math.min((now-previousTime)/1000,0.05);
    previousTime=now;
    if(!paused && dt>0){
      const forward=new Vector3(Math.sin(cameraYaw),0,Math.cos(cameraYaw));
      const right=new Vector3(Math.cos(cameraYaw),0,-Math.sin(cameraYaw));
      const desired=right.scale(stickX).add(forward.scale(-stickY));
      if(desired.lengthSquared()>0.015){
        desired.normalize();
        const speedFactor=sprinting?1.45:1;
        const nextX=game._wr_player_x()+desired.x*3.6*dt*speedFactor;
        const nextZ=game._wr_player_z()+desired.z*3.6*dt*speedFactor;
        if(canMoveTo(nextX,nextZ)){
          game._wr_move(desired.x,desired.z,dt*speedFactor);
          player.rotation.y=Math.atan2(desired.x,desired.z);
        }
      }
      game._wr_update(dt);
      if(jumpHeight>0 || jumpVelocity>0){
        jumpVelocity-=13.5*dt;
        jumpHeight=Math.max(0,jumpHeight+jumpVelocity*dt);
        if(jumpHeight===0)jumpVelocity=0;
      }
      const x=game._wr_player_x(),z=game._wr_player_z();
      player.position.set(x,jumpHeight,z);
      const moving=desired.lengthSquared()>0.015;
      const swing=moving?Math.sin(now*0.012*(sprinting?1.45:1))*0.48:0;
      leftLeg.rotation.x=swing;
      rightLeg.rotation.x=-swing;
      leftArm.rotation.x=-swing*0.65;
      rightArm.rotation.x=swing*0.65;
      spirit.position.set(game._wr_wisp_x(),1.35+Math.sin(now*0.0018)*0.16,game._wr_wisp_z());
      spiritLight.position.copyFrom(spirit.position);
      spirit.rotation.y+=dt*0.7;
      runeLight.intensity=0.7+Math.sin(now*0.002)*0.12+(game._wr_runestone_restored()?0.35:0);
      hudElapsed+=dt;
      if(hudElapsed>=0.15){updateHud();hudElapsed=0;}
    }
    const target=new Vector3(player.position.x,player.position.y+1.15,player.position.z);
    const offset=new Vector3(-Math.sin(cameraYaw)*cameraDistance,2.6+cameraPitch*3,-Math.cos(cameraYaw)*cameraDistance);
    const desiredCamera=target.add(offset);
    camera.position=Vector3.Lerp(camera.position,desiredCamera,Math.min(1,dt*5.5));
    camera.setTarget(target);
    frameCount++;
    fpsTimer+=dt;
    if(fpsTimer>=1){ui.fps.textContent=String(Math.round(frameCount/fpsTimer))+" FPS";frameCount=0;fpsTimer=0;}
  });

  updateHud();
  ui.state.textContent="3D world ready";
  engine.runRenderLoop(()=>scene.render());
  window.addEventListener("resize",()=>engine.resize());
  window.addEventListener("pagehide",save);
  showMessage("Explore the Veiled Grove. Drag the view to look around.");
}

boot().catch(error=>{
  console.error(error);
  ui.state.textContent="World failed to start";
  ui.message.textContent=error instanceof Error?error.message:"Unknown startup error";
  ui.message.classList.add("visible");
});
