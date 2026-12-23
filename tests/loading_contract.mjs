import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html=readFileSync("web/index.html","utf8");
const runtime=readFileSync("web/src/main3d.ts","utf8");
for(const id of ["loading-layer","loading-status","loading-progress","loading-bar"])
  assert.ok(html.includes('id="'+id+'"'),"loading UI element exists: "+id);
for(const stage of [
  'setLoadingStage("Loading the gameplay core…", 5)',
  'setLoadingStage("Gameplay core ready. Preparing graphics…", 25)',
  'setLoadingStage("Creating the world scene…", 38)',
  'setLoadingStage("Loading the traveler…", 55)',
  'setLoadingStage("World ready.", 100)'
]) assert.ok(runtime.includes(stage),"real load stage is wired: "+stage);
assert.ok(runtime.includes("ui.loading.hidden=true"),"loading layer closes after scene readiness");
console.log("WILDRUNE loading-stage contract passed.");
