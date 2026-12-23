import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizeJoystickInput } from "../web/src/touchInput";

assert.deepEqual(normalizeJoystickInput(0, 0, 100), { offsetX: 0, offsetY: 0, axisX: 0, axisY: 0 });
assert.deepEqual(normalizeJoystickInput(5, 5, 100), { offsetX: 5, offsetY: 5, axisX: 0, axisY: 0 }, "dead zone suppresses accidental drift");
assert.deepEqual(normalizeJoystickInput(100, 0, 100), { offsetX: 100, offsetY: 0, axisX: 1, axisY: 0 });
assert.deepEqual(normalizeJoystickInput(-200, 0, 100), { offsetX: -100, offsetY: 0, axisX: -1, axisY: 0 }, "knob stays inside radius");
const diagonal = normalizeJoystickInput(100, 100, 100);
assert.ok(Math.abs(Math.hypot(diagonal.axisX, diagonal.axisY) - 1) < 0.000001, "diagonal input is normalized");
assert.ok(Math.hypot(diagonal.offsetX, diagonal.offsetY) <= 100.000001, "diagonal knob stays inside radius");
assert.deepEqual(normalizeJoystickInput(Number.NaN, 10, 100), { offsetX: 0, offsetY: 0, axisX: 0, axisY: 0 });
assert.deepEqual(normalizeJoystickInput(10, 10, 0), { offsetX: 0, offsetY: 0, axisX: 0, axisY: 0 });

const runtime = readFileSync("web/src/main3d.ts", "utf8");
const html = readFileSync("web/index.html", "utf8");
const css = readFileSync("web/styles.css", "utf8");
for (const marker of [
  "normalizeJoystickInput(dx,dy,rect.width*0.34)",
  'ui.joystick.addEventListener("pointerdown"',
  'ui.joystick.addEventListener("pointercancel",releaseStick)',
  'ui.joystick.addEventListener("lostpointercapture",releaseStick)',
  "ui.joystick.setPointerCapture(event.pointerId)",
  'canvas.addEventListener("pointermove"',
  'canvas.addEventListener("wheel"',
  'ui.sprint.addEventListener("pointerdown"',
  'ui.jump.addEventListener("click"',
  'ui.interact.addEventListener("click",interact)'
]) assert.ok(runtime.includes(marker), "touch runtime includes " + marker);
for (const id of ["joystick","jump-button","sprint-button","interact-button","game-canvas"]) {
  assert.ok(html.includes('id="' + id + '"'), "touch target exists: " + id);
}
assert.ok(css.includes("touch-action:none"), "touch browser gestures are disabled over the game surface");
console.log("Mobile touch controls passed: bounded joystick, dead zone, normalized diagonals, pointer capture/cancel, camera drag/zoom, jump, sprint and interaction.");
