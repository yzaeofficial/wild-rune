import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const runtime = readFileSync(new URL("../web/src/main3d.ts", import.meta.url), "utf8");
const html = readFileSync(new URL("../web/index.html", import.meta.url), "utf8");

assert.ok(runtime.includes('const routeMarkerRoot = new TransformNode("next region route marker", scene)'),
  "The next-region marker must exist in the Veiled Grove.");
assert.ok(runtime.includes("routeMarkerRoot.setEnabled(false)"),
  "The route marker must begin hidden and be hidden after restart.");
assert.ok(runtime.includes("routeMarkerRoot.setEnabled(true)"),
  "Restoring the runestone must reveal the route marker.");
assert.ok(runtime.includes("function resetRestorationVisuals(): void"),
  "Restart must restore the dormant grove appearance.");
assert.ok(runtime.includes("restorationPlants.forEach(plant=>{") &&
  runtime.includes("plant.stem.setEnabled(false)") &&
  runtime.includes("plant.bloom.setEnabled(false)"),
  "Restart must hide restoration plants.");
assert.ok(runtime.includes("fireflies.forEach(mote=>mote.mesh.isVisible=false)"),
  "Restart must hide restoration fireflies.");

assert.ok(html.includes('id="close-puzzle-button"') && runtime.includes("ui.closePuzzle.addEventListener"),
  "The glyph console must be closable and reopenable without losing puzzle progress.");

assert.ok(html.includes('id="audio-button"') && runtime.includes("function startAmbientAudio()") && runtime.includes("function playTone(") && runtime.includes("audioContext.createBuffer") && runtime.includes("audioEnabled=!audioEnabled"),
  "Ambient audio, interaction tones, and a persistent audio toggle must be available.");

assert.ok(html.includes('id="graphics-button"'),
  "The pause menu must expose the graphics quality control.");
assert.ok(runtime.includes('let graphicsQuality: GraphicsQuality = "balanced"'),
  "Balanced graphics must be the default.");
assert.ok(runtime.includes('localStorage.getItem(SETTINGS_KEY)') &&
  runtime.includes('localStorage.setItem(SETTINGS_KEY'),
  "Graphics preference must load and save independently.");

assert.ok(runtime.includes("import { WorldRuntime } from \"./worldRuntime\"") && runtime.includes("const world = new WorldRuntime(game)") &&
  runtime.includes("saveApplicationSave(localStorage,currentApplicationSavePayload())") &&
  runtime.includes("loadApplicationSave(localStorage)") && runtime.includes("loadWorld(localStorage)") &&
  runtime.includes("migrateLegacyGroveSave(legacy)"),
  "The live browser runtime must use application save v1 while preserving and migrating existing WorldCore v2 and Grove saves.");
assert.ok(runtime.includes("autosaveElapsed>=8") &&
  runtime.includes("unsavedX*unsavedX+unsavedZ*unsavedZ>=0.64"),
  "Meaningful player movement must be autosaved during active play.");
assert.ok(runtime.includes("lastSavedX=world.status.x") && runtime.includes("lastSavedZ=world.status.z"),
  "A successful save must update the autosave movement baseline.");
const saveStart = runtime.indexOf("function save(): boolean");
const saveEnd = runtime.indexOf("function removeSave(): boolean", saveStart);
assert.ok(saveStart >= 0 && saveEnd > saveStart,
  "The save implementation must remain discoverable for autosave contract checks.");
const saveBlock = runtime.slice(saveStart, saveEnd);
assert.ok(saveBlock.includes("autosaveElapsed=0") && saveBlock.includes("return false"),
  "A failed autosave must wait before retrying instead of writing every frame.");

assert.ok(html.includes('id="character-button"') && html.includes('id="skin-button"') && html.includes('id="hair-button"') && html.includes('id="hair-style-button"'),
  "The pause menu must expose skin and hair customization controls.");
const styles = readFileSync(new URL("../web/styles.css", import.meta.url), "utf8");
assert.ok(styles.includes("max-height:calc(100% - 8px)") && styles.includes("overflow-y:auto"),
  "The pause menu must remain scrollable on short landscape screens.");
assert.ok(runtime.includes('const CHARACTER_KEY = "wildrune.character.v1"') &&
  runtime.includes('url.searchParams.set("character",characterGender)') &&
  runtime.includes('if (!save()) {') &&
  runtime.includes("skinPalette") && runtime.includes("hairPalette"),
  "Character appearance preferences must use explicit skin and hair palettes.");
assert.ok(runtime.includes("applyCharacterAppearance()") &&
  runtime.includes('name:"wildrune_skin"') && runtime.includes('name:"wildrune_hair"') &&
  runtime.includes("findAppearanceSlot(subMaterial.name,mesh.name)") &&
  runtime.includes("wildrune_hair(?:\\.\\d+)?") &&
  runtime.includes("source instanceof MultiMaterial"),
  "Skin and hair choices must update the authored character material slots.");
assert.ok(runtime.includes("skinIndex=(skinIndex+1)%skinPalette.length") &&
  runtime.includes("hairIndex=(hairIndex+1)%hairPalette.length") &&
  runtime.includes("hairStyleIndex=(hairStyleIndex+1)%hairStyleSaveIds.length") &&
  runtime.includes("WILDRUNE_HAIR_STYLE_[1-2]") &&
  runtime.includes("mesh.name.match(/_(\\d+)$/)"),
  "Customization controls must cycle through supported appearance options.");


assert.ok(html.includes('id="inventory-button"') && html.includes('id="inventory-layer"') &&
  html.includes('id="inventory-wood-count"') && html.includes('id="inventory-stone-count"'),
  "The player must have an inventory panel showing collected resources.");
assert.ok(runtime.includes("function setInventoryOpen(value:boolean):void") &&
  runtime.includes('ui.inventoryPuzzle.textContent=') && runtime.includes('ui.inventoryRunestone.textContent=') &&
  runtime.includes("!paused && !inventoryOpen && !puzzlePanelOpen && dt>0") &&
  runtime.includes('if(event.key==="Escape"){ '.trim()) && runtime.includes("if(inventoryOpen){event.preventDefault();setInventoryOpen(false);return;}") && runtime.includes("if(puzzlePanelOpen){event.preventDefault();ui.closePuzzle.click();return;}") &&
  runtime.includes("ui.closeInventory.focus()") && runtime.includes("ui.inventory.focus()"),
  "Inventory must show progression state, suspend gameplay input, and support keyboard dismissal with focus return.");

assert.ok(html.includes('id="objective-compass-arrow"') && html.includes('id="objective-distance"'),
  "The objective panel must expose a compass and destination distance.");
assert.ok(runtime.includes("const bearing=Math.atan2(dx,dz)-cameraYaw") &&
  runtime.includes('ui.objectiveArrow.style.transform="rotate("') &&
  runtime.includes('ui.objectiveDistance.textContent=distance.toFixed(1)+" m"'),
  "The objective compass must point toward the current destination relative to the camera and show distance.");
assert.ok(runtime.includes("region.resourceNodes.filter") && runtime.includes("region.discoveries.filter") &&
  runtime.includes("region.exitPoint") && runtime.includes("world.transitionToNext()"),
  "Objective guidance must cover resources, discoveries, puzzles, runestones and region exits.");
assert.ok(runtime.includes('import { RegionSceneManager } from "./regionSceneManager"') &&
  runtime.includes("regionSceneManager.activate(regionId)") &&
  runtime.includes("function activateRegion(") &&
  runtime.includes("function syncRegionSceneVisuals()"),
  "The active region must switch scenes and synchronize saved progress into its visual objects.");
assert.ok(runtime.includes("function openPuzzle()") && runtime.includes("world.setFlowGate") &&
  runtime.includes("world.setReflectorAngle"),
  "Flow-routing and light-alignment regions must have working puzzle controls.");
assert.ok(styles.includes(".objective-guidance") && styles.includes(".objective-compass i"),
  "The objective compass must have a visible responsive presentation.");


assert.ok(html.includes('id="interact-button"') &&
  runtime.includes('ui.interact.addEventListener("click",interact)'),
  "The contextual interaction control must be reachable from the touch UI.");
assert.ok(runtime.includes("function interact():void") &&
  runtime.includes("activeCreatureId=nearbyCreature?.id??null") &&
  runtime.includes("activeTarget=nearExit?-1:nearGuide?-3:nearCraftingStation?-2:activeCreatureId?-4:(regularTarget||herbTarget)") &&
  runtime.includes("activeTarget===-4&&activeCreatureId") &&
  runtime.includes("ui.interact.hidden=activeTarget===0||paused||inventoryOpen||puzzlePanelOpen"),
  "The interaction control must select the nearest valid target and hide when no interaction is available or gameplay is suspended.");
assert.ok(runtime.includes("const result = world.interact(activeTarget)") &&
  runtime.includes('ui.interact.setAttribute("aria-label"'),
  "Interaction must update WorldCore state and expose an accessible action label.");


assert.ok(runtime.includes("!paused && !inventoryOpen && !puzzlePanelOpen && dt>0") &&
  runtime.includes("ui.interact.hidden=activeTarget===0||paused||inventoryOpen||puzzlePanelOpen") &&
  runtime.includes("puzzlePanelOpen=false;ui.puzzle.hidden=true"),
  "Opening a puzzle suspends movement and interaction, and solving it closes the puzzle panel.");

console.log("WILDRUNE restoration, settings, autosave, inventory and customization contract passed.");

assert.ok(runtime.includes('get("DEV_CHARACTER_FALLBACK") === "1"') &&
  runtime.includes('["localhost", "127.0.0.1", "::1"].includes(window.location.hostname)') &&
  runtime.includes("devFallbackRequested && devFallbackHost"),
  "The development character fallback must require an explicit flag on a loopback host.");
assert.ok(runtime.includes("createDevCharacter(scene, player)") &&
  runtime.includes("Development mannequin active. This is not release art.") &&
  runtime.includes("if (!DEV_CHARACTER_FALLBACK_ENABLED && !runtimeSkeleton)"),
  "The fallback must remain dev-only while release skeleton validation stays mandatory.");

assert.ok(runtime.includes("ui.mainMenu.hidden=!mainMenuOpen") &&
  runtime.includes("let mainMenuOpen = !launchDirectly"),
  "A direct New Game reload must keep the title menu hidden instead of covering active gameplay.");


assert.ok(runtime.includes('import { REGION_BY_ID, REGION_ORDER } from "./regions"') &&
  runtime.includes('const ACTIVE_REGION = REGION_BY_ID["veiled-grove"]') &&
  runtime.includes("ACTIVE_REGION.terrain.pathPoints") &&
  runtime.includes("ACTIVE_REGION.vegetation.treeSpots") &&
  runtime.includes("ACTIVE_REGION.resourceNodes") &&
  runtime.includes("ACTIVE_REGION.runestone.position") &&
  runtime.includes("ACTIVE_REGION.spiritSpawns[0]"),
  "The Veiled Grove builder must consume its region manifest rather than duplicate scene coordinates.");

assert.ok(runtime.includes("footstepBuffer = audioContext.createBuffer") &&
  runtime.includes("function playFootstep(): void") &&
  runtime.includes("footstepsElapsed >= interval") &&
  runtime.includes("ACTIVE_REGION.ambience.noiseLowpassHz") &&
  runtime.includes("activeRegionDefinition.ambience.dripIntervalMs"),
  "Procedural footsteps and data-driven environmental ambience must be available without external audio assets.");
assert.ok(runtime.includes("[1,2].some(style=>!availableHairStyles.has(style))"),
  "The authored character runtime must validate both cut-ladder hairstyle slots.");

assert.ok(runtime.includes("QUEST_COMPLETION_REWARD")&&runtime.includes("acceptedQuests.has(activeRegionDefinition.id)")&&runtime.includes("Restoration quest complete"),
  "An accepted regional quest must grant its completion reward when the runestone is restored.");

assert.ok(html.includes('id="inventory-wardrobe-button"')&&html.includes('id="wardrobe-panel"')&&html.includes('id="wardrobe-items"')&&
  runtime.includes("function renderWardrobe():void")&&runtime.includes("purchaseCosmetic(cosmeticState,item.id,progression.currency)")&&
  runtime.includes("cosmetics:cosmeticState")&&runtime.includes("grantProgression(5,1)")&&runtime.includes("grantProgression(2,1)"),
  "The wardrobe must unlock and equip three cosmetics using currency earned from gathering and quests, with save persistence.");

assert.ok(runtime.includes('hasValidSave&&!window.confirm("Start a new journey? Your current save will be kept as a backup.")'),"New Game must require confirmation when a valid save exists.");
