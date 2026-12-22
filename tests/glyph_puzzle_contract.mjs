import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const core = readFileSync(new URL("../engine/src/core.cpp", import.meta.url), "utf8");
const html = readFileSync(new URL("../web/index.html", import.meta.url), "utf8");

const sequenceMatch = core.match(/constexpr\\s+std::array<int,\\s*3>\\s+sequence\\s*\\{([^}]+)\\}/);
assert.ok(sequenceMatch, "Core glyph sequence must be declared as a three-symbol sequence.");
const sequence = sequenceMatch[1].split(",").map(value => Number(value.trim()));
assert.deepEqual(sequence, [1, 0, 2], "Core sequence must match the documented verse.");

const buttons = [...html.matchAll(/data-glyph="(\\d+)"[^>]*aria-label="([^"]+)"/g)]
  .map(match => ({ id: Number(match[1]), label: match[2].toLowerCase() }));
assert.deepEqual(buttons, [
  { id: 0, label: "sun glyph" },
  { id: 1, label: "wave glyph" },
  { id: 2, label: "stone glyph" }
], "Puzzle buttons must expose the three expected glyph meanings.");

const clue = html.match(/The old verse reads:([^<]+)/)?.[1]?.toLowerCase() ?? "";
assert.ok(clue.includes("river") && clue.includes("dawn") && clue.includes("mountain"),
  "Puzzle clue must mention river, dawn and mountain.");
assert.ok(clue.includes("river means wave") && clue.includes("dawn means sun") && clue.includes("mountain means stone"),
  "Puzzle clue must explain the mapping used by the core sequence.");

console.log("WILDRUNE glyph puzzle contract passed.");
