import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const paths=["../web/index.html","../web/src/main3d.ts","../web/src/cosmetics.ts","../web/src/applicationSave.ts"];
const source=paths.map(path=>readFileSync(new URL(path,import.meta.url),"utf8")).join("\n");
assert.doesNotMatch(source,/\b(?:stripe|paypal|square|braintree|paddle|adyen|checkout\.com|paymentintent|paymentgateway)\b/i,
  "No payment provider, payment API or external checkout integration may ship.");
const html=readFileSync(new URL("../web/index.html",import.meta.url),"utf8");
assert.doesNotMatch(html,/\b(?:real money|cash purchase|paid outfit)\b/i,"The wardrobe must not advertise paid clothing.");
assert.doesNotMatch(html,/<script\b[^>]*\bsrc\s*=\s*["']https?:\/\//i,
  "The game must not load third-party runtime scripts.");
assert.doesNotMatch(html,/href\s*=\s*["']https?:\/\/[^"']*(?:shop|store|checkout|buy)/i,
  "The game UI must not link to an external purchase path.");
assert.ok(source.includes("purchaseCosmetic(cosmeticState,item.id,progression.currency)"),
  "Cosmetic unlocks must use the in-game currency transaction.");
console.log("No real-money, payment-provider, external checkout or third-party runtime purchase paths found.");
