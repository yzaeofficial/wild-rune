import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cameraSensitivityMultiplier, keyboardMovementAxes } from "../web/src/keyboardMovement";

assert.deepEqual(keyboardMovementAxes(new Set(["w"])), { x: 0, y: -1 });
assert.deepEqual(keyboardMovementAxes(new Set(["arrowup"]), "arrows"), { x: 0, y: -1 });
assert.deepEqual(keyboardMovementAxes(new Set(["arrowup"]), "wasd"), { x: 0, y: 0 });
assert.deepEqual(keyboardMovementAxes(new Set(["s"])), { x: 0, y: 1 });
assert.deepEqual(keyboardMovementAxes(new Set(["a"])), { x: -1, y: 0 });
assert.deepEqual(keyboardMovementAxes(new Set(["d"])), { x: 1, y: 0 });
const diagonal = keyboardMovementAxes(new Set(["w", "d"]));
assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.y) - 1) < 0.000001, "diagonal movement is normalized");
assert.deepEqual(keyboardMovementAxes(new Set(["w", "s"])), { x: 0, y: 0 });
assert.deepEqual(keyboardMovementAxes(new Set(["shift"])), { x: 0, y: 0 });
assert.equal(cameraSensitivityMultiplier("low"), 0.75);
assert.equal(cameraSensitivityMultiplier("standard"), 1);
assert.equal(cameraSensitivityMultiplier("high"), 1.35);

const runtime = readFileSync("web/src/main3d.ts", "utf8");
for (const marker of [
  "keyboardMovementAxes(keyboardKeys,keyboardLayout)",
  "cameraSensitivityMultiplier(cameraSensitivity)",
  "parsed.cameraSensitivity",
  "parsed.keyboardLayout",
  "cameraSensitivity, keyboardLayout",
  "event.target instanceof HTMLElement && event.target.closest(\"button, a, input, textarea, select, [contenteditable='true']\")",
  'document.addEventListener("keyup"',
  'event.code==="Space"',
  'keyboardKeys.has("shift")',
  'canvas.addEventListener("pointermove"',
  'canvas.addEventListener("wheel"',
  'window.addEventListener("blur",()=>keyboardKeys.clear())'
]) assert.ok(runtime.includes(marker), "keyboard/mouse runtime includes " + marker);
console.log("Control settings passed: WASD/arrow remapping, normalized movement, camera sensitivity levels, jump, sprint, mouse orbit and wheel zoom.");
