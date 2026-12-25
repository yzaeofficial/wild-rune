import {
  Color3,
  Color4,
  Animation,
  AnimationGroup,
  DirectionalLight,
  DynamicTexture,
  Engine,
  FreeCamera,
  HemisphericLight,
  InstancedMesh,
  Mesh,
  MeshBuilder,
  Material,
  MultiMaterial,
  PBRMaterial,
  PointLight,
  Quaternion,
  Scene,
  ShadowGenerator,
  StandardMaterial,
  TransformNode,
  Texture,
  VertexBuffer,
  VertexData,
  Vector3
} from "@babylonjs/core";
import "@babylonjs/loaders/glTF";
import { SceneLoader } from "@babylonjs/core/Loading/sceneLoader";
import createWildRuneModule from "./wildrune.js";
import { createDevCharacter, type DevCharacterController } from "./devCharacter";
import { REGION_BY_ID, REGION_ORDER } from "./regions";
import { WorldRuntime } from "./worldRuntime";
import { RegionSceneManager } from "./regionSceneManager";
import { resolveCameraPosition } from "./cameraCollision";
import { isRegionPositionBlocked } from "./worldCollision";
import { cameraSensitivityMultiplier, keyboardMovementAxes, type CameraSensitivity, type KeyboardLayout } from "./keyboardMovement";
import { normalizeJoystickInput } from "./touchInput";
import { loadWorld, migrateLegacyGroveSave, WORLD_SAVE_KEY, WORLD_SAVE_BACKUP_KEY } from "./worldSave";
import { loadApplicationSave, saveApplicationSave, toWorldSnapshot, APPLICATION_SAVE_KEY, APPLICATION_SAVE_BACKUP_KEY, type ApplicationLoadResult, type ApplicationSavePayload } from "./applicationSave";
import { Inventory, ITEMS, RECIPES, type ItemId } from "./inventory";
import { GUIDE_DIALOGUE, getQuestProgress, loadAcceptedQuests, saveAcceptedQuests } from "./questJournal";
import { applyProgressionReward, QUEST_COMPLETION_REWARD, type ProgressionState } from "./progression";
import { indexOfAppearanceOption } from "./characterAppearance";
import { CreatureSystem, type CreatureKind } from "./creatures";
import { COSMETIC_ITEMS, createDefaultCosmeticSave, equipCosmetic, isValidCosmeticSaveData, purchaseCosmetic, type CosmeticSaveData, type CosmeticSlot } from "./cosmetics";
import { shouldEnableRain } from "./graphics";
import { createCharacterAppearanceTexture } from "./characterTextureVariants";

declare const __WILDRUNE_TEST_BUILD__:boolean;

type WildRuneModule = Awaited<ReturnType<typeof createWildRuneModule>>;

const ITEM_GLYPHS:Readonly<Record<ItemId,string>>={
  wood:"▥",stone:"◆",herb:"✿",
  "herbal-salve":"✚","rune-charm":"◇","carved-totem":"▤",
  "stone-lantern":"▣","wild-dye":"✧","traveler-kit":"⬡"
};

const ACTIVE_REGION = REGION_BY_ID["veiled-grove"];
const LEGACY_SAVE_KEY = "wildrune.grove.save.v1";
const START_AFTER_RELOAD_KEY = "wildrune.start-after-reload.v1";
const SETTINGS_KEY = "wildrune.settings.v1";
const CHARACTER_KEY = "wildrune.character.v1";
const HERB_RESPAWN_KEY = "wildrune.herb-respawn.v1";
const canvas = required<HTMLCanvasElement>("game-canvas");

const ui = {
  state: required<HTMLElement>("runtime-state"),
  loading: required<HTMLElement>("loading-layer"),
  loadingStatus: required<HTMLElement>("loading-status"),
  loadingProgress: required<HTMLElement>("loading-progress"),
  loadingBar: required<HTMLElement>("loading-bar"),

  mainMenu: required<HTMLElement>("main-menu-layer"),
  menuNewGame: required<HTMLButtonElement>("menu-new-game"),
  menuContinue: required<HTMLButtonElement>("menu-continue"),
  menuSettings: required<HTMLButtonElement>("menu-settings"),
  menuCredits: required<HTMLButtonElement>("menu-credits"),
  menuCharacter: required<HTMLButtonElement>("menu-character"),
  characterCreationLayer: required<HTMLElement>("character-creation-layer"),
  creationCharacter: required<HTMLButtonElement>("creation-character-button"),
  creationSkin: required<HTMLButtonElement>("creation-skin-button"),
  creationHair: required<HTMLButtonElement>("creation-hair-button"),
  creationStyle: required<HTMLButtonElement>("creation-style-button"),
  creationDone: required<HTMLButtonElement>("creation-done-button"),

  menuSettingsLayer: required<HTMLElement>("menu-settings-layer"),
  menuCreditsLayer: required<HTMLElement>("menu-credits-layer"),
  creditsList: required<HTMLUListElement>("credits-list"),
  menuGraphics: required<HTMLButtonElement>("menu-graphics-button"),
  menuAudio: required<HTMLButtonElement>("menu-audio-button"),
  menuTextSize: required<HTMLButtonElement>("menu-text-size-button"),
  menuContrast: required<HTMLButtonElement>("menu-contrast-button"),
  menuReducedMotion: required<HTMLButtonElement>("menu-reduced-motion-button"),
  menuCameraSensitivity: required<HTMLButtonElement>("menu-camera-sensitivity-button"),
  menuKeyboardLayout: required<HTMLButtonElement>("menu-keyboard-layout-button"),
  menuDebugOverlay: required<HTMLButtonElement>("menu-debug-overlay-button"),
  menuLightingCycle: required<HTMLButtonElement>("menu-lighting-cycle-button"),
  debugOverlay: required<HTMLButtonElement>("debug-overlay-button"),
  performanceOverlay: required<HTMLElement>("performance-overlay"),
  graphicsRecoveryLayer: required<HTMLElement>("graphics-recovery-layer"),
  graphicsRecoveryButton: required<HTMLButtonElement>("graphics-recovery-button"),
  performanceFps: required<HTMLElement>("performance-fps"),
  performanceP50: required<HTMLElement>("performance-p50"),
  performanceP95: required<HTMLElement>("performance-p95"),
  performanceMemory: required<HTMLElement>("performance-memory"),
  textSize: required<HTMLButtonElement>("text-size-button"),
  contrast: required<HTMLButtonElement>("contrast-button"),
  reducedMotion: required<HTMLButtonElement>("reduced-motion-button"),
  cameraSensitivity: required<HTMLButtonElement>("camera-sensitivity-button"),
  keyboardLayout: required<HTMLButtonElement>("keyboard-layout-button"),

  menuSettingsBack: required<HTMLButtonElement>("menu-settings-back"),
  menuCreditsBack: required<HTMLButtonElement>("menu-credits-back"),

  wood: required<HTMLElement>("wood-count"),
  stone: required<HTMLElement>("stone-count"),
  progressionLevel: required<HTMLElement>("progression-level"),
  progressionCurrency: required<HTMLElement>("progression-currency"),
  objective: required<HTMLElement>("objective-title"),
  objectiveCopy: required<HTMLElement>("objective-copy"),
  objectiveArrow: required<HTMLElement>("objective-compass-arrow"),
  objectiveDistance: required<HTMLElement>("objective-distance"),
  interact: required<HTMLButtonElement>("interact-button"),
  pause: required<HTMLButtonElement>("pause-button"),
  pauseLayer: required<HTMLElement>("pause-layer"),
  resume: required<HTMLButtonElement>("resume-button"),
  manualSave: required<HTMLButtonElement>("manual-save-button"),
  restart: required<HTMLButtonElement>("restart-button"),
  graphics: required<HTMLButtonElement>("graphics-button"),
  audio: required<HTMLButtonElement>("audio-button"),
  inventory: required<HTMLButtonElement>("inventory-button"),
  inventoryLayer: required<HTMLElement>("inventory-layer"),
  closeInventory: required<HTMLButtonElement>("close-inventory-button"),
  inventoryDone: required<HTMLButtonElement>("inventory-done-button"),
  inventoryWood: required<HTMLElement>("inventory-wood-count"),
  inventoryStone: required<HTMLElement>("inventory-stone-count"),
  inventoryHerb: required<HTMLElement>("inventory-herb-count"),
  inventoryGrid: required<HTMLElement>("inventory-grid"),
  inventorySelection: required<HTMLElement>("inventory-selection"),
  inventoryRemove: required<HTMLButtonElement>("inventory-remove-button"),
  inventoryCraft: required<HTMLButtonElement>("inventory-craft-button"),
  inventoryWardrobe:required<HTMLButtonElement>("inventory-wardrobe-button"),
  wardrobePanel:required<HTMLElement>("wardrobe-panel"),
  wardrobeCurrency:required<HTMLElement>("wardrobe-currency"),
  wardrobeItems:required<HTMLElement>("wardrobe-items"),
  wardrobeBack:required<HTMLButtonElement>("wardrobe-back-button"),
  craftingPanel: required<HTMLElement>("crafting-panel"),
  craftingRecipes: required<HTMLElement>("crafting-recipes"),
  craftingBack: required<HTMLButtonElement>("crafting-back-button"),
  inventoryPuzzle: required<HTMLElement>("inventory-puzzle-status"),
  inventoryRunestone: required<HTMLElement>("inventory-runestone-status"),
  questButton: required<HTMLButtonElement>("quest-journal-button"),
  questJournalLayer: required<HTMLElement>("quest-journal-layer"),
  questJournalTitle: required<HTMLElement>("quest-journal-title"),
  questJournalStatus: required<HTMLElement>("quest-journal-status"),
  questJournalList: required<HTMLElement>("quest-journal-list"),
  questJournalClose: required<HTMLButtonElement>("quest-journal-close"),
  guideDialogueLayer: required<HTMLElement>("guide-dialogue-layer"),
  guideDialogueTitle: required<HTMLElement>("guide-dialogue-title"),
  guideDialogueCopy: required<HTMLElement>("guide-dialogue-copy"),
  guideChoiceOne: required<HTMLButtonElement>("guide-choice-one"),
  guideChoiceTwo: required<HTMLButtonElement>("guide-choice-two"),
  guideDialogueClose: required<HTMLButtonElement>("guide-dialogue-close"),
  character: required<HTMLButtonElement>("character-button"),
  skin: required<HTMLButtonElement>("skin-button"),
  hair: required<HTMLButtonElement>("hair-button"),
  hairStyle: required<HTMLButtonElement>("hair-style-button"),
  jump: required<HTMLButtonElement>("jump-button"),
  sprint: required<HTMLButtonElement>("sprint-button"),
  puzzle: required<HTMLElement>("puzzle-layer"),
  glyphStatus: required<HTMLElement>("glyph-status"),
  puzzleTitle: required<HTMLElement>("puzzle-title"),
  puzzleClue: required<HTMLElement>("puzzle-clue"),
  glyphRow: required<HTMLElement>("glyph-row"),
  closePuzzle: required<HTMLButtonElement>("close-puzzle-button"),
  regionTransitionLayer: required<HTMLElement>("region-transition-layer"),
  regionTransitionTitle: required<HTMLElement>("region-transition-title"),
  regionTransitionCopy: required<HTMLElement>("region-transition-copy"),
  regionTransitionContinue: required<HTMLButtonElement>("region-transition-continue"),
  completionLayer: required<HTMLElement>("completion-layer"),
  completionCredits: required<HTMLButtonElement>("completion-credits-button"),
  completionMenu: required<HTMLButtonElement>("completion-menu-button"),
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

function setLoadingStage(message: string, progress: number): void {
  const bounded = Math.max(0, Math.min(100, Math.round(progress)));
  ui.loadingStatus.textContent = message;
  ui.loadingProgress.setAttribute("aria-valuenow", String(bounded));
  ui.loadingBar.style.width = bounded + "%";
}

function showMessage(message: string): void {
  ui.message.textContent = message;
  ui.message.classList.add("visible");
  window.setTimeout(() => ui.message.classList.remove("visible"), 2400);
}

window.addEventListener("error",event=>{
  ui.state.textContent="Runtime error";
  showMessage(event.message || "A runtime error occurred.");
});
window.addEventListener("unhandledrejection",event=>{
  ui.state.textContent="Runtime error";
  const reason=event.reason;
  showMessage(reason instanceof Error ? reason.message : "An asynchronous runtime error occurred.");
});
canvas.addEventListener("webglcontextlost",event=>{
  event.preventDefault();
  ui.state.textContent="Graphics context lost";
  showMessage("Graphics paused. Return to the page to attempt recovery.");
});
canvas.addEventListener("webglcontextrestored",()=>{
  ui.state.textContent="Graphics context restored";
  showMessage("Graphics context restored. Check the scene before continuing.");
});

async function boot(): Promise<void> {
  setLoadingStage("Loading the gameplay core…", 5);
  ui.state.textContent = "Loading 3D world…";
  const game = await createWildRuneModule({
    locateFile: (path) => new URL(path, import.meta.url).href
  });
  const world = new WorldRuntime(game);
  world.reset();
  setLoadingStage("Gameplay core ready. Preparing graphics…", 25);

  const engine = new Engine(canvas, true, {
    preserveDrawingBuffer: false,
    stencil: true,
    antialias: true,
    adaptToDeviceRatio: true,
    powerPreference: "high-performance"
  });
  canvas.tabIndex=0;
  let graphicsContextLost=false;
  canvas.addEventListener("webglcontextlost",event=>{
    event.preventDefault();
    graphicsContextLost=true;
    const saved=save();
    setPaused(true);
    ui.graphicsRecoveryLayer.hidden=false;
    ui.graphicsRecoveryButton.focus();
    showMessage(saved?"Graphics paused. Your journey was saved.":"Graphics paused. The last verified save will be restored.");
  });
  canvas.addEventListener("webglcontextrestored",()=>{
    if(!graphicsContextLost)return;
    showMessage("Graphics restored. Restore the last saved journey to continue.");
    ui.graphicsRecoveryButton.focus();
  });


  const scene = new Scene(engine);
  const regionSceneManager = new RegionSceneManager(scene);
  let activeRegionDefinition = ACTIVE_REGION;
  setLoadingStage("Creating the world scene…", 38);
  scene.clearColor = new Color4(0.12, 0.18, 0.15, 1);
  scene.fogMode = Scene.FOGMODE_EXP2;
  scene.fogColor = new Color3(0.17, 0.23, 0.19);
  scene.fogDensity = 0.0105;
  const groveFogColor=scene.fogColor.clone();
  const groveFogDensity=scene.fogDensity;
  scene.collisionsEnabled = false;
  scene.imageProcessingConfiguration.toneMappingEnabled = true;
  scene.imageProcessingConfiguration.exposure = 1.12;
  scene.imageProcessingConfiguration.contrast = 1.12;

  const hemi = new HemisphericLight("forest ambient", new Vector3(0, 1, 0), scene);
  hemi.intensity = 0.76;
  hemi.groundColor = new Color3(0.15, 0.20, 0.15);

  const sun = new DirectionalLight("late afternoon sun", new Vector3(-0.55, -1, 0.35), scene);
  sun.position = new Vector3(10, 18, -8);
  sun.intensity = 1.2;
  sun.diffuse = new Color3(1, 0.88, 0.72);
  sun.specular = new Color3(0.8, 0.73, 0.58);
  const shadows = new ShadowGenerator(1024, sun);
  shadows.useBlurExponentialShadowMap = true;
  shadows.blurKernel = 16;

  type GraphicsQuality = "low" | "balanced" | "high";
  const graphicsQualities: GraphicsQuality[] = ["low", "balanced", "high"];
  let graphicsQuality: GraphicsQuality = "balanced";
  let lightingCycleEnabled = true;
  let lightingElapsed = 0;
  let activeLightingPreset = -1;
  let audioEnabled = true;
  let textSize: "standard" | "large" = "standard";
  let highContrast = false;
  let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let debugOverlayEnabled = false;
  const cameraSensitivityLevels: CameraSensitivity[] = ["low","standard","high"];
  const keyboardLayouts: KeyboardLayout[] = ["wasd","arrows"];
  let cameraSensitivity: CameraSensitivity = "standard";
  let keyboardLayout: KeyboardLayout = "wasd";

  try {
    const storedSettings = localStorage.getItem(SETTINGS_KEY);
    if (storedSettings) {
      const parsed = JSON.parse(storedSettings) as {version?:unknown;graphics?:unknown;audio?:unknown;textSize?:unknown;highContrast?:unknown;reducedMotion?:unknown;cameraSensitivity?:unknown;keyboardLayout?:unknown;debugOverlay?:unknown;lightingCycle?:unknown};
      if (parsed.version === 1 && graphicsQualities.includes(parsed.graphics as GraphicsQuality)) {
        graphicsQuality = parsed.graphics as GraphicsQuality;
      }
      if (parsed.version === 1 && typeof parsed.audio === "boolean") audioEnabled = parsed.audio;
      if (parsed.version === 1 && (parsed.textSize === "standard" || parsed.textSize === "large")) textSize = parsed.textSize;
      if (parsed.version === 1 && typeof parsed.highContrast === "boolean") highContrast = parsed.highContrast;
      if (parsed.version === 1 && typeof parsed.reducedMotion === "boolean") reducedMotion = parsed.reducedMotion;
      else reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (parsed.version === 1 && cameraSensitivityLevels.includes(parsed.cameraSensitivity as CameraSensitivity)) cameraSensitivity = parsed.cameraSensitivity as CameraSensitivity;
      if (parsed.version === 1 && keyboardLayouts.includes(parsed.keyboardLayout as KeyboardLayout)) keyboardLayout = parsed.keyboardLayout as KeyboardLayout;
      if (parsed.version === 1 && typeof parsed.debugOverlay === "boolean") debugOverlayEnabled = parsed.debugOverlay;
      if (parsed.version === 1 && typeof parsed.lightingCycle === "boolean") lightingCycleEnabled = parsed.lightingCycle;
    }
  } catch {
    // Settings are optional; use the balanced default when storage is unavailable.
  }

  let audioContext: AudioContext | null = null;
  const audioStateBeforeGesture:AudioContextState|"not-created"="not-created";
  let masterAudioGain: GainNode | null = null;
  let footstepBuffer: AudioBuffer | null = null;

  function persistSettings(): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({
        version: 1, graphics: graphicsQuality, audio: audioEnabled, textSize, highContrast, reducedMotion, cameraSensitivity, keyboardLayout, debugOverlay: debugOverlayEnabled, lightingCycle: lightingCycleEnabled
      }));
    } catch {
      // Settings still apply for the current session.
    }
  }

  function applyAccessibilitySettings(): void {
    document.body.classList.toggle("large-text", textSize === "large");
    document.body.classList.toggle("high-contrast", highContrast);
    document.body.classList.toggle("reduced-motion", reducedMotion);
    const sizeLabel = "Text size: " + (textSize === "large" ? "Large" : "Standard");
    const contrastLabel = "High contrast: " + (highContrast ? "On" : "Off");
    const motionLabel = "Reduced motion: " + (reducedMotion ? "On" : "Off");
    ui.textSize.textContent = sizeLabel;
    ui.menuTextSize.textContent = sizeLabel;
    ui.contrast.textContent = contrastLabel;
    ui.menuContrast.textContent = contrastLabel;
    ui.reducedMotion.textContent = motionLabel;
    ui.menuReducedMotion.textContent = motionLabel;
    ui.reducedMotion.setAttribute("aria-pressed",String(reducedMotion));
    ui.menuReducedMotion.setAttribute("aria-pressed",String(reducedMotion));
    ui.contrast.setAttribute("aria-pressed", String(highContrast));
    ui.menuContrast.setAttribute("aria-pressed", String(highContrast));
  }
  applyAccessibilitySettings();

  function applyDebugOverlaySettings():void {
    const label="Performance overlay: "+(debugOverlayEnabled?"On":"Off");
    ui.menuDebugOverlay.textContent=label;
    ui.debugOverlay.textContent=label;
    ui.menuDebugOverlay.setAttribute("aria-pressed",String(debugOverlayEnabled));
    ui.debugOverlay.setAttribute("aria-pressed",String(debugOverlayEnabled));
    ui.performanceOverlay.hidden=!debugOverlayEnabled;
  }
  function toggleDebugOverlay():void {
    debugOverlayEnabled=!debugOverlayEnabled;
    applyDebugOverlaySettings();
    persistSettings();
  }
  function applyControlSettings(): void {
    const sensitivityLabel = "Camera sensitivity: " + cameraSensitivity[0].toUpperCase() + cameraSensitivity.slice(1);
    const layoutLabel = "Keyboard layout: " + (keyboardLayout === "wasd" ? "WASD" : "Arrow keys");
    ui.cameraSensitivity.textContent = sensitivityLabel;
    ui.menuCameraSensitivity.textContent = sensitivityLabel;
    ui.keyboardLayout.textContent = layoutLabel;
    ui.menuKeyboardLayout.textContent = layoutLabel;
  }
  applyControlSettings();
  applyDebugOverlaySettings();

  function cycleCameraSensitivity(): void {
    const current = cameraSensitivityLevels.indexOf(cameraSensitivity);
    cameraSensitivity = cameraSensitivityLevels[(current + 1) % cameraSensitivityLevels.length];
    applyControlSettings();
    persistSettings();
  }
  function cycleKeyboardLayout(): void {
    const current = keyboardLayouts.indexOf(keyboardLayout);
    keyboardLayout = keyboardLayouts[(current + 1) % keyboardLayouts.length];
    applyControlSettings();
    persistSettings();
  }

  function toggleTextSize(): void {
    textSize = textSize === "standard" ? "large" : "standard";
    applyAccessibilitySettings();
    persistSettings();
  }
  function toggleHighContrast(): void {
    highContrast = !highContrast;
    applyAccessibilitySettings();
    persistSettings();
  }
  function toggleReducedMotion():void {
    reducedMotion=!reducedMotion;
    applyAccessibilitySettings();
    persistSettings();
  }

  function startAmbientAudio(): void {
    if (!audioEnabled) return;
    try {
      if (!audioContext) {
        audioContext = new AudioContext();
        masterAudioGain = audioContext.createGain();
        masterAudioGain.gain.value = 0.62;
        masterAudioGain.connect(audioContext.destination);

        const sampleRate = audioContext.sampleRate;
        footstepBuffer = audioContext.createBuffer(1, Math.floor(sampleRate * 0.12), sampleRate);
        const footstepSamples = footstepBuffer.getChannelData(0);
        for (let i = 0; i < footstepSamples.length; i++) {
          const envelope = Math.pow(1 - i / footstepSamples.length, 2);
          footstepSamples[i] = (Math.random() * 2 - 1) * envelope * 0.8;
        }
        const noiseBuffer = audioContext.createBuffer(1, sampleRate * 3, sampleRate);
        const samples = noiseBuffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * 0.28;
        const wind = audioContext.createBufferSource();
        wind.buffer = noiseBuffer;
        wind.loop = true;
        const windFilter = audioContext.createBiquadFilter();
        windFilter.type = "lowpass";
        windFilter.frequency.value = ACTIVE_REGION.ambience.noiseLowpassHz;
        windFilter.Q.value = 0.35;
        const windGain = audioContext.createGain();
        windGain.gain.value = ACTIVE_REGION.ambience.windGain;
        wind.connect(windFilter);
        windFilter.connect(windGain);
        windGain.connect(masterAudioGain);
        wind.start();

        const lowDrone = audioContext.createOscillator();
        lowDrone.type = "sine";
        lowDrone.frequency.value = ACTIVE_REGION.ambience.droneHz;
        const droneGain = audioContext.createGain();
        droneGain.gain.value = 0.009;
        lowDrone.connect(droneGain);
        droneGain.connect(masterAudioGain);
        lowDrone.start();

        const resonance = audioContext.createOscillator();
        resonance.type = "sine";
        resonance.frequency.value = activeRegionDefinition.ambience.resonanceHz;
        const resonanceGain = audioContext.createGain();
        resonanceGain.gain.value = 0.0025;
        resonance.connect(resonanceGain);
        resonanceGain.connect(masterAudioGain);
        resonance.start();
      }
      if (audioContext.state === "suspended") void audioContext.resume().catch(() => undefined);
    } catch {
      // Audio is optional; gameplay remains available when the browser blocks it.
    }
  }

  function playFootstep(): void {
    if (!audioEnabled || !audioContext || !masterAudioGain ||
        audioContext.state !== "running" || !footstepBuffer) return;
    try {
      const now = audioContext.currentTime;
      const source = audioContext.createBufferSource();
      source.buffer = footstepBuffer;
      source.playbackRate.value = 0.82 + Math.random() * 0.22;
      const filter = audioContext.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 190 + Math.random() * 95;
      const envelope = audioContext.createGain();
      envelope.gain.setValueAtTime(0.075, now);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      source.connect(filter);
      filter.connect(envelope);
      envelope.connect(masterAudioGain);
      source.start(now);
      source.stop(now + 0.12);
    } catch {
      // Footsteps are optional audio feedback.
    }
  }

  function playTone(frequency: number, duration = 0.14, volume = 0.045): void {
    if (!audioEnabled || !audioContext || !masterAudioGain || audioContext.state !== "running") return;
    try {
      const oscillator = audioContext.createOscillator();
      const envelope = audioContext.createGain();
      const now = audioContext.currentTime;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, now);
      envelope.gain.setValueAtTime(volume, now);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(envelope);
      envelope.connect(masterAudioGain);
      oscillator.start(now);
      oscillator.stop(now + duration);
    } catch {
      // A failed sound effect must never interrupt gameplay.
    }
  }

  const musicTracks:Record<string,readonly number[]> = {
    menu:[392,523.25,587.33,523.25,440,587.33,659.25,587.33],
    "veiled-grove":[329.63,392,440,392,293.66,349.23,392,349.23],
    "forgotten-hollow":[261.63,329.63,392,329.63,246.94,293.66,349.23,293.66],
    "ancient-reach":[349.23,440,523.25,440,329.63,392,493.88,392]
  };
  function updateMusic(deltaSeconds:number):void {
    if(!audioEnabled||!audioContext||!masterAudioGain||audioContext.state!=="running")return;
    const key=mainMenuOpen?"menu":activeRegionDefinition.id;
    if(key!==musicTrackKey){musicTrackKey=key;musicStep=0;musicElapsed=1.4;}
    musicElapsed+=deltaSeconds;
    if(musicElapsed<1.35)return;
    musicElapsed-=1.35;
    const notes=musicTracks[key]??musicTracks.menu;
    const frequency=notes[musicStep%notes.length];
    musicStep++;
    try{
      const now=audioContext.currentTime;
      const oscillator=audioContext.createOscillator();
      const envelope=audioContext.createGain();
      oscillator.type="sine";
      oscillator.frequency.setValueAtTime(frequency,now);
      envelope.gain.setValueAtTime(0.0001,now);
      envelope.gain.linearRampToValueAtTime(0.013,now+0.12);
      envelope.gain.exponentialRampToValueAtTime(0.0001,now+1.05);
      oscillator.connect(envelope);
      envelope.connect(masterAudioGain);
      oscillator.start(now);
      oscillator.stop(now+1.08);
    }catch{
      // Procedural music is optional and must not interrupt gameplay.
    }
  }

  document.addEventListener("pointerdown", startAmbientAudio, {once:true, capture:true});

  const lightingPresets = [
    {name:"Dawn",clear:new Color4(0.19,0.22,0.27,1),fog:new Color3(0.28,0.31,0.34),fogDensity:0.0085,ambient:0.62,sun:0.72,sunColor:new Color3(0.78,0.76,0.84),ground:new Color3(0.16,0.18,0.20)},
    {name:"Daylight",clear:new Color4(0.12,0.18,0.15,1),fog:new Color3(0.17,0.23,0.19),fogDensity:0.0105,ambient:0.76,sun:1.2,sunColor:new Color3(1,0.88,0.72),ground:new Color3(0.15,0.20,0.15)},
    {name:"Dusk",clear:new Color4(0.22,0.15,0.16,1),fog:new Color3(0.31,0.20,0.18),fogDensity:0.012,ambient:0.54,sun:0.82,sunColor:new Color3(0.92,0.57,0.39),ground:new Color3(0.19,0.14,0.13)}
  ] as const;
  const LIGHTING_PRESET_DURATION_MS=120_000;
  function applyLightingPreset(index:number):void {
    const preset=lightingPresets[index];
    if(!preset)return;
    activeLightingPreset=index;
    scene.clearColor.copyFrom(preset.clear);
    scene.fogColor.copyFrom(preset.fog);
    scene.fogDensity=preset.fogDensity;
    hemi.intensity=preset.ambient;
    hemi.groundColor.copyFrom(preset.ground);
    sun.intensity=preset.sun;
    sun.diffuse.copyFrom(preset.sunColor);
    sun.specular.copyFrom(preset.sunColor);
  }
  function updateLightingCycle(deltaSeconds:number):void {
    if(lightingCycleEnabled)lightingElapsed+=deltaSeconds*1000;
    const index=lightingCycleEnabled
      ?Math.floor(lightingElapsed/LIGHTING_PRESET_DURATION_MS)%lightingPresets.length
      :Math.max(0,activeLightingPreset);
    if(index!==activeLightingPreset)applyLightingPreset(index);
    const label="Lighting cycle: "+(lightingCycleEnabled?"On":"Off");
    ui.menuLightingCycle.textContent=label;
    ui.menuLightingCycle.setAttribute("aria-pressed",String(lightingCycleEnabled));
  }
  function toggleLightingCycle():void {
    lightingCycleEnabled=!lightingCycleEnabled;
    if(!lightingCycleEnabled && activeLightingPreset<0)applyLightingPreset(0);
    updateLightingCycle(0);
    persistSettings();
  }
  applyLightingPreset(1);
  updateLightingCycle(0);

  function applyGraphicsQuality(): void {
    const pixelRatio = Math.max(1, window.devicePixelRatio || 1);
    const scalingLevel = graphicsQuality === "low" ? Math.max(1.5, pixelRatio) :
      graphicsQuality === "high" ? Math.max(0.75, pixelRatio / 1.7) :
      Math.max(1, pixelRatio / 1.35);
    engine.setHardwareScalingLevel(scalingLevel);
    const label = graphicsQuality[0].toUpperCase() + graphicsQuality.slice(1);
    ui.graphics.textContent = "Graphics: " + label;
    ui.graphics.setAttribute("aria-label", "Graphics quality: " + label + ". Activate to change.");
    ui.audio.textContent = "Audio: " + (audioEnabled ? "On" : "Off");
    ui.audio.setAttribute("aria-pressed", String(audioEnabled));
    persistSettings();
  }

  applyGraphicsQuality();

  function material(name: string, color: Color3, roughness = 0.92): PBRMaterial {
    const mat = new PBRMaterial(name, scene);
    mat.albedoColor = color;
    mat.roughness = roughness;
    mat.metallic = 0;
    return mat;
  }

  const groundMat = material("deep moss earth", new Color3(0.24, 0.32, 0.24));
  const pathMat = material("worn forest path", new Color3(0.39, 0.33, 0.24));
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

  function terrainHeight(x:number,z:number):number {
    if(regionSceneManager.current)return regionSceneManager.current.terrainHeight(x,z);
    const profile = activeRegionDefinition.terrain.height;
    const broad = Math.sin(x * profile.broadX + z * profile.broadZ) *
      Math.cos(z * profile.ridgeFrequency * 1.4) * profile.broadAmplitude;
    const ridge = Math.sin((x - z) * profile.ridgeFrequency) * profile.ridgeAmplitude;
    const detail = Math.sin((x + z) * profile.detailX) *
      Math.cos(z * profile.detailZ) * profile.detailAmplitude;
    return broad + ridge + detail;
  }

  const ground = MeshBuilder.CreateGround(ACTIVE_REGION.name + " terrain", {
    width: ACTIVE_REGION.terrain.width,
    height: ACTIVE_REGION.terrain.depth,
    subdivisions: ACTIVE_REGION.terrain.subdivisions
  }, scene);
  ground.material = groundMat;
  ground.receiveShadows = true;
  const terrainPositions = ground.getVerticesData(VertexBuffer.PositionKind);
  const terrainIndices = ground.getIndices();
  if (terrainPositions && terrainIndices) {
    const terrainNormals: number[] = [];
    const terrainColors: number[] = [];
    for (let i = 0; i < terrainPositions.length; i += 3) {
      const x = terrainPositions[i];
      const z = terrainPositions[i + 2];
      terrainPositions[i + 1] = terrainHeight(x,z);
      const grain = 0.88 + Math.sin(x * 2.1 + z * 1.7) * Math.cos(z * 2.6) * 0.035;
      terrainColors.push(grain * 0.86, grain * 0.96, grain * 0.78, 1);
    }
    ground.updateVerticesData(VertexBuffer.PositionKind, terrainPositions);
    VertexData.ComputeNormals(terrainPositions, terrainIndices, terrainNormals);
    ground.setVerticesData(VertexBuffer.NormalKind, terrainNormals, false);
    ground.setVerticesData(VertexBuffer.ColorKind, terrainColors, false, 4);
  }

  const pathPoints = ACTIVE_REGION.terrain.pathPoints.map(
    point => new Vector3(point.x,0.025,point.z)
  );
  const pathLeft:Vector3[] = [];
  const pathRight:Vector3[] = [];
  pathPoints.forEach((point,index)=>{
    const previous=pathPoints[Math.max(0,index-1)];
    const next=pathPoints[Math.min(pathPoints.length-1,index+1)];
    const tangent=next.subtract(previous).normalize();
    const side=new Vector3(-tangent.z,0,tangent.x);
    const width=0.58 + Math.sin(index*1.7)*0.07;
    const y=terrainHeight(point.x,point.z)+0.035;
    pathLeft.push(new Vector3(point.x+side.x*width,y,point.z+side.z*width));
    pathRight.push(new Vector3(point.x-side.x*width,y,point.z-side.z*width));
  });
  const path = MeshBuilder.CreateRibbon("integrated winding trail", {
    pathArray:[pathLeft,pathRight], closeArray:false, closePath:false,
    sideOrientation:Mesh.DOUBLESIDE
  }, scene);
  path.material = pathMat;
  path.receiveShadows = true;

  const trunkBase = MeshBuilder.CreateCylinder("tree trunk source", {
    height: 2.2, diameterTop: 0.22, diameterBottom: 0.58, tessellation: 7
  }, scene);
  trunkBase.material = barkMat;
  trunkBase.position.y = -30;
  const canopyBases = leafMats.map((mat, index) => {
    const mesh = MeshBuilder.CreateSphere("canopy source " + index, {
      diameter: 1.95 + index * 0.10, segments: 10
    }, scene);
    mesh.material = mat;
    mesh.position.y = -30;
    const positions=mesh.getVerticesData(VertexBuffer.PositionKind);
    const indices=mesh.getIndices();
    if(positions && indices){
      const normals:number[]=[];
      for(let v=0;v<positions.length;v+=3){
        const x=positions[v], y=positions[v+1], z=positions[v+2];
        const ripple=Math.sin(x*4.1+index*1.7)*Math.cos(z*3.4-index)*0.10;
        const shoulder=Math.sin((x+z)*2.3+index)*0.055;
        positions[v]=x*(1+ripple);
        positions[v+1]=y*(1+shoulder)+(Math.sin(x*5+z*3+index)*0.035);
        positions[v+2]=z*(1+ripple*0.7);
      }
      mesh.updateVerticesData(VertexBuffer.PositionKind,positions);
      VertexData.ComputeNormals(positions,indices,normals);
      mesh.setVerticesData(VertexBuffer.NormalKind,normals,false);
    }
    return mesh;
  });
  const branchBase = MeshBuilder.CreateCylinder("tree branch source", {
    height: 1.55, diameterTop: 0.075, diameterBottom: 0.18, tessellation: 7
  }, scene);
  branchBase.material = barkMat;
  branchBase.position.y = -30;

  const obstacles: Array<{x:number; z:number; radius:number}> = [];
  const treeSpots = ACTIVE_REGION.vegetation.treeSpots;
  treeSpots.forEach(({x,z}, index) => {
    const trunk = trunkBase.createInstance("tree trunk " + index);
    trunk.position.set(x, 1.1, z);
    trunk.scaling.set(0.82 + (index % 3) * 0.12, 0.85 + (index % 4) * 0.12, 0.82 + (index % 2) * 0.16);
    shadows.addShadowCaster(trunk);
    const crownHeight = 2.58 + (index % 3) * 0.16;
    for (let cluster = 0; cluster < 6; cluster++) {
      const angle = cluster * Math.PI * 2 / 6 + index * 0.31;
      const radius = cluster === 0 ? 0 : 0.72 + (cluster % 2) * 0.12;
      const canopy = canopyBases[(index + cluster) % canopyBases.length].createInstance(
        "tree crown " + index + " cluster " + cluster
      );
      canopy.position.set(
        x + Math.cos(angle) * radius,
        crownHeight + (cluster % 3) * 0.24,
        z + Math.sin(angle) * radius
      );
      canopy.scaling.set(
        0.72 + (cluster % 2) * 0.08,
        0.82 + (cluster % 3) * 0.08,
        0.74 + (cluster % 2) * 0.06
      );
    }
    for (let branchIndex = 0; branchIndex < 3; branchIndex++) {
      const branch = branchBase.createInstance("tree branch " + index + " " + branchIndex);
      branch.position.set(x, 1.58 + branchIndex * 0.17, z);
      branch.rotation.z = branchIndex === 0 ? -0.72 : branchIndex === 1 ? 0.72 : 0.32;
      branch.rotation.x = branchIndex === 2 ? -0.54 : 0.24;
      branch.scaling.y = 0.78 + (index % 3) * 0.08;
    }
    obstacles.push({x, z, radius:0.58});
  });

  const rockBase = MeshBuilder.CreateIcoSphere("rock source", { radius:0.55, subdivisions:2 }, scene);
  rockBase.material = stoneMat;
  rockBase.position.y = -30;
  const mossMat = material("deep moss on stone", new Color3(0.12, 0.22, 0.13));
  const mossBase = MeshBuilder.CreateSphere("moss patch source", { diameter:0.8, segments:8 }, scene);
  mossBase.material = mossMat;
  mossBase.position.y = -30;
  const rockSpots = ACTIVE_REGION.vegetation.rockOutcrops;
  rockSpots.forEach(({x,z}, index) => {
    const rock = rockBase.createInstance("mossy rock " + index);
    rock.position.set(x, 0.24, z);
    rock.scaling.set(1.1 + (index % 3) * 0.25, 0.55 + (index % 2) * 0.2, 0.85);
    rock.rotation.y = index * 0.73;
    const moss = mossBase.createInstance("stone moss " + index);
    moss.position.set(x + 0.12, 0.46, z + 0.07);
    moss.scaling.set(0.54, 0.12, 0.38);
    moss.rotation.y = index * 0.61;
    obstacles.push({x, z, radius:0.62});
  });

  // Frond-shaped instances create layered ground cover without one draw call per leaf.
  const fernMat = material("fern green", new Color3(0.25, 0.39, 0.23));
  const fernBase = MeshBuilder.CreateSphere("fern frond source", {
    diameter:1, segments:8
  }, scene);
  fernBase.material = fernMat;
  fernBase.position.y = -30;
  const groveHerbMeshes=new Map<number,InstancedMesh>();
  for(const node of ACTIVE_REGION.herbNodes){
    const herb=fernBase.createInstance("grove herb "+node.targetId);
    herb.position.set(node.position.x,terrainHeight(node.position.x,node.position.z)+0.2,node.position.z);
    herb.scaling.set(0.34,0.16,0.42);
    herb.rotation.y=node.targetId*0.71;
    herb.isPickable=false;
    herb.metadata={targetId:node.targetId,kind:"herb",regionId:ACTIVE_REGION.id};
    groveHerbMeshes.set(node.targetId,herb);
  }
  for (let i = 0; i < 48; i++) {
    const angle = i * 2.399;
    const radius = 3.1 + (i % 8) * 0.82;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (Math.abs(x) < 2.2 && z > -4 && z < 6) continue;
    for (let blade = 0; blade < 5; blade++) {
      const direction = angle + blade * Math.PI * 2 / 5;
      const fern = fernBase.createInstance("fern " + i + " frond " + blade);
      fern.position.set(x + Math.cos(direction) * 0.16, 0.18, z + Math.sin(direction) * 0.16);
      fern.scaling.set(0.13, 0.055, 0.48 + (blade % 2) * 0.08);
      fern.rotation.y = direction;
      fern.rotation.x = (blade % 2 === 0 ? -0.13 : 0.13);
    }
  }

  function box(name: string, size: Vector3, position: Vector3, mat: Material): Mesh {
    const mesh = MeshBuilder.CreateBox(name, {width:size.x,height:size.y,depth:size.z}, scene);
    mesh.position.copyFrom(position);
    mesh.material = mat;
    mesh.receiveShadows = true;
    return mesh;
  }

  const craftingStationPosition={x:-7,z:2};
  const craftingStationMesh=box(
    "Grove crafting bench",
    new Vector3(1.25,0.72,0.72),
    new Vector3(craftingStationPosition.x,terrainHeight(craftingStationPosition.x,craftingStationPosition.z)+0.36,craftingStationPosition.z),
    barkMat
  );
  craftingStationMesh.metadata={kind:"crafting-station",regionId:"veiled-grove"};
  obstacles.push({x:craftingStationPosition.x,z:craftingStationPosition.z,radius:0.82});

  // The route marker appears only after the Veiled Grove is restored.
  const routeMarkerRoot = new TransformNode("next region route marker", scene);
  routeMarkerRoot.position.set(
    ACTIVE_REGION.exitPoint.x,
    terrainHeight(ACTIVE_REGION.exitPoint.x,ACTIVE_REGION.exitPoint.z),
    ACTIVE_REGION.exitPoint.z
  );
  const routePillarLeft = box("route marker left pillar", new Vector3(0.28,2.15,0.32), new Vector3(0,0,0), stoneMat);
  routePillarLeft.parent=routeMarkerRoot;
  routePillarLeft.position.set(-0.78,1.08,0);
  const routePillarRight = box("route marker right pillar", new Vector3(0.28,2.15,0.32), new Vector3(0,0,0), stoneMat);
  routePillarRight.parent=routeMarkerRoot;
  routePillarRight.position.set(0.78,1.08,0);
  const routeLintel = box("route marker lintel", new Vector3(1.9,0.3,0.38), new Vector3(0,0,0), stoneMat);
  routeLintel.parent=routeMarkerRoot;
  routeLintel.position.set(0,2.08,0);
  const routeSigil = box("route marker sigil", new Vector3(0.08,0.82,0.08), new Vector3(0,0,0), runeGlow);
  routeSigil.parent=routeMarkerRoot;
  routeSigil.position.set(0,1.35,-0.2);
  routeSigil.rotation.z=0.32;
  routeMarkerRoot.setEnabled(false);
  const routeLight = new PointLight("route marker light", routeMarkerRoot.position.add(new Vector3(0,1.5,0)), scene);
  routeLight.diffuse=new Color3(0.30,0.82,0.68);
  routeLight.intensity=0;
  routeLight.range=5;
  shadows.addShadowCaster(routePillarLeft);
  shadows.addShadowCaster(routePillarRight);
  shadows.addShadowCaster(routeLintel);

  // Ruined stones frame the old altar.
  box("broken altar left", new Vector3(0.55,2.3,0.65), new Vector3(7.1,1.15,-3.5), stoneMat);
  box("broken altar right", new Vector3(0.55,1.8,0.65), new Vector3(8.9,0.9,-3.5), stoneMat);
  const runestonePosition = ACTIVE_REGION.runestone.position;
  const runeBase = MeshBuilder.CreateCylinder("ancient runestone", {
    height:2.65, diameterTop:0.78, diameterBottom:1.0, tessellation:6
  }, scene);
  runeBase.position.set(
    runestonePosition.x,
    terrainHeight(runestonePosition.x,runestonePosition.z)+1.3,
    runestonePosition.z
  );
  runeBase.material = stoneMat;
  runeBase.receiveShadows = true;
  const runeFace = box("rune inscription", new Vector3(0.09,1.25,0.12), new Vector3(8,1.5,-2.48), runeGlow);
  runeFace.rotation.z = 0.35;
  const runeLight = new PointLight("runestone light", new Vector3(8,2.1,-2.3), scene);
  runeLight.diffuse = new Color3(0.24,0.85,0.68);
  runeLight.intensity = 0.75;
  runeLight.range = 7;

  // The glyph console is a distinct, readable landmark.
  const puzzlePosition = ACTIVE_REGION.puzzles[0].position;
  const consoleBase = MeshBuilder.CreateBox("glyph console", {width:1.25,height:0.5,depth:0.9}, scene);
  consoleBase.position.set(puzzlePosition.x,terrainHeight(puzzlePosition.x,puzzlePosition.z)+0.28,puzzlePosition.z);
  consoleBase.material = stoneMat;
  const glyphPlate = MeshBuilder.CreateBox("glyph plate", {width:0.72,height:0.06,depth:0.56}, scene);
  glyphPlate.position.set(puzzlePosition.x,terrainHeight(puzzlePosition.x,puzzlePosition.z)+0.58,puzzlePosition.z);
  glyphPlate.material = goldMat;

  const resourceMeshes = new Map<number, Mesh>();
  const woodNodes = ACTIVE_REGION.resourceNodes.filter(node=>node.kind==="wood");
  const stoneNodes = ACTIVE_REGION.resourceNodes.filter(node=>node.kind==="stone");
  woodNodes.forEach(node=>{
    const woodMesh = MeshBuilder.CreateCylinder(node.id, {
      height:1.25, diameter:0.34, tessellation:7
    }, scene);
    woodMesh.rotation.z = Math.PI / 2;
    woodMesh.position.set(node.position.x,terrainHeight(node.position.x,node.position.z)+0.18,node.position.z);
    woodMesh.material = barkMat;
    resourceMeshes.set(node.targetId,woodMesh);
  });
  stoneNodes.forEach(node=>{
    const stone = MeshBuilder.CreateIcoSphere(node.id,{radius:0.42,subdivisions:1},scene);
    stone.position.set(node.position.x,terrainHeight(node.position.x,node.position.z)+0.32,node.position.z);
    stone.scaling.set(1.2,0.8,1);
    stone.material = stoneMat;
    resourceMeshes.set(node.targetId,stone);
  });

  const creatureMossMaterial=new StandardMaterial("mossling hide",scene);
  creatureMossMaterial.diffuseColor=new Color3(0.28,0.42,0.25);
  creatureMossMaterial.specularColor=new Color3(0.12,0.16,0.1);
  const creatureStoneMaterial=new StandardMaterial("stoneback hide",scene);
  creatureStoneMaterial.diffuseColor=new Color3(0.34,0.39,0.43);
  const creatureShellMaterial=new StandardMaterial("stoneback shell",scene);
  creatureShellMaterial.diffuseColor=new Color3(0.22,0.28,0.32);
  creatureShellMaterial.specularColor=new Color3(0.08,0.1,0.12);
  const creatureEyeMaterial=new StandardMaterial("creature eyes",scene);
  creatureEyeMaterial.diffuseColor=new Color3(0.025,0.03,0.035);
  const spiritMat = new StandardMaterial("woodland spirit glow", scene);
  spiritMat.diffuseColor = new Color3(0.65,0.9,0.78);
  spiritMat.emissiveColor = new Color3(0.22,0.7,0.52);
  spiritMat.alpha = 0.82;
  const spiritSpawn = ACTIVE_REGION.spiritSpawns[0];
  const spirit = MeshBuilder.CreateSphere(spiritSpawn.id, {diameter:0.72,segments:10},scene);
  spirit.position.set(spiritSpawn.position.x,spiritSpawn.height,spiritSpawn.position.z);
  spirit.material = spiritMat;
  spirit.metadata={kind:"guide",guideName:"Guide Spirit",spiritId:spiritSpawn.id,regionId:ACTIVE_REGION.id};
  const spiritLight = new PointLight("spirit soft light", spirit.position.clone(), scene);
  spiritLight.diffuse = new Color3(0.32,0.85,0.65);
  spiritLight.intensity = 0.35;
  spiritLight.range = 3;
  const spiritStateColors = [
    new Color3(0.22,0.70,0.52),
    new Color3(0.30,0.78,0.62),
    new Color3(0.42,0.88,0.70),
    new Color3(0.18,0.58,0.68),
    new Color3(0.28,0.70,0.58)
  ];
  const spiritStateLightLevels = [0.35,0.44,0.56,0.24,0.32];

  const moteMaterial = new StandardMaterial("restoration firefly glow", scene);
  moteMaterial.diffuseColor = new Color3(0.38, 0.72, 0.52);
  moteMaterial.emissiveColor = new Color3(0.16, 0.56, 0.34);
  const fireflies: Array<{mesh:Mesh;x:number;y:number;z:number;phase:number}> = [];
  for (let i = 0; i < 14; i++) {
    const angle = i * 2.399;
    const radius = 2.3 + (i % 5) * 0.68;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius + 0.4;
    const mote = MeshBuilder.CreateSphere("restoration firefly " + i, {diameter:0.055,segments:6},scene);
    mote.material = moteMaterial;
    mote.isVisible = false;
    fireflies.push({mesh:mote,x,y:0.8+(i%4)*0.32,z,phase:i*0.83});
  }

  // New growth appears only after the runestone is restored. Each plant is
  // assembled from instanced meshes to keep the effect inexpensive on mobile.
  const sproutStemMat = material("restored grove stems", new Color3(0.24, 0.43, 0.22));
  const sproutBloomMat = new StandardMaterial("restored grove blooms", scene);
  sproutBloomMat.diffuseColor = new Color3(0.78, 0.72, 0.48);
  sproutBloomMat.emissiveColor = new Color3(0.12, 0.10, 0.035);
  const sproutStemBase = MeshBuilder.CreateCylinder("restoration sprout stem source", {
    height:0.46, diameterTop:0.045, diameterBottom:0.075, tessellation:6
  }, scene);
  sproutStemBase.material = sproutStemMat;
  sproutStemBase.position.y = -30;
  const sproutBloomBase = MeshBuilder.CreateSphere("restoration sprout bloom source", {
    diameter:0.22, segments:6
  }, scene);
  sproutBloomBase.material = sproutBloomMat;
  sproutBloomBase.position.y = -30;
  type RestorationInstance = ReturnType<Mesh["createInstance"]>;
  const restorationPlants: Array<{stem:RestorationInstance; bloom:RestorationInstance; x:number; z:number; groundY:number; phase:number}> = [];
  const sproutSpots = ACTIVE_REGION.restoration.sproutSpots;
  sproutSpots.forEach(({x,z},index)=>{
    const stem=sproutStemBase.createInstance("restored sprout stem "+index);
    const bloom=sproutBloomBase.createInstance("restored sprout bloom "+index);
    const groundY=terrainHeight(x,z);
    stem.position.set(x,groundY,z);
    bloom.position.set(x,groundY+0.48,z);
    stem.setEnabled(false);
    bloom.setEnabled(false);
    restorationPlants.push({stem,bloom,x,z,groundY,phase:index*0.13});
  });
  let restorationStartedAt=0;
  let restorationStateInitialized=false;

  // Load one complete, authored WILDRUNE character asset. The old traveler
  // assembly is retired; there is deliberately no primitive or legacy fallback.
  const groveWorldMeshes = [...scene.meshes];
  const groveWorldLights = [...scene.lights];
  const groveWorldMaterials = [...scene.materials];
  let groveWorldDisposed=false;
  function disposeGroveWorld():void {
    if(groveWorldDisposed)return;
    groveWorldMeshes.forEach(mesh=>mesh.dispose(false,false));
    groveWorldLights.forEach(light=>light.dispose());
    groveWorldMaterials.forEach(material=>material.dispose(false,true));
    shadows.dispose();
    groveWorldDisposed=true;
  }

  const player = new TransformNode("wildrune player root", scene);
  type CharacterImport = Awaited<ReturnType<typeof SceneLoader.ImportMeshAsync>>;
  let characterMeshes: CharacterImport["meshes"] = [];
  let characterTransformNodes: CharacterImport["transformNodes"] = [];
  let characterSkeletons: CharacterImport["skeletons"] = [];
  let importedAnimationGroups: AnimationGroup[] = [];
  let activeImportedAnimations: AnimationGroup[] = [];
  let devCharacterController: DevCharacterController | null = null;

  // Only localhost/loopback plus an explicit query flag can enable this.
  const devFallbackRequested = new URLSearchParams(window.location.search).get("DEV_CHARACTER_FALLBACK") === "1";
  const devFallbackHost = ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
  const DEV_CHARACTER_FALLBACK_ENABLED = devFallbackRequested && devFallbackHost;
  const testBuildEnabled=typeof __WILDRUNE_TEST_BUILD__!=="undefined"&&__WILDRUNE_TEST_BUILD__;
  const testModeRequested=new URLSearchParams(window.location.search).get("testMode")==="1";
  const testHooksEnabled=testBuildEnabled&&testModeRequested&&devFallbackHost;
  let testCharacterSwitchCount=0;

  const assetRoot = new URL("./assets/characters/", import.meta.url).href;
  let startupApplicationSave:ApplicationLoadResult={kind:"empty"};
  try{startupApplicationSave=loadApplicationSave(localStorage);}catch{}
  const savedCosmetics=startupApplicationSave.kind==="loaded"?startupApplicationSave.envelope.payload.cosmetics:undefined;
  let cosmeticState:CosmeticSaveData=isValidCosmeticSaveData(savedCosmetics)
    ?{unlockedIds:[...savedCosmetics.unlockedIds],equippedIds:{...savedCosmetics.equippedIds}}
    :createDefaultCosmeticSave();
  const savedApplicationCharacter=startupApplicationSave.kind==="loaded"?startupApplicationSave.envelope.payload.character:null;
  const requestedCharacter = new URLSearchParams(window.location.search).get("character");
  let characterGender: "male" | "female" = requestedCharacter==="female"?"female":requestedCharacter==="male"?"male":savedApplicationCharacter?.archetype??"male";
  if(testHooksEnabled){
    try{
      const previousCharacter=sessionStorage.getItem("wildrune.test.character.v1");
      testCharacterSwitchCount=Number(sessionStorage.getItem("wildrune.test.character-switches.v1")??"0");
      if(previousCharacter&&previousCharacter!==characterGender)testCharacterSwitchCount+=1;
      sessionStorage.setItem("wildrune.test.character-switches.v1",String(testCharacterSwitchCount));
      sessionStorage.setItem("wildrune.test.character.v1",characterGender);
    }catch{}
  }
  // The first CC0 base uses the authorized cut-ladder floor while preserving real mesh variants.
  const skinPalette = [
    {label:"Natural",color:new Color3(1,1,1)},
    {label:"Warm",color:new Color3(1.1,0.93,0.82)},
    {label:"Deep",color:new Color3(0.76,0.62,0.5)}
  ];
  const hairPalette = [
    {label:"Dark",color:new Color3(0.055,0.045,0.04)},
    {label:"Chestnut",color:new Color3(0.24,0.105,0.055)},
    {label:"Ash",color:new Color3(0.34,0.31,0.27)}
  ];
  const skinSaveIds=["skin-natural","skin-warm","skin-deep"] as const;
  // One original face preset is the documented A2 cut-ladder floor; the CC0 base has no alternate face meshes.
  const hairColorSaveIds=["hair-dark","hair-chestnut","hair-ash"] as const;
  const hairStyleSaveIds=["hair-style-1","hair-style-2"] as const;
  let skinIndex = savedApplicationCharacter?skinSaveIds.indexOf(savedApplicationCharacter.appearance.skinToneId as typeof skinSaveIds[number]):0;
  let hairIndex = savedApplicationCharacter?hairColorSaveIds.indexOf(savedApplicationCharacter.appearance.hairColorId as typeof hairColorSaveIds[number]):0;
  let hairStyleIndex = savedApplicationCharacter?hairStyleSaveIds.indexOf(savedApplicationCharacter.appearance.hairStyleId as typeof hairStyleSaveIds[number]):0;
  if(skinIndex<0||skinIndex>=skinPalette.length)skinIndex=0;
  if(hairIndex<0||hairIndex>=hairPalette.length)hairIndex=0;
  if(hairStyleIndex<0||hairStyleIndex>=hairStyleSaveIds.length)hairStyleIndex=0;
  if(startupApplicationSave.kind!=="loaded"){
    try {
      const savedCharacter = JSON.parse(localStorage.getItem(CHARACTER_KEY) ?? "null") as
        {version?:unknown;gender?:unknown;skin?:unknown;hair?:unknown;hairStyle?:unknown} | null;
      if (savedCharacter?.version === 1) {
        if (!requestedCharacter && (savedCharacter.gender === "male" || savedCharacter.gender === "female")) characterGender=savedCharacter.gender;
        if (Number.isInteger(savedCharacter.skin) && (savedCharacter.skin as number)>=0 && (savedCharacter.skin as number)<skinPalette.length) skinIndex=savedCharacter.skin as number;
        if (Number.isInteger(savedCharacter.hair) && (savedCharacter.hair as number)>=0 && (savedCharacter.hair as number)<hairPalette.length) hairIndex=savedCharacter.hair as number;
        if (Number.isInteger(savedCharacter.hairStyle) && (savedCharacter.hairStyle as number)>=0 && (savedCharacter.hairStyle as number)<hairStyleSaveIds.length) hairStyleIndex=savedCharacter.hairStyle as number;
      }
    } catch {
      // Invalid or unavailable appearance preferences use the approved defaults.
    }
  }
  setLoadingStage("Loading the traveler…", 55);
  const characterFile = characterGender === "female" ? "wildrune_female.glb" : "wildrune_male.glb";
  try {
    const characterImport = await SceneLoader.ImportMeshAsync("", assetRoot, characterFile, scene);
    let hairImport:CharacterImport|null=null;
    if(!DEV_CHARACTER_FALLBACK_ENABLED){
      const hairFile="wildrune_hair_"+characterGender+".glb";
      hairImport=await SceneLoader.ImportMeshAsync("",assetRoot,hairFile,scene);
    }
    characterMeshes = hairImport?[...characterImport.meshes,...hairImport.meshes]:characterImport.meshes;
    characterTransformNodes = hairImport?[...characterImport.transformNodes,...hairImport.transformNodes]:characterImport.transformNodes;
    characterSkeletons = hairImport?[...characterImport.skeletons,...hairImport.skeletons]:characterImport.skeletons;
    importedAnimationGroups = hairImport?[...characterImport.animationGroups,...hairImport.animationGroups]:characterImport.animationGroups;
  } catch (error) {
    if (!DEV_CHARACTER_FALLBACK_ENABLED) throw error;
    devCharacterController = createDevCharacter(scene, player);
    characterMeshes = devCharacterController.meshes;
    showMessage("Development mannequin active. This is not release art.");
  }
  let appearanceSourceImage:HTMLImageElement|null=null;
  if(!DEV_CHARACTER_FALLBACK_ENABLED){
    appearanceSourceImage=new Image();
    appearanceSourceImage.src=new URL("./assets/characters/textures/wildrune_"+characterGender+"_body.png",import.meta.url).href;
    await appearanceSourceImage.decode();
  }
  if(appearanceSourceImage){
    const releaseEmbeddedSkinTexture=(material:Material|null|undefined):void=>{
      if(material instanceof PBRMaterial&&/^wildrune_skin(?:_customized)*$/i.test(material.name)&&material.albedoTexture){
        material.albedoTexture.dispose();
        material.albedoTexture=null;
      }else if(material instanceof MultiMaterial){
        for(const subMaterial of material.subMaterials)releaseEmbeddedSkinTexture(subMaterial);
      }
    };
    for(const mesh of characterMeshes)releaseEmbeddedSkinTexture(mesh.material);
  }
  const originalCharacterMaterials=new Map(characterMeshes.map(mesh=>[mesh,mesh.material]));
  const appearanceMaterialOverrides:Material[]=[];
  const appearanceTextureOverrides:DynamicTexture[]=[];
  function clearAppearanceOverrides():void{
    for(const mesh of characterMeshes)mesh.material=originalCharacterMaterials.get(mesh)??null;
    for(const material of appearanceMaterialOverrides)material.dispose(false,false);
    for(const texture of appearanceTextureOverrides)texture.dispose();
    appearanceMaterialOverrides.length=0;
    appearanceTextureOverrides.length=0;
  }

  function tagCharacterAssetMetadata():void {
    const tag=(value:{metadata?:unknown},assetId:string):void=>{
      const previous=value.metadata&&typeof value.metadata==="object"?value.metadata as Record<string,unknown>:{};
      value.metadata={...previous,wildruneCharacterAssetId:assetId};
    };
    for(const mesh of characterMeshes){
      tag(mesh,characterGender);
      const material=mesh.material;
      if(!material)continue;
      tag(material,characterGender);
      const materials=material instanceof MultiMaterial?material.subMaterials.filter((entry):entry is Material=>entry!==null):[material];
      for(const entry of materials){
        tag(entry,characterGender);
        for(const texture of entry.getActiveTextures())tag(texture,characterGender);
      }
    }
  }

  const hairStyleMeshes = characterMeshes.filter(mesh =>
    /^WILDRUNE_HAIR_STYLE_[1-2]$/i.test(mesh.name)
  );
  const availableHairStyles = new Set(hairStyleMeshes.map(mesh =>
    Number(mesh.name.match(/_(\d+)$/)?.[1] ?? 0)
  ));
  if (!DEV_CHARACTER_FALLBACK_ENABLED && [1,2].some(style=>!availableHairStyles.has(style))) {
    throw new Error("The selected CC0 WILDRUNE character must include both cut-ladder hairstyle variants.");
  }
  function applyHairStyle(): void {
    hairStyleMeshes.forEach(mesh=>{
      const styleNumber=Number(mesh.name.match(/_(\d+)$/)?.[1] ?? 0);
      mesh.setEnabled(styleNumber===hairStyleIndex+1);
    });
    ui.hairStyle.textContent="Hair style: " + (hairStyleIndex+1);
    ui.creationStyle.textContent=ui.hairStyle.textContent;
  }
  applyHairStyle();

  const runtimeSkeleton = characterSkeletons.find(skeleton => skeleton.bones.length >= 50);
  if (!DEV_CHARACTER_FALLBACK_ENABLED && !runtimeSkeleton) {
    throw new Error("The selected WILDRUNE character is missing its humanoid rig.");
  }
  if (!DEV_CHARACTER_FALLBACK_ENABLED && !characterMeshes.some(mesh => mesh.getTotalVertices() > 0 && mesh.skeleton)) {
    throw new Error("The selected WILDRUNE character has no skinned render mesh.");
  }
  function applyCharacterAppearance(): void {
    clearAppearanceOverrides();
    const equippedColors=(["top","pants","shoes"] as const)
      .map(slot=>COSMETIC_ITEMS.find(item=>item.id===cosmeticState.equippedIds[slot]))
      .filter((item):item is typeof COSMETIC_ITEMS[number]=>item!==undefined)
      .map(item=>Color3.FromHexString(item.color));
    const outfitColor=equippedColors.length
      ?new Color3(
        equippedColors.reduce((sum,color)=>sum+color.r,0)/equippedColors.length,
        equippedColors.reduce((sum,color)=>sum+color.g,0)/equippedColors.length,
        equippedColors.reduce((sum,color)=>sum+color.b,0)/equippedColors.length
      )
      :new Color3(0.12,0.15,0.17);
    const appearanceTexture=appearanceSourceImage
      ?createCharacterAppearanceTexture(scene,appearanceSourceImage,skinPalette[skinIndex].color,outfitColor)
      :null;
    if(appearanceTexture)appearanceTextureOverrides.push(appearanceTexture);
    const slots = [
      {name:"wildrune_skin",pattern:/^wildrune_skin(?:_customized)*$/i,meshPattern:/skin|body/i,color:skinPalette[skinIndex].color},
      {name:"wildrune_hair",pattern:/^wildrune_hair(?:\.\d+)?(?:_customized)*$/i,meshPattern:/hair/i,color:hairPalette[hairIndex].color},
      {name:"wildrune_top",pattern:/^(?:wildrune_top|WILDRUNE_DEV_CLOTHING)(?:_customized)*$/i,meshPattern:/top|shirt|coat|tunic/i,color:outfitColor},
      {name:"wildrune_pants",pattern:/^(?:wildrune_pants|WILDRUNE_DEV_PANTS)(?:_customized)*$/i,meshPattern:/pants|trousers/i,color:outfitColor},
      {name:"wildrune_shoes",pattern:/^(?:wildrune_shoes|WILDRUNE_DEV_FOOTWEAR)(?:_customized)*$/i,meshPattern:/shoes|boots/i,color:outfitColor}
    ];
    const findAppearanceSlot=(name:string,meshName="")=>slots.find(item=>item.pattern.test(name)||item.meshPattern.test(meshName));
    const colorizeMaterial=(source:Material,color:Color3,useAppearanceTexture=false):Material|null=>{
      const customized=source.clone(source.name+"_customized");
      if(customized instanceof PBRMaterial){
        customized.albedoColor=useAppearanceTexture&&appearanceTexture?Color3.White():color.clone();
        if(useAppearanceTexture&&appearanceTexture)customized.albedoTexture=appearanceTexture;
      }else if(customized instanceof StandardMaterial)customized.diffuseColor=color.clone();
      else return null;
      const previous=source.metadata&&typeof source.metadata==="object"?source.metadata as Record<string,unknown>:{};
      customized.metadata={...previous,wildruneCharacterAssetId:characterGender};
      appearanceMaterialOverrides.push(customized);
      return customized;
    };
    for(const mesh of characterMeshes){
      const source=originalCharacterMaterials.get(mesh);
      if(!source)continue;
      if(source instanceof MultiMaterial){
        const customized=source.clone(source.name+"_customized");
        if(!(customized instanceof MultiMaterial))continue;
        appearanceMaterialOverrides.push(customized);
        source.subMaterials.forEach((subMaterial,index)=>{
          if(!subMaterial)return;
          const slot=findAppearanceSlot(subMaterial.name,mesh.name);
          if(!slot)return;
          const colored=colorizeMaterial(subMaterial,slot.color,slot.name==="wildrune_skin");
          if(colored)customized.subMaterials[index]=colored;
        });
        mesh.material=customized;
        continue;
      }
      const slot=findAppearanceSlot(source.name,mesh.name);
      if(!slot)continue;
      const customized=colorizeMaterial(source,slot.color,slot.name==="wildrune_skin");
      if(customized)mesh.material=customized;
    }
    ui.character.textContent="Character: "+(characterGender==="female"?"Female":"Male");
    ui.skin.textContent="Skin tone: "+skinPalette[skinIndex].label;
    ui.hair.textContent="Hair color: "+hairPalette[hairIndex].label;
    ui.creationCharacter.textContent=ui.character.textContent;
    ui.creationSkin.textContent=ui.skin.textContent;
    ui.creationHair.textContent=ui.hair.textContent;
    applyHairStyle();
    tagCharacterAssetMetadata();
    try{
      localStorage.setItem(CHARACTER_KEY,JSON.stringify({version:1,gender:characterGender,skin:skinIndex,hair:hairIndex,hairStyle:hairStyleIndex}));
    }catch{
      showMessage("Appearance changed for this session; this browser could not save it.");
    }
  }

  applyCharacterAppearance();
  tagCharacterAssetMetadata();

  const characterRoots = new Set(
    [...characterMeshes, ...characterTransformNodes].filter(node => !node.parent)
  );
  characterRoots.forEach(root => {
    root.parent = player;
    if ("receiveShadows" in root) (root as Mesh).receiveShadows = true;
    if (root instanceof Mesh) shadows.addShadowCaster(root);
  });

  // The Quaternius Standard humanoid is a rig-only CC0 base. Author the missing
  // gameplay clips as keyframes against its existing skeleton transform nodes.
  function authorCharacterAnimations():void {
    type PoseKey={frame:number;rotation:[number,number,number]};
    type PoseTrack={bone:string;keys:PoseKey[]};
    type PoseClip={name:string;tracks:PoseTrack[]};
    const clip=(name:string,tracks:PoseTrack[]):PoseClip=>({name,tracks});
    const keys=(...values:Array<[number,number,number,number]>):PoseKey[]=>values.map(([frame,x,y,z])=>({frame,rotation:[x,y,z]}));
    const clips:PoseClip[]=[
      clip("idle",[
        {bone:"spine_02",keys:keys([0,0,0,0],[15,0.008,0,0],[30,0,0,0])},
        {bone:"neck_01",keys:keys([0,0,0,0],[15,-0.01,0,0],[30,0,0,0])}
      ]),
      clip("walk",[
        {bone:"thigh_l",keys:keys([0,-0.42,0,0],[7.5,0,0,0],[15,0.42,0,0],[22.5,0,0,0],[30,-0.42,0,0])},
        {bone:"thigh_r",keys:keys([0,0.42,0,0],[7.5,0,0,0],[15,-0.42,0,0],[22.5,0,0,0],[30,0.42,0,0])},
        {bone:"calf_l",keys:keys([0,0.05,0,0],[7.5,0.18,0,0],[15,0.04,0,0],[22.5,0,0,0],[30,0.05,0,0])},
        {bone:"calf_r",keys:keys([0,0.04,0,0],[7.5,0,0,0],[15,0.05,0,0],[22.5,0.18,0,0],[30,0.04,0,0])},
        {bone:"upperarm_l",keys:keys([0,0.32,0,0],[7.5,0,0,0],[15,-0.32,0,0],[22.5,0,0,0],[30,0.32,0,0])},
        {bone:"upperarm_r",keys:keys([0,-0.32,0,0],[7.5,0,0,0],[15,0.32,0,0],[22.5,0,0,0],[30,-0.32,0,0])}
      ]),
      clip("run",[
        {bone:"thigh_l",keys:keys([0,-0.72,0,0],[7.5,0,0,0],[15,0.72,0,0],[22.5,0,0,0],[30,-0.72,0,0])},
        {bone:"thigh_r",keys:keys([0,0.72,0,0],[7.5,0,0,0],[15,-0.72,0,0],[22.5,0,0,0],[30,0.72,0,0])},
        {bone:"calf_l",keys:keys([0,0.12,0,0],[7.5,0.55,0,0],[15,0.1,0,0],[22.5,0,0,0],[30,0.12,0,0])},
        {bone:"calf_r",keys:keys([0,0.1,0,0],[7.5,0,0,0],[15,0.12,0,0],[22.5,0.55,0,0],[30,0.1,0,0])},
        {bone:"upperarm_l",keys:keys([0,0.7,0,0],[7.5,0,0,0],[15,-0.7,0,0],[22.5,0,0,0],[30,0.7,0,0])},
        {bone:"upperarm_r",keys:keys([0,-0.7,0,0],[7.5,0,0,0],[15,0.7,0,0],[22.5,0,0,0],[30,-0.7,0,0])}
      ]),
      clip("jump",[
        {bone:"upperarm_l",keys:keys([0,0,0,0],[30,-0.85,0,-0.25])},
        {bone:"upperarm_r",keys:keys([0,0,0,0],[30,-0.85,0,0.25])},
        {bone:"thigh_l",keys:keys([0,0,0,0],[30,-0.2,0,0])},
        {bone:"thigh_r",keys:keys([0,0,0,0],[30,-0.2,0,0])},
        {bone:"spine_02",keys:keys([0,0,0,0],[30,-0.16,0,0])}
      ]),
      clip("fall",[
        {bone:"upperarm_l",keys:keys([0,-0.6,0,-0.3],[30,-0.6,0,-0.3])},
        {bone:"upperarm_r",keys:keys([0,-0.6,0,0.3],[30,-0.6,0,0.3])},
        {bone:"spine_02",keys:keys([0,0.12,0,0],[30,0.12,0,0])}
      ]),
      clip("land",[
        {bone:"thigh_l",keys:keys([0,0,0,0],[30,0.62,0,0])},
        {bone:"thigh_r",keys:keys([0,0,0,0],[30,0.62,0,0])},
        {bone:"calf_l",keys:keys([0,0,0,0],[30,0.72,0,0])},
        {bone:"calf_r",keys:keys([0,0,0,0],[30,0.72,0,0])},
        {bone:"spine_02",keys:keys([0,0,0,0],[30,0.25,0,0])}
      ]),
      clip("gather",[
        {bone:"spine_02",keys:keys([0,0,0,0],[30,0.28,0,0])},
        {bone:"upperarm_r",keys:keys([0,0,0,0],[30,-0.85,0,-0.35])},
        {bone:"lowerarm_r",keys:keys([0,0,0,0],[30,-0.7,0,0])}
      ]),
      clip("interact",[
        {bone:"upperarm_r",keys:keys([0,0,0,0],[30,-0.45,0,-0.5])},
        {bone:"lowerarm_r",keys:keys([0,0,0,0],[30,-0.4,0,0])},
        {bone:"spine_02",keys:keys([0,0,0,0],[30,0.08,0,-0.12])}
      ])
    ];
    for(const skeleton of characterSkeletons){
      const bones=new Map(skeleton.bones.map(bone=>[bone.name.toLowerCase(),bone]));
      for(const definition of clips){
        const group=new AnimationGroup(definition.name,scene);
        for(const track of definition.tracks){
          const bone=bones.get(track.bone.toLowerCase());
          const target=bone?.getTransformNode();
          if(!target)continue;
          const base=target.rotationQuaternion?.clone()??Quaternion.FromEulerAngles(target.rotation.x,target.rotation.y,target.rotation.z);
          target.rotationQuaternion=base.clone();
          const animation=new Animation("WILDRUNE_"+definition.name+"_"+track.bone,"rotationQuaternion",30,Animation.ANIMATIONTYPE_QUATERNION,Animation.ANIMATIONLOOPMODE_CYCLE);
          animation.setKeys(track.keys.map(key=>({frame:key.frame,value:base.multiply(Quaternion.FromEulerAngles(key.rotation[0],key.rotation[1],key.rotation[2]))})));
          group.addTargetedAnimation(animation,target);
        }
        if(group.targetedAnimations.length>0)importedAnimationGroups.push(group);
        else group.dispose();
      }
    }
    const required=["idle","walk","run","jump","fall","land","gather","interact"];
    for(const name of required){
      if(!DEV_CHARACTER_FALLBACK_ENABLED&&!importedAnimationGroups.some(group=>group.name.toLowerCase()===name)){
        throw new Error("WILDRUNE character is missing the authored '"+name+"' keyframe clip.");
      }
    }
  }
  if(!DEV_CHARACTER_FALLBACK_ENABLED)authorCharacterAnimations();

  // The controller owns vertical jump displacement; remove duplicate root tracks.
  for (const group of importedAnimationGroups) {
    const clipName = group.name.toLowerCase();
    if (clipName === "jump" || clipName === "fall" || clipName === "land") {
      for (const targeted of [...group.targetedAnimations]) {
        if (
          targeted.target?.name?.toLowerCase() === "root" &&
          targeted.animation.targetProperty === "position"
        ) {
          group.removeTargetedAnimation(targeted.animation);
        }
      }
    }
    for (const targeted of group.targetedAnimations) {
      targeted.animation.enableBlending = true;
      targeted.animation.blendingSpeed = 0.08;
    }
  }

  function playImportedAnimation(kind: string): void {
    if (devCharacterController) {
      devCharacterController.animate(kind, performance.now());
      return;
    }
    const matches=importedAnimationGroups.filter(group=>group.name.toLowerCase()===kind.toLowerCase());
    if(matches.length===0)throw new Error("WILDRUNE character animation '"+kind+"' is not available.");
    if(matches.length===activeImportedAnimations.length&&matches.every(group=>activeImportedAnimations.includes(group)))return;
    activeImportedAnimations.forEach(group=>group.stop());
    const oneShot=kind==="jump"||kind==="land";
    for(const group of matches)group.start(!oneShot,kind==="jump"?2.75:1.0);
    activeImportedAnimations=matches;
  }
  playImportedAnimation("idle");

  const camera = new FreeCamera("third person follow camera", new Vector3(0,4,-7), scene);
  camera.fov = 0.82;
  camera.minZ = 0.1;
  camera.maxZ = 100;
  camera.inputs.clear();
  camera.setTarget(new Vector3(0,1,0));
  scene.activeCamera = camera;

  let cameraYaw = 0;
  let cameraPitch = 0.18;
  let cameraDistance = 6.4;
  const minCameraDistance = 0.38;
  const maxCameraDistance = 8.2;
  const firstPersonThreshold = 0.72;
  let firstPersonActive = false;
  let stickX = 0;
  let stickY = 0;
  let sprinting = false;
  const keyboardKeys = new Set<string>();
  let launchDirectly=false;
  try{launchDirectly=localStorage.getItem(START_AFTER_RELOAD_KEY)==="1";if(launchDirectly)localStorage.removeItem(START_AFTER_RELOAD_KEY);}catch{}
  let paused = !launchDirectly;
  let mainMenuOpen = !launchDirectly;
  let questJournalOpen=false;
  let guideDialogueOpen=false;
  let guideDialogueIndex=0;
  const acceptedQuests=loadAcceptedQuests(localStorage);
  const creatureSystem=new CreatureSystem(localStorage);
  let creditsFromCompletion=false;
  let creditsLoaded=false;
  if(launchDirectly)ui.mainMenu.hidden=true;
  let hasValidSave = false;
  let futureSaveDetected=startupApplicationSave.kind==="future";
  let corruptSaveDetected=startupApplicationSave.kind==="corrupt";
  let inventoryOpen = false;
  let inventory = new Inventory();
  let progression:ProgressionState={experience:0,level:1,currency:0};
  let selectedInventorySlot:number|null=null;
  let nearCraftingStation=false;
  const herbRespawnAt=new Map<number,number>();
  const herbRespawnDurations=new Map<number,number>(Object.values(REGION_BY_ID).flatMap(region=>region.herbNodes.map(node=>[node.targetId,node.respawnSeconds*1000] as const)));
  try{
    const savedHerbTimers=JSON.parse(localStorage.getItem(HERB_RESPAWN_KEY)??"[]") as unknown;
    if(Array.isArray(savedHerbTimers)){
      const now=Date.now();
      for(const entry of savedHerbTimers){
        if(!Array.isArray(entry)||entry.length!==2)continue;
        const [targetId,deadline]=entry;
        const duration=typeof targetId==="number"?herbRespawnDurations.get(targetId):undefined;
        if(duration&&typeof deadline==="number"&&Number.isFinite(deadline)&&deadline>now&&deadline<=now+duration)
          herbRespawnAt.set(targetId,deadline);
      }
    }
  }catch{
    try{localStorage.removeItem(HERB_RESPAWN_KEY);}catch{}
  }
  let jumpVelocity = 0;
  let jumpHeight = 0;
  let landingAnimationUntil = 0;
  let activeTarget = 0;
  let activeCreatureId:string|null=null;
  let puzzlePanelOpen=false;
  let joystickPointer=-1;
  let cameraPointer=-1;
  let lastPointerX=0;
  let lastPointerY=0;
  let previousTime = 0;
  let fixedStepTestMode=false;
  let hudElapsed = 0;
  let footstepsElapsed = 0;
  let ambienceCueElapsed = 0;
  let musicElapsed=0;
  let musicStep=0;
  let musicTrackKey="";
  let autosaveElapsed = 0;
  let storageWarningShown = false;
  let lastSavedX = world.status.x;
  let lastSavedZ = world.status.z;
  let frameCount = 0;
  let fpsTimer = 0;
  const frameTimes:number[]=[];

  function currentApplicationSavePayload():ApplicationSavePayload {
    const state=world.status;
    const activeIndex=REGION_ORDER.indexOf(state.regionId);
    if(activeIndex<0)throw new Error("The active region is not registered.");
    const restoredRegionIds=REGION_ORDER.filter((id,index)=>index<activeIndex||(index===activeIndex&&state.runestoneRestored));
    const unlockedRegionIds=REGION_ORDER.filter((id,index)=>index<=activeIndex||(index===activeIndex+1&&state.runestoneRestored));
    const completedQuestIds=restoredRegionIds.filter(id=>acceptedQuests.has(id));
    const activeQuestIds=REGION_ORDER.filter(id=>acceptedQuests.has(id)&&!completedQuestIds.includes(id));
    return {
      worldCore:{abiVersion:2,stateWords:Array.from(world.exportState().words)},
      player:{regionId:state.regionId,position:{x:state.x,z:state.z}},
      character:{archetype:characterGender,appearance:{
        skinToneId:skinSaveIds[skinIndex]??"skin-natural",
        hairStyleId:hairStyleSaveIds[hairStyleIndex]??"hair-style-1",
        hairColorId:hairColorSaveIds[hairIndex]??"hair-dark",
        topId:"starter-top",pantsId:"starter-pants",shoesId:"starter-shoes"
      }},
      inventory:inventory.toJSON(),
      quests:{activeQuestIds,completedQuestIds,objectiveProgress:{}},
      runestones:{restoredRegionIds},
      zones:{unlockedRegionIds},
      progression:{...progression},
      cosmetics:cosmeticState,
      gathering:{herbRespawnAt:Array.from(herbRespawnAt.entries())}
    };
  }

  function save(): boolean {
    try {
      saveApplicationSave(localStorage,currentApplicationSavePayload());
      try{localStorage.setItem(HERB_RESPAWN_KEY,JSON.stringify(Array.from(herbRespawnAt.entries())));}catch{}
      saveAcceptedQuests(localStorage,acceptedQuests);
      lastSavedX=world.status.x;
      lastSavedZ=world.status.z;
      autosaveElapsed=0;
      storageWarningShown=false;
      hasValidSave=true;
      corruptSaveDetected=false;
      ui.menuContinue.disabled=false;
      return true;
    } catch {
      autosaveElapsed=0;
      if (!storageWarningShown) {
        showMessage("Local saving is unavailable in this browser session.");
        storageWarningShown=true;
      }
      return false;
    }
  }

  function removeSave(): boolean {
    try {
      localStorage.removeItem(APPLICATION_SAVE_KEY);
      localStorage.removeItem(APPLICATION_SAVE_BACKUP_KEY);
      localStorage.removeItem(WORLD_SAVE_KEY);
      localStorage.removeItem(WORLD_SAVE_BACKUP_KEY);
      localStorage.removeItem(LEGACY_SAVE_KEY);
      localStorage.removeItem(CHARACTER_KEY);
      localStorage.removeItem(HERB_RESPAWN_KEY);
      localStorage.removeItem("wildrune.quests.v1");
      acceptedQuests.clear();
      hasValidSave=false;
      futureSaveDetected=false;
      corruptSaveDetected=false;
      ui.menuContinue.disabled=true;
      return true;
    } catch {
      showMessage("Local storage is unavailable. The save could not be cleared.");
      return false;
    }
  }

  function load(): boolean {
    world.reset();
    try {
      if(startupApplicationSave.kind==="future"){
        futureSaveDetected=true;
        showMessage("This journey was saved by a newer WILDRUNE version. Update the game before continuing.");
        return false;
      }
      if(startupApplicationSave.kind==="corrupt"){
        corruptSaveDetected=true;
        showMessage("The application save is damaged. Choose New Game only if you want to replace it.");
        return false;
      }
      if(startupApplicationSave.kind==="loaded"){
        const envelope=startupApplicationSave.envelope;
        if(!world.importState(toWorldSnapshot(envelope))){
          corruptSaveDetected=true;
          showMessage("The saved world state could not be restored. The original save was preserved.");
          return false;
        }
        const restoredInventory=Inventory.fromJSON(envelope.payload.inventory);
        if(!restoredInventory){
          corruptSaveDetected=true;
          showMessage("The saved inventory could not be restored. The original save was preserved.");
          return false;
        }
        inventory=restoredInventory;
        progression={...envelope.payload.progression};
        cosmeticState=isValidCosmeticSaveData(envelope.payload.cosmetics)?{unlockedIds:[...envelope.payload.cosmetics.unlockedIds],equippedIds:{...envelope.payload.cosmetics.equippedIds}}:createDefaultCosmeticSave();
        ui.progressionLevel.textContent="Lv "+progression.level;
        ui.progressionCurrency.textContent=String(progression.currency);
        characterGender=envelope.payload.character.archetype;
        skinIndex=indexOfAppearanceOption(skinSaveIds,envelope.payload.character.appearance.skinToneId);
        hairIndex=indexOfAppearanceOption(hairColorSaveIds,envelope.payload.character.appearance.hairColorId);
        hairStyleIndex=indexOfAppearanceOption(hairStyleSaveIds,envelope.payload.character.appearance.hairStyleId);
        acceptedQuests.clear();
        [...envelope.payload.quests.activeQuestIds,...envelope.payload.quests.completedQuestIds].forEach(id=>acceptedQuests.add(id));
        herbRespawnAt.clear();
        const now=Date.now();
        for(const [targetId,deadline] of envelope.payload.gathering.herbRespawnAt){
          const duration=herbRespawnDurations.get(targetId);
          if(duration&&deadline>now&&deadline<=now+duration*1000)herbRespawnAt.set(targetId,deadline);
        }
        if(startupApplicationSave.source==="backup"){
          showMessage("Your last verified backup was restored.");
          save();
        }
        return true;
      }

      const stored=loadWorld(localStorage);
      if(stored&&world.importState(stored.snapshot)){
        inventory=stored.inventory?Inventory.fromJSON(stored.inventory)??new Inventory():new Inventory();
        if(!stored.inventory){inventory.add("wood",world.status.wood);inventory.add("stone",world.status.stone);}
        // Preserve the old WorldCore keys while the full application save is migrated and verified.
        save();
        return true;
      }
      const legacyRaw=localStorage.getItem(LEGACY_SAVE_KEY);
      if(legacyRaw){
        let legacy:unknown;
        try{legacy=JSON.parse(legacyRaw);}catch{legacy=null;}
        const migrated=migrateLegacyGroveSave(legacy);
        if(migrated&&world.importState(migrated)){
          inventory=new Inventory();
          inventory.add("wood",world.status.wood);
          inventory.add("stone",world.status.stone);
          // The original legacy record remains untouched after the application save is verified.
          save();
          return true;
        }
      }
      return false;
    } catch {
      showMessage("Local storage is unavailable. This session can continue without persistent saving.");
      world.reset();
      return false;
    }
  }
  hasValidSave = load();
  ui.menuContinue.disabled = !hasValidSave;
  ui.menuNewGame.disabled=futureSaveDetected;
  lastSavedX=world.status.x;
  lastSavedZ=world.status.z;

    function herbMesh(targetId:number):Mesh|InstancedMesh|undefined {
    return activeRegionDefinition.id==="veiled-grove"
      ?groveHerbMeshes.get(targetId)
      :regionSceneManager.current?.herbMeshes.get(targetId);
  }
  function syncHerbMeshes():void {
    const now=Date.now();
    for(const node of activeRegionDefinition.herbNodes){
      herbMesh(node.targetId)?.setEnabled(now>=(herbRespawnAt.get(node.targetId)??0));
    }
  }

  function syncRegionSceneVisuals():void {
    const handle=regionSceneManager.current;
    if(!handle)return;
    const status=world.status;
    activeRegionDefinition.resourceNodes.forEach((node,index)=>{
      handle.resourceMeshes.get(node.targetId)?.setEnabled((status.collectedMask&(1<<index))===0);
    });
    activeRegionDefinition.discoveries.forEach((node,index)=>{
      handle.discoveryMeshes.get(node.targetId)?.setEnabled((status.discoveryMask&(1<<index))===0);
    });
    handle.setRestored(status.runestoneRestored);
    syncHerbMeshes();
    handle.setRouteOpen(status.runestoneRestored);
  }

  let lowMemoryOverride:boolean|null=null;
  let rainSource:Mesh|null=null;
  let rainMaterial:StandardMaterial|null=null;
  let rainDrops:InstancedMesh[]=[];
  function isLowMemoryDevice():boolean {
    if(lowMemoryOverride!==null)return lowMemoryOverride;
    const deviceMemory=(navigator as Navigator & {deviceMemory?:number}).deviceMemory;
    const memory=(performance as Performance & {memory?:{jsHeapSizeLimit?:number}}).memory;
    return (typeof deviceMemory==="number" && deviceMemory<=2) ||
      (typeof memory?.jsHeapSizeLimit==="number" && memory.jsHeapSizeLimit<384*1024*1024);
  }
  function clearRainEffect():void {
    rainDrops.forEach(drop=>drop.dispose());
    rainDrops=[];
    rainSource?.dispose();
    rainSource=null;
    rainMaterial?.dispose();
    rainMaterial=null;
  }
  function syncRainEffect():void {
    clearRainEffect();
    if(!shouldEnableRain(activeRegionDefinition.id,isLowMemoryDevice(),reducedMotion))return;
    rainMaterial=new StandardMaterial("ancient reach rain material",scene);
    rainMaterial.diffuseColor=new Color3(0.36,0.52,0.66);
    rainMaterial.emissiveColor=new Color3(0.18,0.30,0.42);
    rainMaterial.disableLighting=true;
    rainMaterial.alpha=0.62;
    rainSource=MeshBuilder.CreateBox("ancient reach rain source",{width:0.018,height:0.58,depth:0.018},scene);
    rainSource.material=rainMaterial;
    rainSource.position.y=-100;
    rainSource.isPickable=false;
    for(let i=0;i<28;i++){
      const drop=rainSource.createInstance("ancient reach rain "+i);
      drop.isPickable=false;
      drop.rotation.z=-0.08;
      drop.position.set(
        player.position.x+Math.sin(i*12.9898)*8,
        player.position.y+1.5+(i%8)*0.85,
        player.position.z+Math.cos(i*7.233)*8
      );
      rainDrops.push(drop);
    }
  }
  function updateRainEffect(deltaSeconds:number):void {
    if(rainDrops.length===0)return;
    const x=player.position.x,z=player.position.z;
    const floorY=terrainHeight(x,z);
    for(let i=0;i<rainDrops.length;i++){
      const drop=rainDrops[i];
      drop.position.x=x+Math.sin(i*12.9898)*8;
      drop.position.z=z+Math.cos(i*7.233)*8;
      drop.position.y-=13.5*deltaSeconds;
      if(drop.position.y<floorY+0.35)drop.position.y=player.position.y+8+(i%5)*0.3;
    }
  }

  const creatureVisuals=new Map<string,TransformNode>();
  function createCreatureVisual(id:string,kind:CreatureKind):TransformNode {
    const root=new TransformNode("creature "+id,scene);
    const sphere=(name:string,material:StandardMaterial,scale:[number,number,number],position:[number,number,number]):Mesh=>{
      const mesh=MeshBuilder.CreateSphere(name,{diameter:1,segments:8},scene);
      mesh.scaling.set(...scale);
      mesh.position.set(...position);
      mesh.material=material;
      mesh.metadata={wildruneCreatureId:id};
      mesh.parent=root;
      return mesh;
    };
    const cylinder=(name:string,material:StandardMaterial,height:number,diameter:number,position:[number,number,number],rotationZ=0):Mesh=>{
      const mesh=MeshBuilder.CreateCylinder(name,{height,diameter,tessellation:6},scene);
      mesh.position.set(...position);
      mesh.rotation.z=rotationZ;
      mesh.material=material;
      mesh.metadata={wildruneCreatureId:id};
      mesh.parent=root;
      return mesh;
    };
    const hide=kind==="mossling"?creatureMossMaterial:creatureStoneMaterial;
    sphere(id+" body",hide,kind==="mossling"?[0.82,0.52,1.12]:[0.9,0.58,0.95],[0,0.55,0]);
    sphere(id+" head",hide,[0.42,0.42,0.42],[0,0.76,0.52]);
    sphere(id+" eye left",creatureEyeMaterial,[0.075,0.075,0.055],[-0.12,0.79,0.72]);
    sphere(id+" eye right",creatureEyeMaterial,[0.075,0.075,0.055],[0.12,0.79,0.72]);
    for(const x of [-0.25,0.25])for(const z of [-0.29,0.29])
      cylinder(id+" leg "+x+" "+z,hide,0.38,0.13,[x,0.2,z]);
    if(kind==="mossling"){
      cylinder(id+" left ear",hide,0.34,0.12,[-0.2,1.02,0.47],-0.28);
      cylinder(id+" right ear",hide,0.34,0.12,[0.2,1.02,0.47],0.28);
    }else{
      sphere(id+" shell",creatureShellMaterial,[0.96,0.56,0.9],[0,0.83,-0.06]);
      sphere(id+" shell ridge",creatureStoneMaterial,[0.62,0.18,0.62],[0,1.12,-0.06]);
    }
    return root;
  }

  function rebuildCreatureVisuals(regionId:typeof ACTIVE_REGION.id):void {
    for(const root of creatureVisuals.values())root.dispose(false,false);
    creatureVisuals.clear();
    const spawns=activeRegionDefinition.creatures.map(spawn=>({
      id:spawn.id,kind:spawn.kind,x:spawn.position.x,z:spawn.position.z,
      patrolRadius:spawn.patrolRadius,detectionRadius:spawn.detectionRadius,
      despawnDistance:spawn.despawnDistance
    }));
    creatureSystem.enterRegion(regionId,spawns);
    for(const spawn of activeRegionDefinition.creatures){
      const root=createCreatureVisual(spawn.id,spawn.kind);
      root.position.set(spawn.position.x,terrainHeight(spawn.position.x,spawn.position.z),spawn.position.z);
      creatureVisuals.set(spawn.id,root);
    }
  }

  function updateCreatureVisuals(deltaSeconds:number):void {
    creatureSystem.update({x:world.status.x,z:world.status.z},deltaSeconds);
    for(const creature of creatureSystem.getCreatures()){
      const root=creatureVisuals.get(creature.id);
      if(!root)continue;
      root.setEnabled(creature.active);
      if(!creature.active)continue;
      root.position.set(creature.x,terrainHeight(creature.x,creature.z)+Math.sin(performance.now()*0.003+creature.patrolPhase)*0.035,creature.z);
      root.rotation.y=creature.heading;
      root.scaling.setAll(creature.state==="calmed"?0.96:1);
    }
  }

  function activateRegion(regionId:typeof ACTIVE_REGION.id):void {
    activeRegionDefinition=REGION_BY_ID[regionId];
    if(regionId==="veiled-grove"){
      if(groveWorldDisposed)throw new Error("The Grove scene was unloaded; reload the game to start a new journey.");
      regionSceneManager.dispose();
      scene.fogColor.copyFrom(groveFogColor);
      scene.fogDensity=groveFogDensity;
    }else{
      disposeGroveWorld();
      regionSceneManager.activate(regionId);
      syncRegionSceneVisuals();
    }
    rebuildCreatureVisuals(regionId);
    const state=world.status;
    player.position.set(state.x,terrainHeight(state.x,state.z),state.z);
    syncHerbMeshes();
    syncRainEffect();
  }

  activateRegion(world.status.regionId);

  function canMoveTo(x:number,z:number):boolean {
    if (x < -activeRegionDefinition.terrain.width/2+1 || x > activeRegionDefinition.terrain.width/2-1 || z < -activeRegionDefinition.terrain.depth/2+1 || z > activeRegionDefinition.terrain.depth/2-1) return false;
    if(activeRegionDefinition.id!=="veiled-grove")
      return !isRegionPositionBlocked(x,z,activeRegionDefinition);
    return !obstacles.some(o => {
      const dx=x-o.x, dz=z-o.z;
      return dx*dx+dz*dz < o.radius*o.radius;
    });
  }

  function updateHud():void {
    const state=world.status;
    const region=activeRegionDefinition;
    const wood=inventory.count("wood"),stone=inventory.count("stone");
    const materialsReady=wood>=region.runestone.materialRequirements.wood&&stone>=region.runestone.materialRequirements.stone;
    const discoveriesFound=region.discoveries.reduce((n,_d,index)=>n+((state.discoveryMask&(1<<index))?1:0),0);
    let destination={x:region.runestone.position.x,z:region.runestone.position.z};
    let targetIds:number[]=[];
    if(!materialsReady){
      const remaining=region.resourceNodes.filter((_node,index)=>(state.collectedMask&(1<<index))===0);
      targetIds=remaining.map(node=>node.targetId);
      if(remaining.length){
        const nearest=remaining.map(node=>({node,d:Math.hypot(node.position.x-state.x,node.position.z-state.z)})).sort((a,b)=>a.d-b.d)[0].node;
        destination={x:nearest.position.x,z:nearest.position.z};
      }
      ui.objective.textContent=region.name+" supplies";
      ui.objectiveCopy.textContent="Gather wood "+Math.min(wood,region.runestone.materialRequirements.wood)+"/"+region.runestone.materialRequirements.wood+" and stone "+Math.min(stone,region.runestone.materialRequirements.stone)+"/"+region.runestone.materialRequirements.stone+".";
    }else if(discoveriesFound<region.restoration.requiredDiscoveries){
      const remaining=region.discoveries.filter((_node,index)=>(state.discoveryMask&(1<<index))===0);
      targetIds=remaining.map(node=>node.targetId);
      if(remaining.length){const nearest=remaining.map(node=>({node,d:Math.hypot(node.position.x-state.x,node.position.z-state.z)})).sort((a,b)=>a.d-b.d)[0].node;destination={x:nearest.position.x,z:nearest.position.z};}
      ui.objective.textContent="Discover "+region.name;
      ui.objectiveCopy.textContent="Find the remaining traces before restoring this region.";
    }else if(!state.puzzleSolved){
      destination={x:region.puzzles[0].position.x,z:region.puzzles[0].position.z};
      targetIds=[region.puzzles[0].targetId];
      ui.objective.textContent=region.puzzles[0].name;
      ui.objectiveCopy.textContent=region.puzzles[0].clue;
    }else if(!state.runestoneRestored){
      destination={x:region.runestone.position.x,z:region.runestone.position.z};
      targetIds=[region.runestone.targetId];
      ui.objective.textContent="Restore the runestone";
      ui.objectiveCopy.textContent="Return to the runestone and restore the light.";
    }else{
      destination={x:region.exitPoint.x,z:region.exitPoint.z};
      ui.objective.textContent="The region is restored";
      ui.objectiveCopy.textContent="Follow the awakened marker to continue your journey.";
    }
    const dx=destination.x-state.x,dz=destination.z-state.z;
    const distance=Math.hypot(dx,dz);
    const bearing=Math.atan2(dx,dz)-cameraYaw;
    ui.objectiveArrow.style.transform="rotate("+(bearing*180/Math.PI)+"deg)";
    ui.objectiveDistance.textContent=distance.toFixed(1)+" m";

    const nearExit=state.runestoneRestored&&distance<=1.7;
    nearCraftingStation=region.id==="veiled-grove"&&Math.hypot(state.x-craftingStationPosition.x,state.z-craftingStationPosition.z)<=2.0;
    syncHerbMeshes();
    const regularTarget=targetIds.find(id=>world.canInteract(id))??0;
    const now=Date.now();
    const herbTarget=regularTarget===0?(region.herbNodes.find(node=>now>=(herbRespawnAt.get(node.targetId)??0)&&Math.hypot(state.x-node.position.x,state.z-node.position.z)<=1.75)?.targetId??0):0;
    const guide=region.spiritSpawns[0];
    const nearGuide=!!guide&&Math.hypot(state.x-guide.position.x,state.z-guide.position.z)<=1.9;
    const nearbyCreature=creatureSystem.nearest(state.x,state.z,1.65);
    activeCreatureId=nearbyCreature?.id??null;
    activeTarget=nearExit?-1:nearGuide?-3:nearCraftingStation?-2:activeCreatureId?-4:(regularTarget||herbTarget);
    ui.interact.hidden=activeTarget===0||paused||inventoryOpen||puzzlePanelOpen;
    const herbTargetActive=region.herbNodes.some(node=>node.targetId===activeTarget);
    ui.interact.textContent=activeTarget===-1?"➜":activeTarget===-2?"Craft":activeTarget===-3?"Talk":activeTarget===-4?"Calm":herbTargetActive?"Gather herb":activeTarget<=0?"✧":activeRegionDefinition.resourceNodes.some(n=>n.targetId===activeTarget)?"✚":activeTarget===region.puzzles[0].targetId?"⌖":"✧";
    ui.interact.setAttribute("aria-label",activeTarget===-1?"Enter next region":activeTarget===-2?"Open crafting station":activeTarget===-3?"Talk to guide spirit":activeTarget===-4?"Calm nearby creature":herbTargetActive?"Gather herb":activeRegionDefinition.resourceNodes.some(n=>n.targetId===activeTarget)?"Gather resource":activeTarget===region.puzzles[0].targetId?"Open puzzle":"Discover or restore");
    ui.wood.textContent=String(inventory.count("wood"));
    ui.stone.textContent=String(inventory.count("stone"));
    ui.inventoryWood.textContent=String(inventory.count("wood"));
    ui.inventoryStone.textContent=String(inventory.count("stone"));
    ui.inventoryHerb.textContent=String(inventory.count("herb"));
    ui.inventoryPuzzle.textContent=state.puzzleSolved?"Puzzle: complete":state.puzzleStarted?"Puzzle: in progress":"Puzzle: undiscovered";
    ui.inventoryRunestone.textContent=state.runestoneRestored?"Runestone: restored":"Runestone: dormant";
    ui.inventoryCraft.hidden=!nearCraftingStation;
    ui.inventory.setAttribute("aria-expanded",String(inventoryOpen));
    ui.inventory.setAttribute("aria-label",inventoryOpen?"Close inventory":"Open inventory");
    ui.state.textContent=paused?"Paused":inventoryOpen?"Inventory open":region.name;
    const sceneHandle=regionSceneManager.current;
    if(sceneHandle){
      region.resourceNodes.forEach((node,index)=>sceneHandle.resourceMeshes.get(node.targetId)?.setEnabled((state.collectedMask&(1<<index))===0));
      region.discoveries.forEach((node,index)=>sceneHandle.discoveryMeshes.get(node.targetId)?.setEnabled((state.discoveryMask&(1<<index))===0));
      sceneHandle.setRestored(state.runestoneRestored);
      sceneHandle.setRouteOpen(state.runestoneRestored);
    }else{
      resourceMeshes.forEach((mesh,id)=>mesh.setEnabled((state.collectedMask&(1<<(id-1)))===0));
      if(state.runestoneRestored)routeMarkerRoot.setEnabled(true);
    }
    ui.puzzle.hidden=!puzzlePanelOpen||!state.puzzleStarted||state.puzzleSolved||paused;
  }

  function resetRestorationVisuals(): void {
    restorationStateInitialized=false;
    restorationStartedAt=0;
    runeBase.scaling.y=1;
    routeMarkerRoot.setEnabled(false);
    routeLight.intensity=0;
    runeGlow.emissiveColor=new Color3(0.12,0.65,0.52);
    runeLight.intensity=0.75;
    groundMat.albedoColor=new Color3(0.24,0.32,0.24);
    leafMats[0].albedoColor=new Color3(0.16,0.31,0.19);
    leafMats[1].albedoColor=new Color3(0.11,0.25,0.17);
    leafMats[2].albedoColor=new Color3(0.27,0.39,0.22);
    fernMat.albedoColor=new Color3(0.25,0.39,0.23);
    mossMat.albedoColor=new Color3(0.12,0.22,0.13);
    pathMat.albedoColor=new Color3(0.39,0.33,0.24);
    spiritLight.intensity=0.35;
    scene.fogColor=new Color3(0.17,0.23,0.19);
    scene.fogDensity=0.0105;
    sun.intensity=1.2;
    restorationPlants.forEach(plant=>{
      plant.stem.setEnabled(false);
      plant.bloom.setEnabled(false);
      plant.stem.scaling.setAll(1);
      plant.bloom.scaling.setAll(1);
      plant.stem.position.set(plant.x,plant.groundY,plant.z);
      plant.bloom.position.set(plant.x,plant.groundY+0.48,plant.z);
    });
    fireflies.forEach(mote=>mote.mesh.isVisible=false);
  }

  function grantProgression(experience:number,currency=0):void {
    const result=applyProgressionReward(progression,{experience,currency});
    progression=result.state;
    ui.progressionLevel.textContent="Lv "+progression.level;
    ui.progressionCurrency.textContent=String(progression.currency);
    if(result.levelsGained>0)showMessage("Level up! You reached level "+progression.level+".");
  }

  function renderQuestJournal():void {
    const progress=getQuestProgress(activeRegionDefinition,world.status,inventory);
    const accepted=acceptedQuests.has(activeRegionDefinition.id);
    ui.questJournalTitle.textContent=progress.title;
    ui.questJournalStatus.textContent=progress.isComplete?"Completed":accepted?"In progress":"Available · speak with the guide spirit";
    ui.questJournalList.replaceChildren();
    for(const objective of progress.objectives){
      const item=document.createElement("li");
      item.className=objective.complete?"quest-objective complete":"quest-objective";
      const marker=document.createElement("span");
      marker.className="quest-objective-marker";
      marker.setAttribute("aria-hidden","true");
      marker.textContent=objective.complete?"✓":"○";
      const copy=document.createElement("div");
      const title=document.createElement("strong");
      title.textContent=objective.title;
      const description=document.createElement("p");
      description.textContent=objective.description;
      copy.append(title,description);
      item.append(marker,copy);
      ui.questJournalList.append(item);
    }
  }

  function openQuestJournal():void {
    questJournalOpen=true;
    setPaused(true);
    ui.pauseLayer.hidden=true;
    ui.questJournalLayer.hidden=false;
    renderQuestJournal();
    ui.questJournalClose.focus();
  }

  function closeQuestJournal():void {
    ui.questJournalLayer.hidden=true;
    questJournalOpen=false;
    setPaused(false);
    ui.questButton.focus();
  }

  function renderGuideDialogue():void {
    const line=GUIDE_DIALOGUE[activeRegionDefinition.id][guideDialogueIndex];
    ui.guideDialogueTitle.textContent=activeRegionDefinition.name+" Guide Spirit";
    ui.guideDialogueCopy.textContent=line.text;
    ui.guideChoiceOne.textContent=line.choices[0].label;
    ui.guideChoiceTwo.textContent=line.choices[1].label;
  }

  function openGuideDialogue():void {
    guideDialogueOpen=true;
    guideDialogueIndex=acceptedQuests.has(activeRegionDefinition.id)?2:0;
    setPaused(true);
    ui.pauseLayer.hidden=true;
    ui.guideDialogueLayer.hidden=false;
    renderGuideDialogue();
    ui.guideChoiceOne.focus();
  }

  function closeGuideDialogue():void {
    ui.guideDialogueLayer.hidden=true;
    guideDialogueOpen=false;
    setPaused(false);
    ui.interact.focus();
  }

  function chooseGuideDialogue(choiceIndex:0|1):void {
    const line=GUIDE_DIALOGUE[activeRegionDefinition.id][guideDialogueIndex];
    const choice=line.choices[choiceIndex];
    if(choice.action==="next"){
      guideDialogueIndex=Math.min(guideDialogueIndex+1,GUIDE_DIALOGUE[activeRegionDefinition.id].length-1);
      renderGuideDialogue();
      ui.guideChoiceOne.focus();
      return;
    }
    if(choice.action==="accept"){
      acceptedQuests.add(activeRegionDefinition.id);
      saveAcceptedQuests(localStorage,acceptedQuests);
      closeGuideDialogue();
      showMessage("Quest accepted: "+activeRegionDefinition.objectives[0].title+".");
      return;
    }
    if(choice.action==="journal"){
      ui.guideDialogueLayer.hidden=true;
      guideDialogueOpen=false;
      openQuestJournal();
      return;
    }
    closeGuideDialogue();
  }

  let lastInteractAt=0;
  const INTERACTION_DEBOUNCE_MS=180;
  function interact():void {
    if (!activeTarget || paused || inventoryOpen || puzzlePanelOpen) return;
    const now=performance.now();
    if(now-lastInteractAt<INTERACTION_DEBOUNCE_MS)return;
    lastInteractAt=now;
    if(activeTarget===-2){openCrafting();return;}
    if(activeTarget===-3){openGuideDialogue();return;}
    if(activeTarget===-4&&activeCreatureId){
      const creature=creatureSystem.getCreature(activeCreatureId);
      const result=creatureSystem.calm(activeCreatureId,{x:world.status.x,z:world.status.z});
      if(result.ok){
        grantProgression(result.reward.experience,result.reward.currency);
        showMessage("The "+(creature?.kind==="mossling"?"mossling":"stoneback")+" is calm. Earned "+result.reward.experience+" XP and "+result.reward.currency+" crystals.");
      }else showMessage("Move closer to the creature before calming it.");
      updateHud();
      save();
      return;
    }
    if(activeTarget===-1){
      const transition=world.transitionToNext();
      if(transition===1){
        activateRegion(world.status.regionId);
        save();
        updateHud();
        ui.regionTransitionTitle.textContent=activeRegionDefinition.name;
        ui.regionTransitionCopy.textContent=activeRegionDefinition.objectives[0]?.description??"A new region of the world awaits discovery.";
        ui.regionTransitionLayer.hidden=false;
        setPaused(true);
        ui.pauseLayer.hidden=true;
      }else if(transition===2){
        setPaused(true);
        ui.pauseLayer.hidden=true;
        ui.objective.textContent="Journey complete";
        ui.objectiveCopy.textContent="The three regions have been restored.";
        ui.completionLayer.hidden=false;
      }
      return;
    }
    const herbNode=activeRegionDefinition.herbNodes.find(node=>node.targetId===activeTarget);
    if(herbNode){
      const now=Date.now();
      if(now<(herbRespawnAt.get(herbNode.targetId)??0)){showMessage("This plant is still regrowing.");return;}
      const pending=Inventory.fromJSON(inventory.toJSON());
      if(!pending||pending.add("herb",herbNode.yield)>0){showMessage("Your pack is full. Make room before gathering more.");return;}
      inventory=pending;
      herbRespawnAt.set(herbNode.targetId,now+herbNode.respawnSeconds*1000);
      grantProgression(2,1);
      syncHerbMeshes();
      playTone(560,0.12,0.04);
      showMessage("Gathered herb. It will regrow in "+herbNode.respawnSeconds+" seconds.");
      updateHud();
      save();
      return;
    }
    const resourceNode=activeRegionDefinition.resourceNodes.find(node=>node.targetId===activeTarget);
    const pendingInventory=resourceNode?Inventory.fromJSON(inventory.toJSON()):null;
    if(resourceNode&&pendingInventory&&pendingInventory.add(resourceNode.kind,resourceNode.yield)>0){
      showMessage("Your pack is full. Make room before gathering more.");
      return;
    }
    if(activeTarget===activeRegionDefinition.runestone.targetId){
      const requirements=activeRegionDefinition.runestone.materialRequirements;
      if(inventory.count("wood")<requirements.wood||inventory.count("stone")<requirements.stone){
        showMessage("Your pack is missing the materials needed for this runestone.");
        return;
      }
    }
    const result = world.interact(activeTarget);
    if(result===1&&pendingInventory){inventory=pendingInventory;grantProgression(5,1);}
    if(result===9)grantProgression(15);
    if(result===3){
      grantProgression(100,25);
      if(acceptedQuests.has(activeRegionDefinition.id)){
        grantProgression(QUEST_COMPLETION_REWARD.experience,QUEST_COMPLETION_REWARD.currency);
        showMessage("Restoration quest complete. Earned "+QUEST_COMPLETION_REWARD.experience+" XP and "+QUEST_COMPLETION_REWARD.currency+" crystals.");
      }
    }
    if (result === 1) playTone(620,0.10,0.035);
    if (result === 3) playTone(760,0.32,0.055);
    const messages:Record<number,string> = {
      1:"Gathered. Added to your pack.",
      2:"The console opens. Choose the glyphs in the correct order.",
      3:"The runestone is restored. The grove begins to awaken.",
      5:"Move closer to the marked place.",
      6:"Solve the glyph sequence first.",
      7:"You still need more gathered materials.",
      8:"This resource has already been collected.",
      9:"A discovery has been recorded.",
      10:"You have already found this trace.",
      11:"Find more traces before restoring the runestone."
    };
    showMessage(messages[result] ?? "Nothing happens.");
    if (result===2) openPuzzle();
    if (result===9) playTone(880,0.18,0.035);
    if (result===3) {
      inventory.remove("wood",activeRegionDefinition.runestone.materialRequirements.wood);
      inventory.remove("stone",activeRegionDefinition.runestone.materialRequirements.stone);
      if(activeRegionDefinition.id==="veiled-grove")runeBase.scaling.y=1.04;
      else syncRegionSceneVisuals();
      restorationStartedAt=performance.now();
      restorationStateInitialized=true;
      showMessage("The runestone is restored. The grove has changed.");
    }
    updateHud();
    save();
  }

  function openPuzzle():void {
    puzzlePanelOpen=true;
    stickX=0;stickY=0;sprinting=false;keyboardKeys.clear();
    ui.knob.style.transform="translate(0,0)";
    ui.sprint.classList.remove("active");
    const puzzleDefinition=activeRegionDefinition.puzzles[0];
    const type=world.status.puzzleType;
    ui.puzzleTitle.textContent=puzzleDefinition.name;
    ui.puzzleClue.textContent=puzzleDefinition.clue;
    ui.glyphRow.replaceChildren();
    const addButton=(label:string,aria:string,action:()=>void):void=>{
      const button=document.createElement("button");
      button.type="button";button.textContent=label;button.setAttribute("aria-label",aria);
      button.addEventListener("click",action);ui.glyphRow.append(button);
    };
    if(type===0){
      ["☼","⌁","◇"].forEach((glyph,index)=>addButton(glyph,["Sun glyph","Wave glyph","Stone glyph"][index],()=>handlePuzzleInput({kind:"sequence",value:index})));
    }else if(type===1){
      const labels=["Left","Straight","Right"];
      for(let gate=0;gate<3;gate++)for(let orientation=0;orientation<3;orientation++){
        addButton("G"+(gate+1)+" · "+labels[orientation],"Gate "+(gate+1)+", "+labels[orientation],()=>handlePuzzleInput({kind:"flow",gate,orientation}));
      }
    }else{
      const targets=puzzleDefinition.targetAngles??[20,145,265];
      for(let reflector=0;reflector<3;reflector++)for(const offset of [-15,0,15]){
        const degrees=(targets[reflector]+offset+360)%360;
        addButton("R"+(reflector+1)+" · "+degrees+"°","Reflector "+(reflector+1)+" at "+degrees+" degrees",()=>handlePuzzleInput({kind:"light",reflector,degrees}));
      }
    }
    ui.glyphStatus.textContent=type===0?"Glyph 1 of 3":type===1?"Set each flow gate to route the water.":"Align each reflector with the light.";
    ui.puzzle.hidden=false;
  }

  function handlePuzzleInput(input:{kind:"sequence";value:number}|{kind:"flow";gate:number;orientation:number}|{kind:"light";reflector:number;degrees:number}):void {
    let result:number;
    if(input.kind==="sequence")result=world.activateGlyph(input.value);
    else if(input.kind==="flow")result=world.setFlowGate(input.gate,input.orientation);
    else result=world.setReflectorAngle(input.reflector,input.degrees);
    if(result===1)playTone(520,0.09,0.025);
    if(result===2){playTone(820,0.28,0.05);puzzlePanelOpen=false;ui.puzzle.hidden=true;}
    if(result===3)playTone(190,0.16,0.035);
    ui.glyphStatus.textContent=result===2?"Puzzle complete.":result===3?"Not aligned. Adjust the controls and try again.":world.status.puzzleType===0?"Glyph "+(world.status.puzzleStep+1)+" of 3":"Adjust the remaining puzzle pieces.";
    if(result===2)showMessage("The region puzzle is complete.");
    updateHud();
    save();
  }

  function setPaused(value:boolean):void {
    paused=value;
    if (paused) { setInventoryOpen(false); puzzlePanelOpen=false; ui.puzzle.hidden=true; }
    ui.pauseLayer.hidden=!paused || mainMenuOpen;
    ui.pause.textContent=paused?"▶":"Ⅱ";
    ui.pause.setAttribute("aria-label", paused ? "Resume game" : "Pause game");
    if (paused) {
      stickX=0;stickY=0;sprinting=false;keyboardKeys.clear();
      joystickPointer=-1;cameraPointer=-1;
      ui.knob.style.transform="translate(0,0)";
      ui.sprint.classList.remove("active");
      save();
    }
    updateHud();
  }

  function renderInventory():void {
    const slots=inventory.slots;
    ui.inventoryGrid.replaceChildren();
    slots.forEach((slot,index)=>{
      const button=document.createElement("button");
      button.type="button";
      button.className="inventory-slot";
      button.dataset.slot=String(index);
      button.setAttribute("aria-pressed",String(selectedInventorySlot===index));
      button.setAttribute("aria-label",slot
        ?ITEMS[slot.itemId].name+", "+slot.quantity+" items, slot "+(index+1)
        :"Empty slot "+(index+1));
      if(slot){
        const icon=document.createElement("span");
        icon.className="inventory-slot-icon";
        icon.dataset.item=slot.itemId;
        icon.setAttribute("aria-hidden","true");
        icon.textContent=ITEM_GLYPHS[slot.itemId];
        const name=document.createElement("span");
        name.className="inventory-slot-name";
        name.textContent=ITEMS[slot.itemId].name;
        const quantity=document.createElement("b");
        quantity.className="inventory-slot-quantity";
        quantity.textContent=String(slot.quantity);
        button.append(icon,name,quantity);
      }else{
        const empty=document.createElement("span");
        empty.className="inventory-slot-empty";
        empty.textContent="Empty";
        button.append(empty);
      }
      ui.inventoryGrid.append(button);
    });
    const selected=selectedInventorySlot===null?null:slots[selectedInventorySlot]??null;
    ui.inventorySelection.textContent=selected
      ?ITEMS[selected.itemId].name+" · "+selected.quantity+" in this stack. Select another slot to transfer the full stack."
      :"Select a filled slot. Select a second slot to transfer its full stack.";
    ui.inventoryRemove.disabled=!selected;
    ui.inventoryCraft.hidden=!nearCraftingStation;
  }
  function renderWardrobe():void {
    ui.wardrobeCurrency.textContent=progression.currency+" crystals";
    ui.wardrobeItems.replaceChildren();
    for(const item of COSMETIC_ITEMS){
      const unlocked=cosmeticState.unlockedIds.includes(item.id);
      const equipped=cosmeticState.equippedIds[item.slot]===item.id;
      const card=document.createElement("div");
      card.className="wardrobe-item";
      card.setAttribute("role","listitem");
      const copy=document.createElement("div");
      const name=document.createElement("strong");
      name.textContent=item.name;
      const detail=document.createElement("small");
      detail.textContent=item.slot.toUpperCase()+" · "+(unlocked?"Unlocked":"Gameplay reward");
      copy.append(name,detail);
      const button=document.createElement("button");
      button.type="button";
      button.className="secondary-button";
      button.dataset.cosmeticId=item.id;
      button.setAttribute("aria-label",equipped?item.name+" equipped":unlocked?"Equip "+item.name:"Unlock "+item.name+" for "+item.cost+" crystals");
      button.disabled=equipped;
      button.textContent=equipped?"Equipped":unlocked?"Equip":"Unlock · "+item.cost+" crystals";
      button.addEventListener("click",()=>{
        if(unlocked){
          const next=equipCosmetic(cosmeticState,item.id);
          if(!next)return;
          cosmeticState=next;
          showMessage(item.name+" equipped.");
        }else{
          const result=purchaseCosmetic(cosmeticState,item.id,progression.currency);
          if(!result.ok){
            showMessage(result.reason==="insufficient-funds"?"Not enough crystals. Gather resources and complete quests.":"That outfit is already unlocked.");
            return;
          }
          cosmeticState=result.state;
          progression={...progression,currency:result.currency};
          showMessage(item.name+" unlocked with gameplay-earned crystals.");
        }
        applyCharacterAppearance();
        updateHud();
        save();
        renderWardrobe();
      });
      card.append(copy,button);
      ui.wardrobeItems.append(card);
    }
  }

  ui.inventoryGrid.addEventListener("click",event=>{
    const target=(event.target as HTMLElement).closest<HTMLButtonElement>("[data-slot]");
    if(!target)return;
    const index=Number(target.dataset.slot);
    if(!Number.isInteger(index)||index<0||index>=24)return;
    if(selectedInventorySlot===null){selectedInventorySlot=index;renderInventory();return;}
    if(selectedInventorySlot===index){selectedInventorySlot=null;renderInventory();return;}
    const source=selectedInventorySlot;
    const quantity=inventory.slots[source]?.quantity??0;
    if(quantity>0&&inventory.transfer(source,index,quantity)){
      selectedInventorySlot=null;
      save();
      showMessage("Item stack transferred.");
    }else{
      selectedInventorySlot=index;
      showMessage("That slot cannot accept the selected stack.");
    }
    renderInventory();
  });
  function renderCrafting():void {
    const reserved=activeRegionDefinition.runestone.materialRequirements;
    ui.craftingRecipes.replaceChildren();
    RECIPES.forEach(recipe=>{
      const button=document.createElement("button");
      button.type="button";
      button.className="crafting-recipe";
      const ingredients=Object.entries(recipe.ingredients).map(([itemId,quantity])=>{
        const item=ITEMS[itemId as keyof typeof ITEMS];
        return quantity+" "+item.name;
      }).join(" + ");
      const available=Object.entries(recipe.ingredients).every(([itemId,quantity])=>{
        const reservedCount=itemId==="wood"?reserved.wood:itemId==="stone"?reserved.stone:0;
        return inventory.count(itemId as keyof typeof ITEMS)-reservedCount>=quantity;
      });
      button.disabled=!available;
      const name=document.createElement("strong");
      name.textContent=recipe.name;
      const detail=document.createElement("small");
      detail.textContent=ingredients+" → "+ITEMS[recipe.result].name;
      button.append(name,detail);
      button.addEventListener("click",()=>{
        if(!inventory.craft(recipe.id,true,reserved)){
          showMessage("Not enough available materials or pack space.");
          return;
        }
        save();
        renderInventory();
        renderCrafting();
        playTone(720,0.16,0.045);
        showMessage(recipe.name+" crafted.");
      });
      ui.craftingRecipes.append(button);
    });
  }
  function openCrafting():void {
    if(!nearCraftingStation)return;
    setInventoryOpen(true);
    ui.craftingPanel.hidden=false;
    renderCrafting();
    ui.craftingBack.focus();
  }

  ui.inventoryRemove.addEventListener("click",()=>{
    if(selectedInventorySlot!==null&&inventory.removeSlot(selectedInventorySlot,1)){
      save();
      showMessage("Removed one item from the selected stack.");
    }
    renderInventory();
  });

  function setInventoryOpen(value:boolean):void {
    inventoryOpen=value && !paused;
    ui.inventoryLayer.hidden=!inventoryOpen;
    if(!inventoryOpen){ui.craftingPanel.hidden=true;ui.wardrobePanel.hidden=true;}
    if (inventoryOpen) {
      ui.craftingPanel.hidden=true;
      ui.wardrobePanel.hidden=true;
      renderInventory();
      stickX=0;stickY=0;sprinting=false;keyboardKeys.clear();
      joystickPointer=-1;
      ui.knob.style.transform="translate(0,0)";
      ui.sprint.classList.remove("active");
      ui.closeInventory.focus();
    } else {
      ui.inventory.focus();
    }
    updateHud();
  }
  ui.inventory.addEventListener("click",()=>setInventoryOpen(!inventoryOpen));
  ui.inventoryCraft.addEventListener("click",()=>{
    if(!nearCraftingStation)return;
    ui.wardrobePanel.hidden=true;
    ui.craftingPanel.hidden=false;
    renderCrafting();
    ui.craftingBack.focus();
  });
  ui.craftingBack.addEventListener("click",()=>{
    ui.craftingPanel.hidden=true;
    ui.inventory.focus();
  });
  ui.inventoryWardrobe.addEventListener("click",()=>{
    ui.craftingPanel.hidden=true;
    ui.wardrobePanel.hidden=false;
    ui.inventoryWardrobe.setAttribute("aria-expanded","true");
    renderWardrobe();
    ui.wardrobeBack.focus();
  });
  ui.wardrobeBack.addEventListener("click",()=>{
    ui.wardrobePanel.hidden=true;
    ui.inventoryWardrobe.setAttribute("aria-expanded","false");
    ui.inventoryWardrobe.focus();
  });
  const movementKeys = new Set(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"]);
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"){
      if(guideDialogueOpen){event.preventDefault();closeGuideDialogue();return;}
      if(questJournalOpen){event.preventDefault();closeQuestJournal();return;}
      if(inventoryOpen){event.preventDefault();setInventoryOpen(false);return;}
      if(puzzlePanelOpen){event.preventDefault();ui.closePuzzle.click();return;}
      if(!mainMenuOpen){event.preventDefault();setPaused(!paused);}
      return;
    }
    if(event.target instanceof HTMLElement && event.target.closest("button, a, input, textarea, select, [contenteditable='true']"))return;
    const key=event.key.toLowerCase();
    if(movementKeys.has(key)){
      if(!paused&&!inventoryOpen&&!puzzlePanelOpen){event.preventDefault();keyboardKeys.add(key);}
      return;
    }
    if(event.code==="Space"){
      if(!paused&&!inventoryOpen&&!puzzlePanelOpen){event.preventDefault();if(!event.repeat&&jumpHeight<=0.02)jumpVelocity=5.1;}
      return;
    }
    if(key==="shift"&&!paused&&!inventoryOpen&&!puzzlePanelOpen){event.preventDefault();keyboardKeys.add("shift");}
  });
  document.addEventListener("keyup",event=>{
    keyboardKeys.delete(event.key.toLowerCase());
    if(event.key==="Shift")keyboardKeys.delete("shift");
  });
  window.addEventListener("blur",()=>keyboardKeys.clear());
  ui.closeInventory.addEventListener("click",()=>setInventoryOpen(false));
  ui.inventoryDone.addEventListener("click",()=>setInventoryOpen(false));
  ui.inventoryLayer.addEventListener("click",event=>{
    if (event.target===ui.inventoryLayer) setInventoryOpen(false);
  });

  ui.interact.addEventListener("click",interact);
  ui.questButton.addEventListener("click",openQuestJournal);
  ui.questJournalClose.addEventListener("click",closeQuestJournal);
  ui.questJournalLayer.addEventListener("click",event=>{if(event.target===ui.questJournalLayer)closeQuestJournal();});
  ui.guideChoiceOne.addEventListener("click",()=>chooseGuideDialogue(0));
  ui.guideChoiceTwo.addEventListener("click",()=>chooseGuideDialogue(1));
  ui.guideDialogueClose.addEventListener("click",closeGuideDialogue);
  ui.pause.addEventListener("click",()=>setPaused(!paused));
  ui.resume.addEventListener("click",()=>setPaused(false));
  ui.graphicsRecoveryButton.addEventListener("click",()=>window.location.reload());
  ui.manualSave.addEventListener("click",()=>{showMessage(save()?"Journey saved.":"Unable to save this journey. Check browser storage.");});
  ui.audio.addEventListener("click",()=>{
    audioEnabled=!audioEnabled;
    ui.audio.textContent="Audio: " + (audioEnabled ? "On" : "Off");
    ui.audio.setAttribute("aria-pressed",String(audioEnabled));
    persistSettings();
    if(audioEnabled){startAmbientAudio();playTone(540,0.12,0.03);}
    else if(audioContext && masterAudioGain){masterAudioGain.gain.setTargetAtTime(0,audioContext.currentTime,0.04);}
    if(audioEnabled && masterAudioGain && audioContext){masterAudioGain.gain.setTargetAtTime(0.62,audioContext.currentTime,0.08);}
  });
  ui.graphics.addEventListener("click",()=>{
    const currentIndex=graphicsQualities.indexOf(graphicsQuality);
    graphicsQuality=graphicsQualities[(currentIndex+1)%graphicsQualities.length];
    applyGraphicsQuality();
    showMessage("Graphics quality set to " + graphicsQuality + ".");
  });
  ui.character.addEventListener("click",()=>{
    if (!save()) {
      showMessage("Save the grove before changing character. Local storage is unavailable.");
      return;
    }
    const nextGender=characterGender==="male"?"female":"male";
    try {
      localStorage.setItem(CHARACTER_KEY,JSON.stringify({version:1,gender:nextGender,skin:skinIndex,hair:hairIndex,hairStyle:hairStyleIndex}));
    } catch {
      showMessage("The character choice could not be saved in this browser.");
      return;
    }
    characterGender=nextGender;
    const url=new URL(window.location.href);
    url.searchParams.set("character",characterGender);
    window.location.assign(url.href);
  });
  ui.skin.addEventListener("click",()=>{
    skinIndex=(skinIndex+1)%skinPalette.length;
    applyCharacterAppearance();
    showMessage("Skin tone changed to " + skinPalette[skinIndex].label + ".");
  });
  ui.hair.addEventListener("click",()=>{
    hairIndex=(hairIndex+1)%hairPalette.length;
    applyCharacterAppearance();
    showMessage("Hair color changed to " + hairPalette[hairIndex].label + ".");
  });
  ui.hairStyle.addEventListener("click",()=>{
    hairStyleIndex=(hairStyleIndex+1)%hairStyleSaveIds.length
    applyHairStyle();
    try {
      localStorage.setItem(CHARACTER_KEY,JSON.stringify({version:1,gender:characterGender,skin:skinIndex,hair:hairIndex,hairStyle:hairStyleIndex}));
    } catch {
      showMessage("Hair style changed for this session; this browser could not save it.");
    }
  });
  ui.menuCharacter.addEventListener("click",()=>{
    ui.mainMenu.hidden=true;
    ui.characterCreationLayer.hidden=false;
    ui.creationCharacter.textContent=ui.character.textContent;
    ui.creationSkin.textContent=ui.skin.textContent;
    ui.creationHair.textContent=ui.hair.textContent;
    ui.creationStyle.textContent=ui.hairStyle.textContent;
    ui.creationCharacter.focus();
  });
  ui.creationCharacter.addEventListener("click",()=>ui.character.click());
  ui.creationSkin.addEventListener("click",()=>{
    ui.skin.click();
    ui.creationSkin.textContent=ui.skin.textContent;
  });
  ui.creationHair.addEventListener("click",()=>{
    ui.hair.click();
    ui.creationHair.textContent=ui.hair.textContent;
  });
  ui.creationStyle.addEventListener("click",()=>{
    ui.hairStyle.click();
    ui.creationStyle.textContent=ui.hairStyle.textContent;
  });
  ui.creationDone.addEventListener("click",()=>{
    ui.characterCreationLayer.hidden=true;
    ui.mainMenu.hidden=false;
    ui.menuCharacter.focus();
  });
  ui.menuNewGame.addEventListener("click",()=>{
    if(futureSaveDetected){showMessage("Update WILDRUNE before replacing a save from a newer version.");return;}
    if(hasValidSave&&!window.confirm("Start a new journey? Your current save will be kept as a backup."))return;
    if(corruptSaveDetected){
      if(!window.confirm("The current save is damaged. Starting a new journey will replace it. Continue?"))return;
      if(!removeSave())return;
    }
    creatureSystem.resetAll();
    world.reset();
    inventory=new Inventory();
    progression={experience:0,level:1,currency:0};
    ui.progressionLevel.textContent="Lv 1";
    ui.progressionCurrency.textContent="0";
    herbRespawnAt.clear();
    acceptedQuests.clear();
    saveAcceptedQuests(localStorage,acceptedQuests);
    puzzlePanelOpen=false;
    const persisted=save();
    try{localStorage.setItem(START_AFTER_RELOAD_KEY,"1");}catch{}
    if(!persisted)showMessage("A new journey begins. Saving is unavailable in this session.");
    window.location.reload();
  });
  ui.menuContinue.addEventListener("click",()=>{
    if (!hasValidSave) return;
    mainMenuOpen=false;
    ui.mainMenu.hidden=true;
    setPaused(false);
    showMessage("Your journey continues.");
  });
  ui.menuSettings.addEventListener("click",()=>{
    ui.mainMenu.hidden=true;
    ui.menuSettingsLayer.hidden=false;
    ui.menuGraphics.textContent=ui.graphics.textContent;
    ui.menuAudio.textContent=ui.audio.textContent;
    ui.menuAudio.setAttribute("aria-pressed",ui.audio.getAttribute("aria-pressed") ?? "true");
    applyAccessibilitySettings();
    applyControlSettings();
    ui.menuGraphics.focus();
  });
  async function renderCreditsFromAttributions():Promise<void>{
    if(creditsLoaded)return;
    try{
      const response=await fetch("./ATTRIBUTIONS.md",{cache:"no-store"});
      if(!response.ok)throw new Error("Attribution file request failed: "+response.status);
      const markdown=await response.text();
      const sections=markdown.split(/^##\s+/m).slice(1);
      const items:HTMLLIElement[]=[];
      for(const section of sections){
        const lines=section.split(/\\r?\\n/);
        const heading=(lines.shift()??"").trim();
        const detail=lines.map(line=>line.trim()).find(line=>line.length>0&&!line.startsWith("#"));
        if(!heading)continue;
        const item=document.createElement("li");
        item.textContent=heading+(detail?": "+detail.replace(/^-\s*/,""):"");
        items.push(item);
      }
      if(items.length===0)throw new Error("Attribution file has no credit sections.");
      ui.creditsList.replaceChildren(...items);
      creditsLoaded=true;
    }catch(error){
      ui.creditsList.replaceChildren();
      const item=document.createElement("li");
      item.textContent="Credits could not be loaded. Open the full attribution record for source and license details.";
      ui.creditsList.append(item);
      showMessage("Credits could not be loaded.");
      console.error("WILDRUNE credits:",error);
    }
  }

  ui.menuCredits.addEventListener("click",()=>{
    void renderCreditsFromAttributions();
    ui.mainMenu.hidden=true;
    ui.menuCreditsLayer.hidden=false;
    ui.menuCreditsBack.focus();
  });
  ui.textSize.addEventListener("click",toggleTextSize);
  ui.menuTextSize.addEventListener("click",toggleTextSize);
  ui.contrast.addEventListener("click",toggleHighContrast);
  ui.menuContrast.addEventListener("click",toggleHighContrast);
  ui.reducedMotion.addEventListener("click",toggleReducedMotion);
  ui.menuReducedMotion.addEventListener("click",toggleReducedMotion);
  ui.cameraSensitivity.addEventListener("click",cycleCameraSensitivity);
  ui.menuCameraSensitivity.addEventListener("click",cycleCameraSensitivity);
  ui.keyboardLayout.addEventListener("click",cycleKeyboardLayout);
  ui.menuKeyboardLayout.addEventListener("click",cycleKeyboardLayout);
  ui.menuDebugOverlay.addEventListener("click",toggleDebugOverlay);
  ui.menuLightingCycle.addEventListener("click",toggleLightingCycle);
  ui.debugOverlay.addEventListener("click",toggleDebugOverlay);
  ui.menuGraphics.addEventListener("click",()=>{
    ui.graphics.click();
    ui.menuGraphics.textContent=ui.graphics.textContent;
  });
  ui.menuAudio.addEventListener("click",()=>{
    ui.audio.click();
    ui.menuAudio.textContent=ui.audio.textContent;
    ui.menuAudio.setAttribute("aria-pressed",ui.audio.getAttribute("aria-pressed") ?? "true");
  });
  ui.menuSettingsBack.addEventListener("click",()=>{
    ui.menuSettingsLayer.hidden=true;
    ui.mainMenu.hidden=false;
    ui.menuSettings.focus();
  });
  ui.menuCreditsBack.addEventListener("click",()=>{
    ui.menuCreditsLayer.hidden=true;
    if(creditsFromCompletion){creditsFromCompletion=false;ui.completionLayer.hidden=false;ui.completionCredits.focus();}
    else{ui.mainMenu.hidden=false;ui.menuCredits.focus();}
  });
  ui.restart.addEventListener("click",()=>{
    world.reset();
    inventory=new Inventory();
    progression={experience:0,level:1,currency:0};
    ui.progressionLevel.textContent="Lv 1";
    ui.progressionCurrency.textContent="0";
    puzzlePanelOpen=false;
    save();
    try{localStorage.setItem(START_AFTER_RELOAD_KEY,"1");}catch{}
    window.location.reload();
  });

  ui.regionTransitionContinue.addEventListener("click",()=>{
    ui.regionTransitionLayer.hidden=true;
    setPaused(false);
    updateHud();
  });
  ui.completionCredits.addEventListener("click",()=>{
    void renderCreditsFromAttributions();
    creditsFromCompletion=true;
    ui.completionLayer.hidden=true;
    ui.menuCreditsLayer.hidden=false;
    ui.menuCreditsBack.focus();
  });
  ui.completionMenu.addEventListener("click",()=>{
    ui.completionLayer.hidden=true;
    mainMenuOpen=true;
    ui.mainMenu.hidden=false;
    setPaused(true);
    ui.menuNewGame.focus();
  });

  ui.closePuzzle.addEventListener("click",()=>{
    puzzlePanelOpen=false;
    ui.puzzle.hidden=true;
    updateHud();
    showMessage("The glyph console is waiting. Return when you are ready.");
  });

  function updateStick(event:PointerEvent):void {
    if(paused || inventoryOpen || puzzlePanelOpen)return;
    const rect=ui.joystick.getBoundingClientRect();
    const dx=event.clientX-(rect.left+rect.width/2);
    const dy=event.clientY-(rect.top+rect.height/2);
    const input=normalizeJoystickInput(dx,dy,rect.width*0.34);
    stickX=input.axisX;
    stickY=input.axisY;
    ui.knob.style.transform="translate("+input.offsetX+"px,"+input.offsetY+"px)";
  }
  ui.joystick.addEventListener("pointerdown",event=>{
    if(paused || inventoryOpen || puzzlePanelOpen || joystickPointer!==-1)return;
    event.preventDefault();
    joystickPointer=event.pointerId;
    ui.joystick.setPointerCapture(event.pointerId);
    updateStick(event);
  });
  ui.joystick.addEventListener("pointermove",event=>{if(event.pointerId===joystickPointer)updateStick(event);});
  const releaseStick=()=>{joystickPointer=-1;stickX=0;stickY=0;ui.knob.style.transform="translate(0,0)";};
  ui.joystick.addEventListener("pointerup",releaseStick);
  ui.joystick.addEventListener("pointercancel",releaseStick);
  ui.joystick.addEventListener("lostpointercapture",releaseStick);

  const cameraPointers = new Map<number,{x:number;y:number}>();
  let lastPinchDistance = 0;
  const clampCameraDistance = (value:number):number =>
    Math.max(minCameraDistance,Math.min(maxCameraDistance,value));
  const getPinchDistance = ():number => {
    const points=[...cameraPointers.values()];
    if(points.length<2)return 0;
    return Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y);
  };
  canvas.addEventListener("pointerdown",event=>{
    if(event.pointerType==="mouse" && event.button!==0)return;
    if(paused || inventoryOpen || puzzlePanelOpen)return;
    event.preventDefault();
    cameraPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    canvas.setPointerCapture(event.pointerId);
    if(cameraPointers.size===1){
      cameraPointer=event.pointerId;
      lastPointerX=event.clientX;
      lastPointerY=event.clientY;
    }else if(cameraPointers.size===2){
      lastPinchDistance=getPinchDistance();
      cameraPointer=-1;
    }
  });
  canvas.addEventListener("pointermove",event=>{
    if(paused || inventoryOpen || puzzlePanelOpen || !cameraPointers.has(event.pointerId))return;
    const previous=cameraPointers.get(event.pointerId)!;
    const dx=event.clientX-previous.x;
    const dy=event.clientY-previous.y;
    cameraPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(cameraPointers.size>=2){
      const pinchDistance=getPinchDistance();
      if(lastPinchDistance>0 && pinchDistance>0){
        // Pinch out zooms in; pinch in zooms out.
        cameraDistance=clampCameraDistance(cameraDistance-(pinchDistance-lastPinchDistance)*0.018*cameraSensitivityMultiplier(cameraSensitivity));
      }
      lastPinchDistance=pinchDistance;
      return;
    }
    if(event.pointerId!==cameraPointer)return;
    lastPointerX=event.clientX;
    lastPointerY=event.clientY;
    // Match common third-person touch orbit: drag right to orbit the camera right.
    const sensitivity=cameraSensitivityMultiplier(cameraSensitivity);
    cameraYaw-=dx*0.006*sensitivity;
    cameraPitch=Math.max(-0.05,Math.min(0.55,cameraPitch+dy*0.003*sensitivity));
  });
  const releaseCamera=(event?:PointerEvent)=>{
    if(event) cameraPointers.delete(event.pointerId);
    else cameraPointers.clear();
    if(cameraPointers.size===1){
      const remaining=[...cameraPointers.entries()][0];
      cameraPointer=remaining[0];
      lastPointerX=remaining[1].x;
      lastPointerY=remaining[1].y;
    }else{
      cameraPointer=-1;
    }
    lastPinchDistance=0;
  };
  canvas.addEventListener("pointerup",releaseCamera);
  canvas.addEventListener("pointercancel",releaseCamera);
  canvas.addEventListener("lostpointercapture",releaseCamera);
  canvas.addEventListener("wheel",event=>{
    if(paused || inventoryOpen || puzzlePanelOpen)return;
    event.preventDefault();
    cameraDistance=clampCameraDistance(cameraDistance+event.deltaY*0.008*cameraSensitivityMultiplier(cameraSensitivity));
  },{passive:false});

  ui.sprint.setAttribute("aria-label","Sprint");
  ui.jump.setAttribute("aria-label","Jump");
  ui.sprint.addEventListener("pointerdown",event=>{if(paused||inventoryOpen||puzzlePanelOpen)return;event.preventDefault();ui.sprint.setPointerCapture(event.pointerId);sprinting=true;ui.sprint.classList.add("active");});
  const stopSprint=()=>{sprinting=false;ui.sprint.classList.remove("active");};
  ui.sprint.addEventListener("pointerup",stopSprint);
  ui.sprint.addEventListener("pointercancel",stopSprint);
  ui.sprint.addEventListener("lostpointercapture",stopSprint);
  ui.jump.addEventListener("click",()=>{if(!paused&&!inventoryOpen&&!puzzlePanelOpen&&jumpHeight<=0.02)jumpVelocity=5.1;});

  function syncOrientation():void {
    if(window.matchMedia("(orientation: portrait)").matches) setPaused(true);
  }
  window.addEventListener("orientationchange",syncOrientation);
  window.addEventListener("resize",syncOrientation);
  syncOrientation();

  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){
      releaseStick();
      releaseCamera();
      stopSprint();
      keyboardKeys.clear();
      save();
      setPaused(true);
    }
  });
  window.addEventListener("pagehide",()=>{
    releaseStick();
    releaseCamera();
    stopSprint();
    keyboardKeys.clear();
    save();
  });

  const playerPosition=new Vector3(-8,0,6);
  player.position.copyFrom(playerPosition);
  shadows.addShadowCaster(runeBase);
  resourceMeshes.forEach(mesh => shadows.addShadowCaster(mesh));
  shadows.addShadowCaster(spirit);
  scene.onBeforeRenderObservable.add(()=>{
    const now=performance.now();
    const dt=fixedStepTestMode?1/60:previousTime===0?0:Math.min((now-previousTime)/1000,0.05);
    previousTime=now;
    if(!paused && dt>0){updateLightingCycle(dt);updateRainEffect(dt);}
    if(!paused && !inventoryOpen && !puzzlePanelOpen && dt>0){
      const forward=new Vector3(Math.sin(cameraYaw),0,Math.cos(cameraYaw));
      const right=new Vector3(Math.cos(cameraYaw),0,-Math.sin(cameraYaw));
      const keyboardAxes=keyboardMovementAxes(keyboardKeys,keyboardLayout);
      const inputX=Math.max(-1,Math.min(1,stickX+keyboardAxes.x));
      const inputY=Math.max(-1,Math.min(1,stickY+keyboardAxes.y));
      const desired=right.scale(inputX).add(forward.scale(-inputY));
      const sprintActive=sprinting||keyboardKeys.has("shift");
      if(desired.lengthSquared()>0.015){
        desired.normalize();
        const speedFactor=sprintActive?1.45:1;
        const currentX=world.status.x,currentZ=world.status.z;
        const nextX=currentX+desired.x*3.6*dt*speedFactor;
        const nextZ=currentZ+desired.z*3.6*dt*speedFactor;
        let moveX=desired.x,moveZ=desired.z;
        if(!canMoveTo(nextX,nextZ)){
          if(canMoveTo(nextX,currentZ)) moveZ=0;
          else if(canMoveTo(currentX,nextZ)) moveX=0;
          else {moveX=0;moveZ=0;}
        }
        if(moveX!==0 || moveZ!==0){
          world.move(moveX,moveZ,dt*speedFactor);
          player.rotation.y=Math.atan2(moveX,moveZ);
        }
      }

      autosaveElapsed+=dt;
      const unsavedX=world.status.x-lastSavedX;
      const unsavedZ=world.status.z-lastSavedZ;
      if (autosaveElapsed>=8 && unsavedX*unsavedX+unsavedZ*unsavedZ>=0.64) save();
      const wasAirborne = jumpHeight > 0 || jumpVelocity > 0;
      if(jumpHeight>0 || jumpVelocity>0){
        jumpVelocity-=13.5*dt;
        jumpHeight=Math.max(0,jumpHeight+jumpVelocity*dt);
        if(jumpHeight===0)jumpVelocity=0;
      }
      const airborne = jumpHeight > 0 || jumpVelocity > 0;
      if (wasAirborne && !airborne) landingAnimationUntil = now + 1060;
      const x=world.status.x,z=world.status.z;
      const floorY=terrainHeight(x,z);
      const moving=desired.lengthSquared()>0.015;
      if (moving) {
        footstepsElapsed += dt;
        const interval = sprintActive ? 0.34 : 0.48;
        if (footstepsElapsed >= interval) {
          playFootstep();
          footstepsElapsed = 0;
        }
      } else {
        footstepsElapsed = 0;
      }
      if (activeRegionDefinition.ambience.dripIntervalMs !== null) {
        ambienceCueElapsed += dt * 1000;
        if (ambienceCueElapsed >= activeRegionDefinition.ambience.dripIntervalMs) {
          playTone(ACTIVE_REGION.ambience.resonanceHz * 0.5,0.22,0.018);
          ambienceCueElapsed = 0;
        }
      }
      // The imported rig owns its own pelvis bob and breathing; do not layer the old
      // procedural placeholder bob on top of the authored animation.
      player.position.set(x,floorY+jumpHeight,z);
      updateCreatureVisuals(dt);
      const animationKind = airborne ? (jumpVelocity < -2.0 ? "fall" : "jump") :
        now < landingAnimationUntil ? "land" :
        moving ? (sprintActive ? "run" : "walk") : "idle";
      playImportedAnimation(animationKind);
      if(activeRegionDefinition.id==="veiled-grove"){
      const spiritDistance=Math.hypot(world.status.x-spiritSpawn.position.x,world.status.z-spiritSpawn.position.z);
      const spiritState=spiritDistance<1.8?2:spiritDistance<3.4?1:0;
      spirit.position.set(spiritSpawn.position.x,spiritSpawn.height+Math.sin(now*0.0018)*0.16,spiritSpawn.position.z);
      spiritLight.position.copyFrom(spirit.position);
      spiritMat.emissiveColor.copyFrom(spiritStateColors[spiritState]);
      spiritLight.intensity=spiritStateLightLevels[spiritState];
      spirit.rotation.y+=dt*0.7;
      for (const mote of fireflies) {
        const phase = now * 0.00075 + mote.phase;
        mote.mesh.position.set(
          mote.x + Math.sin(phase) * 0.20,
          mote.y + Math.sin(phase * 1.7) * 0.16,
          mote.z + Math.cos(phase * 0.8) * 0.18
        );
      }
      if (world.status.runestoneRestored) {
        const elapsed=Math.max(0,now-restorationStartedAt);
        restorationPlants.forEach(plant=>{
          const growth=Math.max(0,Math.min(1,(elapsed/1900-plant.phase)*1.25));
          plant.stem.scaling.y=growth;
          plant.stem.position.set(plant.x,plant.groundY+0.23*growth,plant.z);
          plant.bloom.scaling.setAll(growth);
          plant.bloom.position.set(plant.x,plant.groundY+0.48*growth,plant.z);
        });
      }
      runeLight.intensity=0.7+Math.sin(now*0.002)*0.12+(world.status.runestoneRestored?0.35:0);
      }else{
        regionSceneManager.current?.spiritMeshes.forEach((mote,index)=>{
          const spawn=activeRegionDefinition.spiritSpawns[index];
          if(spawn)mote.position.y=terrainHeight(spawn.position.x,spawn.position.z)+spawn.height+Math.sin(now*0.0015+index)*0.12;
        });
      }
      hudElapsed+=dt;
      if(hudElapsed>=0.15){updateHud();hudElapsed=0;}
    }
    const target=new Vector3(player.position.x,player.position.y+1.15,player.position.z);
    const enteringFirstPerson=cameraDistance<=firstPersonThreshold;
    if(enteringFirstPerson!==firstPersonActive){
      firstPersonActive=enteringFirstPerson;
      // Hide the complete skinned traveler in first person to prevent head/body clipping.
      player.setEnabled(!firstPersonActive);
    }
    let desiredCamera:Vector3;
    let cameraTarget:Vector3;
    if(firstPersonActive){
      desiredCamera=new Vector3(player.position.x,player.position.y+1.58,player.position.z);
      const lookDirection=new Vector3(
        Math.sin(cameraYaw)*Math.cos(cameraPitch),
        -Math.sin(cameraPitch),
        Math.cos(cameraYaw)*Math.cos(cameraPitch)
      );
      cameraTarget=desiredCamera.add(lookDirection.scale(5));
    }else{
      const offset=new Vector3(-Math.sin(cameraYaw)*cameraDistance,2.6+cameraPitch*3,-Math.cos(cameraYaw)*cameraDistance);
      desiredCamera=target.add(offset);
      cameraTarget=target;
    }
    const resolvedCamera=resolveCameraPosition(scene,target,desiredCamera,player,0.18,0.35);
    const smoothedCamera=Vector3.Lerp(camera.position,resolvedCamera,Math.min(1,dt*8));
    camera.position=resolveCameraPosition(scene,target,smoothedCamera,player,0.18,0.35);
    camera.setTarget(cameraTarget);
    frameCount++;
    fpsTimer+=dt;
    frameTimes.push(Math.max(0,dt*1000));
    if(frameTimes.length>120)frameTimes.shift();
    if(fpsTimer>=1){
      ui.fps.textContent=String(Math.round(frameCount/fpsTimer))+" FPS";
      if(debugOverlayEnabled){
        const sorted=[...frameTimes].sort((a,b)=>a-b);
        const percentile=(p:number)=>sorted[Math.min(sorted.length-1,Math.max(0,Math.ceil(sorted.length*p)-1))]??0;
        ui.performanceFps.textContent=String(Math.round(frameCount/fpsTimer));
        ui.performanceP50.textContent=percentile(0.50).toFixed(1)+" ms";
        ui.performanceP95.textContent=percentile(0.95).toFixed(1)+" ms";
        const memory=(performance as Performance & {memory?:{usedJSHeapSize:number}}).memory;
        ui.performanceMemory.textContent=memory?((memory.usedJSHeapSize/1048576).toFixed(1)+" MiB"):"Unavailable";
      }
      frameCount=0;fpsTimer=0;
    }
  });

  if(testHooksEnabled){
    const testMoveToPosition=(x:number,z:number):void=>{
      if(!Number.isFinite(x)||!Number.isFinite(z))throw new Error("Test position must be finite.");
      const current=world.status;
      const dx=x-current.x,dz=z-current.z;
      const distance=Math.hypot(dx,dz);
      if(distance>0){
        const seconds=distance/3.6;
        const steps=Math.max(1,Math.ceil(seconds/0.05));
        for(let index=0;index<steps;index++)world.move(dx/distance,dz/distance,seconds/steps);
      }
      const state=world.status;
      player.position.set(state.x,terrainHeight(state.x,state.z),state.z);
      updateHud();
    };
    const inventoryState=()=>Object.fromEntries(Object.values(ITEMS).map(item=>[item.id,inventory.count(item.id)]));
    const state=()=>{
      const rewardedIds=new Set(creatureSystem.getRewardedIds(activeRegionDefinition.id));
      return {
        world:{...world.status},
        inventory:inventoryState(),
        progression:{...progression},
        acceptedQuestIds:Array.from(acceptedQuests),
        creatureRewards:activeRegionDefinition.creatures.filter(spawn=>rewardedIds.has(spawn.id)).map(spawn=>spawn.kind),
      cosmetics:{unlockedIds:[...cosmeticState.unlockedIds],equippedIds:{...cosmeticState.equippedIds}}
      };
    };
    const hooks={
      enableFixedStep:()=>{fixedStepTestMode=true;return{stepSeconds:1/60};},
      stepToPosition:(x:number,z:number)=>testMoveToPosition(x,z),
      stepToTarget:(targetId:number)=>{const position=world.targetPosition(targetId);testMoveToPosition(position.x,position.z);},
      state,
      characterAppearanceState:()=>({gender:characterGender,skinToneId:skinSaveIds[skinIndex],hairColorId:hairColorSaveIds[hairIndex],hairStyleId:hairStyleSaveIds[hairStyleIndex],facePresetId:"face-default"}),
      region:()=>activeRegionDefinition,
      regionOrder:()=>[...REGION_ORDER],
      creatureTypes:()=>Array.from(new Set(activeRegionDefinition.creatures.map(spawn=>spawn.kind))),
      creatureSpawn:(kind:CreatureKind)=>{
        const spawn=activeRegionDefinition.creatures.find(item=>item.kind===kind);
        if(!spawn)throw new Error("Creature type is not present in the active region: "+kind);
        return{x:spawn.position.x,z:spawn.position.z};
      },
      craftingStationPosition:()=>({...craftingStationPosition}),
      saveNow:()=>save(),
      audioState:()=>({beforeGesture:audioStateBeforeGesture,afterGesture:audioContext?.state??"suspended"}),
      frameTimes:()=>[...frameTimes],
      creatureSceneStats:()=>({
        activeCount:creatureSystem.countActive(),
        visualCount:creatureVisuals.size,
        meshCount:Array.from(creatureVisuals.values()).reduce((total,root)=>total+root.getChildMeshes(false).length,0),
        sceneMeshCount:scene.meshes.filter(mesh=>(mesh.metadata as {wildruneCreatureId?:string}|null)?.wildruneCreatureId!==undefined).length
      }),
      cycleCreatureVisuals:(count:number)=>{
        if(!Number.isInteger(count)||count<0||count>20)throw new Error("Creature lifecycle test count must be between 0 and 20.");
        for(let index=0;index<count;index++)rebuildCreatureVisuals(activeRegionDefinition.id);
        return{
          activeCount:creatureSystem.countActive(),
          visualCount:creatureVisuals.size,
          sceneMeshCount:scene.meshes.filter(mesh=>(mesh.metadata as {wildruneCreatureId?:string}|null)?.wildruneCreatureId!==undefined).length
        };
      },
      setLowMemoryMode:(enabled:boolean|null)=>{
        lowMemoryOverride=enabled;
        syncRainEffect();
        return{lowMemory:isLowMemoryDevice(),rainCount:rainDrops.length};
      },
      cycleRegionScenes:(count:number)=>{
        if(!Number.isInteger(count)||count<1||count>20)throw new Error("Region lifecycle test count must be between 1 and 20.");
        const original=activeRegionDefinition.id;
        const collectGarbage=()=>{const gc=(window as Window & {gc?:()=>void}).gc;if(typeof gc==="function")gc();};
        const heapUsed=()=>((performance as Performance & {memory?:{usedJSHeapSize:number}}).memory?.usedJSHeapSize??Number.NaN);
        activateRegion("forgotten-hollow");
        activateRegion(original);
        collectGarbage();
        const sceneMeshesBefore=scene.meshes.length;
        const heapSamples:number[]=[heapUsed()];
        for(let index=0;index<count;index++){
          activateRegion(index%2===0?"forgotten-hollow":"ancient-reach");
          collectGarbage();
          heapSamples.push(heapUsed());
        }
        activateRegion(original);
        collectGarbage();
        const sceneMeshesAfter=scene.meshes.length;
        updateHud();
        return{regionId:activeRegionDefinition.id,sceneMeshesBefore,sceneMeshesAfter,heapSamples,heapAfter:heapUsed()};
      },
      characterSceneStats:()=>{
        const taggedMeshes=scene.meshes.filter(mesh=>mesh.metadata?.wildruneCharacterAssetId!==undefined);
        const taggedMaterials=new Set<Material>();
        const taggedTextures=new Set<object>();
        for(const mesh of taggedMeshes){
          const material=mesh.material;
          if(!material)continue;
          if(material instanceof MultiMaterial){
            for(const child of material.subMaterials){
              if(!child)continue;
              taggedMaterials.add(child);
              for(const texture of child.getActiveTextures())taggedTextures.add(texture);
            }
          }else{
            taggedMaterials.add(material);
            for(const texture of material.getActiveTextures())taggedTextures.add(texture);
          }
        }
        const inactive=(values:Iterable<{metadata?:unknown;uniqueId?:number}>)=>Array.from(values)
          .filter(value=>{
            const assetId=(value.metadata as {wildruneCharacterAssetId?:string}|null)?.wildruneCharacterAssetId;
            return typeof assetId==="string"&&assetId!==characterGender;
          })
          .map(value=>value.uniqueId??-1);
        return {
          activeCharacterId:characterGender,
          activeMeshCount:taggedMeshes.filter(mesh=>mesh.metadata?.wildruneCharacterAssetId===characterGender).length,
          activeMaterialCount:Array.from(taggedMaterials).filter(material=>material.metadata?.wildruneCharacterAssetId===characterGender).length,
          activeTextureCount:Array.from(taggedTextures).filter(texture=>(texture as {metadata?:{wildruneCharacterAssetId?:string}}).metadata?.wildruneCharacterAssetId===characterGender).length,
          inactiveCharacterMeshIds:inactive(scene.meshes),
          inactiveCharacterMaterialIds:inactive(scene.materials),
          inactiveCharacterTextureIds:inactive(scene.textures),
          switchCount:testCharacterSwitchCount
        };
      }
    };
    (window as Window & {__WILDRUNE_TEST__?:typeof hooks}).__WILDRUNE_TEST__=hooks;
  }

  updateHud();
  setLoadingStage("World ready.", 100);
  ui.loading.hidden=true;
  ui.state.textContent="3D world ready";
  ui.mainMenu.hidden=!mainMenuOpen;
  ui.menuSettingsLayer.hidden=true;
  ui.menuCreditsLayer.hidden=true;
  engine.runRenderLoop(()=>{
    const deltaSeconds=Math.min(engine.getDeltaTime()/1000,0.05);
    updateMusic(deltaSeconds);
    scene.render();
  });
  window.addEventListener("resize",()=>engine.resize());
  showMessage("Explore the Veiled Grove. Drag the view to look around.");
}

boot().catch(error=>{
  console.error(error);
  ui.loading.hidden=false;
  ui.loadingStatus.textContent="The world could not start. Check the message below.";
  ui.state.textContent="World failed to start";
  ui.message.textContent=error instanceof Error?error.message:"Unknown startup error";
  ui.message.classList.add("visible");
});
