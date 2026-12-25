import assert from "node:assert/strict";
import {indexOfAppearanceOption} from "../web/src/characterAppearance.ts";

const skinIds=["skin-natural","skin-warm","skin-deep"] as const;
const hairColorIds=["hair-dark","hair-chestnut","hair-ash"] as const;
const hairStyleIds=["hair-style-1","hair-style-2"] as const;

assert.equal(indexOfAppearanceOption(skinIds,"skin-warm"),1);
assert.equal(indexOfAppearanceOption(skinIds,"skin-light"),0);
assert.equal(indexOfAppearanceOption(hairColorIds,"hair-blonde"),0);
assert.equal(indexOfAppearanceOption(hairStyleIds,"hair-style-3"),0);
assert.equal(indexOfAppearanceOption(hairStyleIds,"hair-style-2"),1);
console.log("Character save restore uses supported appearance variants and safe defaults.");
