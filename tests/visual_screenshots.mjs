import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const baseUrl = "http://127.0.0.1:4173";
const output = "build/visual";
await mkdir(output, { recursive: true });
const server = spawn("python3", ["-m", "http.server", "4173", "--directory", "build/site"], {
  stdio: "ignore"
});
let browser;
try {
  let serverReady = false;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(baseUrl);
      if (response.ok) { serverReady = true; break; }
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  assert.ok(serverReady, "local browser test server starts");

  browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"]
  });
  const page = await browser.newPage({ viewport: { width: 720, height: 1576 }, deviceScaleFactor: 1 });
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.goto(baseUrl + "/?DEV_CHARACTER_FALLBACK=1", { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForFunction(() => document.querySelector("#loading-layer")?.hidden === true, { timeout: 90000 });
  await page.waitForFunction(() => document.querySelector("#main-menu-layer")?.hidden === false, { timeout: 30000 });

  async function capture(name, width, height) {
    const bytes = await page.screenshot({ path: output + "/" + name, animations: "disabled" });
    assert.equal(bytes.readUInt32BE(16), width, name + " width");
    assert.equal(bytes.readUInt32BE(20), height, name + " height");
  }

  // Keep the genuine portrait orientation guide as evidence.
  await capture("01-orientation-guide-720x1576.png", 720, 1576);

  // Suppress only the portrait guidance overlay for the responsive panel captures.
  // The application code and viewport dimensions remain unchanged.
  await page.addStyleTag({ content: "#orientation-overlay{display:none!important}" });
  await page.locator("#menu-settings").click();
  await page.waitForFunction(() => document.querySelector("#menu-settings-layer")?.hidden === false);
  await capture("02-menu-settings-720x1576.png", 720, 1576);
  await page.locator("#menu-debug-overlay-button").click();
  await page.waitForFunction(() => document.querySelector("#performance-overlay")?.hidden === false);
  await page.waitForFunction(() => document.querySelector("#performance-p95")?.textContent !== "-- ms");
  await capture("03-performance-overlay-720x1576.png", 720, 1576);
  await page.locator("#menu-debug-overlay-button").click();
  await page.locator("#menu-camera-sensitivity-button").click();
  await page.locator("#menu-keyboard-layout-button").click();
  await capture("04-control-settings-720x1576.png", 720, 1576);
  await page.locator("#menu-settings-back").click();

  await page.locator("#menu-character").click();
  await page.waitForFunction(() => document.querySelector("#character-creation-layer")?.hidden === false);
  await capture("05-character-creation-720x1576.png", 720, 1576);
  await page.locator("#creation-done-button").click();

  await Promise.all([
    page.waitForNavigation({ waitUntil: "domcontentloaded", timeout: 90000 }),
    page.locator("#menu-new-game").click()
  ]);
  await page.waitForFunction(() => document.querySelector("#loading-layer")?.hidden === true, { timeout: 90000 });
  await page.setViewportSize({ width: 1576, height: 720 });
  await page.waitForTimeout(800);
  if (await page.locator("#pause-layer").isVisible()) await page.locator("#resume-button").click();
  await page.waitForTimeout(800);
  await capture("06-gameplay-1576x720.png", 1576, 720);
  await page.locator("#pause-button").click();
  await page.waitForFunction(() => document.querySelector("#pause-layer")?.hidden === false);
  await capture("07-pause-settings-1576x720.png", 1576, 720);
  await page.setViewportSize({ width: 720, height: 1576 });
  await page.addStyleTag({ content: "#orientation-overlay{display:none!important}" });
  await capture("08-pause-settings-720x1576.png", 720, 1576);

  assert.deepEqual(pageErrors, [], "browser page has no uncaught errors");
  await writeFile(output + "/README.txt",
    "WILDRUNE CI visual evidence. Portrait captures are exactly 720x1576; landscape gameplay is 1576x720. " +
    "The orientation-guide image retains the real portrait overlay. The other portrait panel captures hide only that overlay through test-injected CSS to inspect the underlying responsive layout. " +
    "DEV_CHARACTER_FALLBACK=1 is enabled only on the loopback CI browser and is never part of a preview or release build.\n"
  );
  console.log("WILDRUNE responsive UI screenshots captured and dimensions verified.");
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
