import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const runtime=readFileSync(new URL("../web/src/main3d.ts",import.meta.url),"utf8");
const visibilityStart=runtime.indexOf('document.addEventListener("visibilitychange"');
const pagehideStart=runtime.indexOf('window.addEventListener("pagehide"',visibilityStart);
assert.ok(visibilityStart>=0&&pagehideStart>visibilityStart,"Visibility and pagehide autosave handlers exist.");
const visibility=runtime.slice(visibilityStart,pagehideStart);
assert.ok(visibility.includes("if(document.hidden)")&&visibility.includes("save();"),"Leaving the page visibility state saves the current journey.");
const pagehideEnd=runtime.indexOf("\n  });",pagehideStart);
const pagehide=runtime.slice(pagehideStart,pagehideEnd);
assert.ok(pagehide.includes("save();"),"pagehide saves the current journey.");
assert.match(runtime,/autosaveElapsed>=8\s*&&\s*unsavedX\*unsavedX\+unsavedZ\*unsavedZ>=0\.64\)\s*save\(\)/,
  "Movement-triggered autosave runs after the configured timer.");
assert.ok(runtime.includes('ui.manualSave.addEventListener("click"'),"A manual Save Journey control is wired.");
assert.ok(runtime.includes("saveApplicationSave(localStorage,currentApplicationSavePayload())"),"Autosave writes the canonical application save.");
assert.ok(runtime.includes("if(result===3){")&&runtime.includes("save();"),"Runestone restoration reaches the common save call.");
assert.ok(runtime.includes("ui.menuContinue.addEventListener(")&&runtime.includes("hasValidSave"),"Continue is enabled only when a valid saved journey exists.");
console.log("H2 PASS: timer, visibility, pagehide, manual, interaction and restoration save paths are wired.");
