import assert from "node:assert/strict";
import { resolve, dirname } from "node:path";
import { pathToFileURL } from "node:url";

const modulePath = resolve(process.argv[2] ?? "build/wasm/wildrune.js");
const moduleUrl = pathToFileURL(modulePath).href;
const factory = (await import(moduleUrl)).default;
const game = await factory({
  locateFile: (fileName) => resolve(dirname(modulePath), fileName)
});

function walkTo(targetX, targetZ) {
  for (let step = 0; step < 500; step += 1) {
    const dx = targetX - game._wr_player_x();
    const dz = targetZ - game._wr_player_z();
    const distance = Math.hypot(dx, dz);
    if (distance <= 1.4) return;
    game._wr_move(dx / distance, dz / distance, 0.1);
    game._wr_update(0.1);
  }
  assert.fail("WASM player did not reach the requested test target");
}

game._wr_reset();
assert.equal(game._wr_wood(), 0);
assert.equal(game._wr_stone(), 0);
assert.equal(game._wr_can_interact(1), 0);

walkTo(-4.5, 5.5);
assert.equal(game._wr_can_interact(1), 1);
assert.equal(game._wr_interact(1), 1);
assert.equal(game._wr_wood(), 1);
assert.equal(game._wr_interact(1), 8);

walkTo(-1.5, 2.5);
assert.equal(game._wr_interact(2), 1);
walkTo(1.5, 0.5);
assert.equal(game._wr_interact(3), 1);
assert.equal(game._wr_stone(), 2);

walkTo(8, -3);
assert.equal(game._wr_interact(5), 6);

walkTo(4.5, -0.5);
assert.equal(game._wr_interact(4), 2);
assert.equal(game._wr_activate_glyph(0), 3);
assert.equal(game._wr_activate_glyph(1), 1);
assert.equal(game._wr_activate_glyph(0), 1);
assert.equal(game._wr_activate_glyph(2), 2);
assert.equal(game._wr_puzzle_solved(), 1);

walkTo(8, -3);
assert.equal(game._wr_interact(5), 3);
assert.equal(game._wr_runestone_restored(), 1);
assert.equal(game._wr_wood(), 0);
assert.equal(game._wr_stone(), 0);

const saved = {
  x: game._wr_player_x(),
  z: game._wr_player_z(),
  wood: game._wr_wood(),
  stone: game._wr_stone(),
  mask: game._wr_collected_mask(),
  started: game._wr_puzzle_started(),
  step: game._wr_puzzle_step(),
  solved: game._wr_puzzle_solved(),
  restored: game._wr_runestone_restored()
};

game._wr_reset();
assert.equal(game._wr_runestone_restored(), 0);
assert.equal(
  game._wr_load_state(
    saved.x, saved.z, saved.wood, saved.stone, saved.mask,
    saved.started, saved.step, saved.solved, saved.restored
  ),
  1
);
assert.equal(game._wr_runestone_restored(), 1);
assert.equal(game._wr_collected_mask(), 7);

console.log("WILDRUNE WebAssembly smoke test passed");
