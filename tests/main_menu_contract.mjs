import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync("web/index.html", "utf8");
const runtime = readFileSync("web/src/main3d.ts", "utf8");
for (const id of [
  "main-menu-layer","menu-new-game","menu-continue","menu-settings","menu-credits",
  "menu-settings-layer","menu-credits-layer","menu-graphics-button","menu-audio-button",
  "menu-settings-back","menu-credits-back"
]) assert.ok(html.includes('id="'+id+'"'), "menu element exists: "+id);
for (const action of [
  "ui.menuNewGame.addEventListener","ui.menuContinue.addEventListener",
  "ui.menuSettings.addEventListener","ui.menuCredits.addEventListener",
  "ui.menuGraphics.addEventListener","ui.menuAudio.addEventListener"
]) assert.ok(runtime.includes(action), "menu action is wired: "+action);
assert.ok(runtime.includes("hasValidSave = load()"), "Continue availability follows validated save loading");
assert.ok(runtime.includes("ui.menuContinue.disabled = !hasValidSave"), "Continue is disabled without a valid save");
assert.ok(runtime.includes("mainMenuOpen = true"), "game opens at the main menu");
assert.ok(runtime.includes("resetRestorationVisuals()"), "New Game resets restored grove visuals");
console.log("WILDRUNE main menu contract passed.");
