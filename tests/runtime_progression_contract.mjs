import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const runtime = readFileSync(new URL("../web/src/main3d.ts", import.meta.url), "utf8");
const html = readFileSync(new URL("../web/index.html", import.meta.url), "utf8");

assert.ok(runtime.includes('const routeMarkerRoot = new TransformNode("next region route marker", scene)'),
  "The next-region marker must exist in the Veiled Grove.");
assert.ok(runtime.includes("routeMarkerRoot.setEnabled(false)"),
  "The route marker must begin hidden and be hidden after restart.");
assert.ok(runtime.includes("routeMarkerRoot.setEnabled(true)"),
  "Restoring the runestone must reveal the route marker.");
assert.ok(runtime.includes("function resetRestorationVisuals(): void"),
  "Restart must restore the dormant grove appearance.");
assert.ok(runtime.includes("restorationPlants.forEach(plant=>{") &&
  runtime.includes("plant.stem.setEnabled(false)") &&
  runtime.includes("plant.bloom.setEnabled(false)"),
  "Restart must hide restoration plants.");
assert.ok(runtime.includes("fireflies.forEach(mote=>mote.mesh.isVisible=false)"),
  "Restart must hide restoration fireflies.");

assert.ok(html.includes('id="graphics-button"'),
  "The pause menu must expose the graphics quality control.");
assert.ok(runtime.includes('let graphicsQuality: GraphicsQuality = "balanced"'),
  "Balanced graphics must be the default.");
assert.ok(runtime.includes('localStorage.getItem(SETTINGS_KEY)') &&
  runtime.includes('localStorage.setItem(SETTINGS_KEY'),
  "Graphics preference must load and save independently.");

console.log("WILDRUNE restoration and settings contract passed.");
