import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const html=readFileSync(new URL("../web/index.html",import.meta.url),"utf8");
const runtime=readFileSync(new URL("../web/src/main3d.ts",import.meta.url),"utf8");
const ids=[
"loading-layer","main-menu-layer","menu-new-game","menu-continue","character-creation-layer","menu-settings-layer","menu-credits-layer",
"objective-title","objective-compass-arrow","inventory-button","inventory-layer","crafting-panel","quest-journal-layer","guide-dialogue-layer",
"puzzle-layer","region-transition-layer","completion-layer","pause-layer","manual-save-button","orientation-overlay","status-message"
];
for(const id of ids)assert.ok(html.includes('id="'+id+'"'),"Required reachable screen/control is missing: "+id);
for(const route of [
'ui.menuNewGame.addEventListener("click"',
'ui.menuContinue.addEventListener("click"',
'ui.menuCharacter.addEventListener("click"',
'ui.menuSettings.addEventListener("click"',
'ui.menuCredits.addEventListener("click"',
'ui.inventory.addEventListener("click"',
'ui.questButton.addEventListener("click",openQuestJournal)',
'ui.pause.addEventListener("click"',
'ui.resume.addEventListener("click"',
'ui.manualSave.addEventListener("click",()=>{showMessage(save()?"Journey saved.":"Unable to save this journey. Check browser storage.");})',
'ui.regionTransitionContinue.addEventListener("click"',
'ui.completionCredits.addEventListener("click"',
'ui.completionMenu.addEventListener("click"',
'ui.closePuzzle.addEventListener("click"'
])assert.ok(runtime.includes(route),"Required screen route is missing: "+route);
assert.ok(runtime.includes("function openQuestJournal():void")&&runtime.includes("function closeQuestJournal():void"),"Quest journal has open and return paths.");
assert.ok(runtime.includes("saveApplicationSave")&&runtime.includes("loadApplicationSave"),"Save and Continue are connected to the canonical save layer.");
console.log("G1 PASS: title, character, gameplay, settings, inventory, crafting, journal, guide, puzzle, transition, pause, manual save, completion and credits routes exist.");
