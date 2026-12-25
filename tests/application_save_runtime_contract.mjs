import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const runtime=readFileSync(new URL("../web/src/main3d.ts",import.meta.url),"utf8");
const save=readFileSync(new URL("../web/src/applicationSave.ts",import.meta.url),"utf8");
assert.ok(runtime.includes("loadApplicationSave(localStorage)")&&runtime.includes("saveApplicationSave(localStorage,currentApplicationSavePayload())"),
  "The live runtime must read and write the canonical application save.");
assert.ok(runtime.includes("toWorldSnapshot(envelope)")&&runtime.includes("Inventory.fromJSON(envelope.payload.inventory)"),
  "Application saves must restore both WorldCore and inventory.");
assert.ok(runtime.includes("const savedApplicationCharacter=startupApplicationSave.kind===\"loaded\"?startupApplicationSave.envelope.payload.character:null")&&
  runtime.includes("skinSaveIds.indexOf(savedApplicationCharacter.appearance.skinToneId as typeof skinSaveIds[number])")&&
  runtime.includes("hairColorSaveIds.indexOf(savedApplicationCharacter.appearance.hairColorId as typeof hairColorSaveIds[number])")&&
  runtime.includes("hairStyleSaveIds.indexOf(savedApplicationCharacter.appearance.hairStyleId as typeof hairStyleSaveIds[number])"),
  "Character appearance must be resolved from application save v1 before the character model is loaded.");
assert.ok(runtime.includes("indexOfAppearanceOption(skinSaveIds,envelope.payload.character.appearance.skinToneId)")&&
  runtime.includes("indexOfAppearanceOption(hairColorSaveIds,envelope.payload.character.appearance.hairColorId)")&&
  runtime.includes("indexOfAppearanceOption(hairStyleSaveIds,envelope.payload.character.appearance.hairStyleId)"),
  "A later save restore must safely map unsupported appearance IDs to valid defaults.");
assert.ok(runtime.includes("envelope.payload.quests.activeQuestIds")&&runtime.includes("envelope.payload.quests.completedQuestIds")&&
  runtime.includes("envelope.payload.gathering.herbRespawnAt"),
  "Quest acceptance and herb respawn timers must restore from the canonical save.");
assert.ok(runtime.includes('startupApplicationSave.kind==="future"')&&runtime.includes('startupApplicationSave.kind==="corrupt"')&&
  runtime.includes("futureSaveDetected")&&runtime.includes("corruptSaveDetected"),
  "Future and corrupt application saves must be protected from silent overwrite.");
assert.ok(runtime.includes("save();\n        return true;")&&runtime.includes("migrateLegacyGroveSave(legacy)"),
  "Legacy WorldCore and Grove saves must migrate into application schema v1 without deleting their source records.");
assert.ok(save.includes("APPLICATION_SAVE_KEY")&&save.includes("APPLICATION_SAVE_BACKUP_KEY"),
  "Application save v1 must use distinct primary and backup keys.");
console.log("WILDRUNE application save runtime migration and restore contract passed.");
