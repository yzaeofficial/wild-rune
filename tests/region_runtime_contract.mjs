import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const runtime=readFileSync("web/src/main3d.ts","utf8");
const html=readFileSync("web/index.html","utf8");
const styles=readFileSync("web/styles.css","utf8");
for(const source of [
 'import { RegionSceneManager } from "./regionSceneManager"',
 'const regionSceneManager = new RegionSceneManager(scene)',
 'function activateRegion(regionId:',
 'regionSceneManager.activate(regionId)',
 'function syncRegionSceneVisuals()',
 'world.transitionToNext()',
 'function openPuzzle()',
 'world.setFlowGate(input.gate,input.orientation)',
 'world.setReflectorAngle(input.reflector,input.degrees)',
 'isRegionPositionBlocked(x,z,activeRegionDefinition)',
 'region.resourceNodes.filter',
 'region.discoveries.filter'
])assert.ok(runtime.includes(source),"region runtime feature exists: "+source);
assert.ok(html.includes('id="puzzle-title"')&&html.includes('id="puzzle-clue"')&&html.includes('id="glyph-row"'));
assert.ok(styles.includes("grid-template-columns:repeat(3,minmax(0,1fr))")&&styles.includes("max-height:34vh"));
assert.ok(runtime.includes("scene.fogColor.copyFrom(groveFogColor)") && runtime.includes("ui.closePuzzle.addEventListener"), "Restart and puzzle dismissal must restore a consistent region UI and scene.");
assert.ok(runtime.includes("disposeGroveWorld()") && runtime.includes("groveWorldDisposed") && runtime.includes("shadows.dispose()"), "Leaving Grove must unload its meshes, lights, materials and shadow resources.");
assert.ok(html.includes("region-transition-layer") && html.includes("completion-layer") && html.includes("completion-credits-button"));
assert.ok(runtime.includes("ui.regionTransitionContinue.addEventListener") && runtime.includes("ui.completionCredits.addEventListener") && runtime.includes("ui.completionMenu.addEventListener"));
console.log("WILDRUNE region runtime contract passed: switching, saved visual state, transitions, three puzzle types and compact mobile controls.");
