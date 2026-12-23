import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { keyboardMovementAxes } from "../web/src/keyboardMovement";

assert.deepEqual(keyboardMovementAxes(new Set(["w"])), { x: 0, y: -1 });
assert.deepEqual(keyboardMovementAxes(new Set(["arrowup"])), { x: 0, y: -1 });
assert.deepEqual(keyboardMovementAxes(new Set(["s"])), { x: 0, y: 1 });
assert.deepEqual(keyboardMovementAxes(new Set(["a"])), { x: -1, y: 0 });
assert.deepEqual(keyboardMovementAxes(new Set(["d"])), { x: 1, y: 0 });
const diagonal = keyboardMovementAxes(new Set(["w", "d"]));
assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.y) - 1) < 0.000001, "diagonal movement is normalized");
assert.deepEqual(keyboardMovementAxes(new Set(["w", "s"])), { x: 0, y: 0 });
assert.deepEqual(keyboardMovementAxes(new Set(["shift"])), { x: 0, y: 0 });

const runtime = readFileSync("web/src/main3d.ts", "utf8");
for (const marker of [
  "keyboardMovementAxes(keyboardKeys)",
  "event.target instanceof HTMLElement && event.target.closest(\"button, a, input, textarea, select, [contenteditable='true']\")",
  'document.addEventListener("keyup"',
  'event.code==="Space"',
  'keyboardKeys.has("shift")',
  'canvas.addEventListener("pointermove"',
  'canvas.addEventListener("wheel"',
  'window.addEventListener("blur",()=>keyboardKeys.clear())'
]) assert.ok(runtime.includes(marker), "keyboard/mouse runtime includes " + marker);
console.log("Keyboard/mouse controls passed: WASD, arrows, normalized diagonals, jump, sprint, mouse orbit and wheel zoom.");
