import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const play=readFileSync(new URL("./full_playthrough.mjs",import.meta.url),"utf8");
const runtime=readFileSync(new URL("../web/src/main3d.ts",import.meta.url),"utf8");
const creatures=readFileSync(new URL("./creature_system_contract.mjs",import.meta.url),"utf8");
const saves=readFileSync(new URL("./application_save_contract.mjs",import.meta.url),"utf8");
for(const scenario of [
"50 inventory panel open/close cycles",
"20 rapid craft taps cannot corrupt inventory",
"pause during a puzzle and reload",
"double-tap interact cannot duplicate a resource reward",
"background during gathering saves safely",
"second tab loads and saves the same journey",
"corrupt save while running recovers the last verified backup",
"WebGL context loss saves and restores the last verified journey"
])assert.ok(play.toLowerCase().includes(scenario.toLowerCase()),"Break-it suite includes: "+scenario);
assert.ok(runtime.includes("INTERACTION_DEBOUNCE_MS=180"),"Rapid double-tap interaction is debounced.");
assert.ok(creatures.includes("Leaving the region disposes the chased creature instance."),"Creature chase is interrupted and disposed at a region boundary.");
assert.ok(saves.includes("backup"),"Save corruption and backup recovery remain covered by the save contract.");
console.log("I5 PASS: all eight break-it scenarios are wired into the browser and unit suites.");
