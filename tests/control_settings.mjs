import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cameraSensitivityMultiplier, keyboardMovementAxes } from "../web/src/keyboardMovement";

assert.deepEqual(keyboardMovementAxes(new Set(["w"]), "wasd"), { x: 0, y: -1 });
assert.deepEqual(keyboardMovementAxes(new Set(["arrowup"]), "arrows"), { x: 0, y: -1 });
assert.deepEqual(keyboardMovementAxes(new Set(["w"]), "arrows"), { x: 0, y: 0 });
assert.deepEqual(keyboardMovementAxes(new Set(["arrowup"]), "wasd"), { x: 0, y: 0 });
assert.equal(cameraSensitivityMultiplier("low"), 0.75);
assert.equal(cameraSensitivityMultiplier("standard"), 1);
assert.equal(cameraSensitivityMultiplier("high"), 1.35);

const html = readFileSync("web/index.html", "utf8");
const runtime = readFileSync("web/src/main3d.ts", "utf8");
for (const id of ["menu-camera-sensitivity-button","menu-keyboard-layout-button","camera-sensitivity-button","keyboard-layout-button"]) {
  assert.ok(html.includes('id="' + id + '"'), "settings control exists: " + id);
}
assert.ok(runtime.includes('ui.cameraSensitivity.addEventListener("click",cycleCameraSensitivity)'));
assert.ok(runtime.includes('ui.menuKeyboardLayout.addEventListener("click",cycleKeyboardLayout)'));
assert.ok(runtime.includes("cameraSensitivity, keyboardLayout"), "both settings persist locally");
assert.ok(runtime.includes("cameraSensitivityMultiplier(cameraSensitivity)"), "sensitivity affects camera input");
console.log("Control settings passed: persistent sensitivity and keyboard layout presets are reachable from menu and pause settings.");
