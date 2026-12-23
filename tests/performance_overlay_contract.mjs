import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const html=readFileSync("web/index.html","utf8");
const css=readFileSync("web/styles.css","utf8");
const runtime=readFileSync("web/src/main3d.ts","utf8");
for(const id of ["menu-debug-overlay-button","debug-overlay-button","performance-overlay","performance-fps","performance-p50","performance-p95","performance-memory"])
  assert.ok(html.includes('id="'+id+'"'),"performance UI exists: "+id);
for(const action of ["ui.menuDebugOverlay.addEventListener","ui.debugOverlay.addEventListener","toggleDebugOverlay","ui.performanceOverlay.hidden=!debugOverlayEnabled"])
  assert.ok(runtime.includes(action),"performance overlay action is wired: "+action);
for(const metric of ["frameTimes.push","percentile(0.50)","percentile(0.95)","usedJSHeapSize"])
  assert.ok(runtime.includes(metric),"performance metric is calculated: "+metric);
assert.ok(runtime.includes("debugOverlay: debugOverlayEnabled"),"overlay setting persists");
assert.ok(css.includes(".performance-overlay")&&css.includes("body.high-contrast .performance-overlay"),"overlay has high-contrast styling");
console.log("WILDRUNE performance overlay contract passed.");
