import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html=readFileSync("web/index.html","utf8");
const css=readFileSync("web/styles.css","utf8");
const runtime=readFileSync("web/src/main3d.ts","utf8");
const visual=readFileSync("tests/visual_screenshots.mjs","utf8");
const playthrough=readFileSync("tests/full_playthrough.mjs","utf8");
const workflow=readFileSync(".github/workflows/wasm-ci.yml","utf8");
for(const id of ["menu-text-size-button","menu-contrast-button","text-size-button","contrast-button"])
  assert.ok(html.includes('id="'+id+'"'),"accessibility setting exists: "+id);
for(const action of ["ui.textSize.addEventListener","ui.menuTextSize.addEventListener","ui.contrast.addEventListener","ui.menuContrast.addEventListener"])
  assert.ok(runtime.includes(action),"accessibility control is wired: "+action);
assert.ok(runtime.includes("textSize, highContrast"),"accessibility settings persist");
assert.ok(runtime.includes('classList.toggle("large-text"'),"large text class is applied");
assert.ok(runtime.includes('classList.toggle("high-contrast"'),"high contrast class is applied");
assert.ok(css.includes("body.large-text")&&css.includes("body.high-contrast"),"accessibility styles exist");
assert.ok(runtime.includes('let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;'),"first launch respects the operating system reduced-motion preference");
assert.ok(runtime.includes('document.body.classList.toggle("reduced-motion", reducedMotion)') && css.includes("body.reduced-motion *") && css.includes("transition-duration:0.01ms!important"),"reduced-motion preference suppresses CSS motion");
assert.ok(runtime.includes("ui.reducedMotion.addEventListener(\"click\",toggleReducedMotion)") && runtime.includes("ui.menuReducedMotion.setAttribute(\"aria-pressed\",String(reducedMotion))"),"reduced-motion setting remains available and accessible in both settings screens");
assert.ok(css.includes(".quest-journal-button { margin-top:10px; min-height:44px"),"quest journal button meets the 44px touch target minimum");
assert.ok(css.includes(".main-menu-card button { min-height:44px; margin-top:6px"),"compact landscape menu buttons meet the 44px touch target minimum");
assert.ok(css.includes(".wood-dot { width:8px")&&css.includes(".stone-dot { width:9px"),"resource icons use distinct shapes");
assert.ok(html.includes('class="sr-only"> wood')&&html.includes('class="sr-only"> stone'),"resource names are available to assistive technology");
assert.ok(visual.includes("axe.run(document)")&&playthrough.includes("axe.run(document)")&&workflow.includes("axe-core@4.10.3"),"axe-core runs against the visible UI screens in both screenshot and full-playthrough CI.");
console.log("WILDRUNE accessibility settings contract passed.");

assert.ok(runtime.includes("canvas.tabIndex=0"),"The Babylon canvas uses sequential keyboard focus order rather than a positive tabindex.");
