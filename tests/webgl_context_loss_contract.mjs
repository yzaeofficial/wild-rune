import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const html=readFileSync(new URL("../web/index.html",import.meta.url),"utf8");
const runtime=readFileSync(new URL("../web/src/main3d.ts",import.meta.url),"utf8");
assert.ok(html.includes('id="graphics-recovery-layer"')&&html.includes('id="graphics-recovery-button"'),
  "A recoverable graphics-loss screen and restore action must exist.");
assert.ok(runtime.includes('canvas.addEventListener("webglcontextlost"')&&runtime.includes('canvas.addEventListener("webglcontextrestored"'),
  "The Babylon canvas must handle context loss and restoration events.");
assert.ok(runtime.includes("event.preventDefault()")&&runtime.includes("save()")&&runtime.includes("setPaused(true)"),
  "Context loss must preserve the last save and pause simulation.");
assert.ok(runtime.includes("ui.graphicsRecoveryLayer.hidden=false")&&runtime.includes("ui.graphicsRecoveryButton.focus()"),
  "Context loss must show and focus the recovery prompt.");
assert.ok(runtime.includes('ui.graphicsRecoveryButton.addEventListener("click",()=>window.location.reload())'),
  "The recovery action reloads from the last verified save.");
console.log("I3 PASS: WebGL context loss presents a recoverable saved-journey action.");
