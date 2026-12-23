import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const html=readFileSync("web/index.html","utf8");
const runtime=readFileSync("web/src/main3d.ts","utf8");
const css=readFileSync("web/styles.css","utf8");
for(const id of ["inventory-herb-count","inventory-grid","inventory-selection","inventory-remove-button"])
  assert.ok(html.includes('id="'+id+'"'),"inventory UI element exists: "+id);
for(const action of ["ui.inventoryGrid.addEventListener","inventory.transfer(source,index,quantity)","inventory.removeSlot(selectedInventorySlot,1)","renderInventory()"])
  assert.ok(runtime.includes(action),"inventory UI action is wired: "+action);
assert.ok(runtime.includes("slots.forEach((slot,index)=>"),"all 24 slots are rendered");
assert.ok(css.includes("grid-template-columns:repeat(4,minmax(0,1fr))"),"inventory uses a four-column touch grid");
assert.ok(css.includes("min-height:58px"),"inventory slot targets exceed minimum touch size");
console.log("WILDRUNE inventory UI contract passed.");
