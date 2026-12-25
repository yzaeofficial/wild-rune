import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync("web/index.html", "utf8");
const runtime = readFileSync("web/src/main3d.ts", "utf8");
for (const id of [
  "main-menu-layer","menu-new-game","menu-continue","menu-settings","menu-credits",
  "menu-settings-layer","menu-credits-layer","menu-graphics-button","menu-audio-button",
  "menu-settings-back","menu-credits-back","menu-character","character-creation-layer","creation-character-button","creation-skin-button","creation-hair-button","creation-style-button","creation-done-button"
]) assert.ok(html.includes('id="'+id+'"'), "menu element exists: "+id);
for (const action of [
  "ui.menuNewGame.addEventListener","ui.menuContinue.addEventListener",
  "ui.menuSettings.addEventListener","ui.menuCredits.addEventListener",
  "ui.menuGraphics.addEventListener","ui.menuAudio.addEventListener","ui.menuCharacter.addEventListener","ui.creationCharacter.addEventListener","ui.creationSkin.addEventListener","ui.creationHair.addEventListener","ui.creationStyle.addEventListener","ui.creationDone.addEventListener"
]) assert.ok(runtime.includes(action), "menu action is wired: "+action);
assert.ok(runtime.includes("hasValidSave = load()"), "Continue availability follows validated save loading");
assert.ok(runtime.includes("ui.menuContinue.disabled = !hasValidSave"), "Continue is disabled without a valid save");
assert.ok(runtime.includes("let mainMenuOpen = !launchDirectly") && runtime.includes("START_AFTER_RELOAD_KEY"), "game opens at the main menu unless a deliberate restart is resuming directly.");
assert.ok(runtime.includes("window.location.reload()") && runtime.includes("world.reset()"), "New Game and Restart rebuild the Grove after unloading its previous scene.");
assert.ok(runtime.includes("resetRestorationVisuals()"), "New Game resets restored grove visuals");
assert.ok(!html.includes("Pants 03 and Shoes 02 asset packs (CC-BY)"), "credits do not present excluded diagnostic CC-BY assets as shipped runtime assets");
assert.ok(html.includes('id="completion-layer"') && html.includes('id="completion-credits-button"'), "ending completion screen exposes the credits action");
assert.ok(runtime.includes("ui.completionCredits.addEventListener") && runtime.includes("ui.completionMenu.addEventListener"), "ending screen actions are wired");
assert.ok(runtime.includes("creditsFromCompletion=true") && runtime.includes("ui.completionLayer.hidden=false"), "credits can return to the completion screen");
assert.ok(html.includes('href="./ATTRIBUTIONS.md"')&&html.includes('id="credits-list"'), "credits link to the shipped attribution record and render its generated entries.");
assert.ok(runtime.includes("ui.creationCharacter.textContent=ui.character.textContent"), "character creation mirrors the current character choice");
console.log("WILDRUNE main menu contract passed.");
