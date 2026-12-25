import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright";
import axe from "axe-core";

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
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--use-gl=angle", "--use-angle=swiftshader-webgl", "--enable-unsafe-swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"]
  });
  const page = await browser.newPage({ viewport: { width: 720, height: 1576 }, deviceScaleFactor: 1 });
  await page.addInitScript({content:axe.source});
  const pageErrors = [];
  const consoleErrors = [];
  const failedRequests = [];
  const badResponses = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => { if (message.type() === "error") consoleErrors.push(message.text()); });
  page.on("requestfailed", request => failedRequests.push({url:request.url(),failure:request.failure()?.errorText??"unknown"}));
  page.on("response", response => { if(response.status()>=400)badResponses.push({url:response.url(),status:response.status()}); });
  await page.goto(baseUrl + "/?DEV_CHARACTER_FALLBACK=1", { waitUntil: "domcontentloaded", timeout: 90000 });

  async function captureBootDiagnostics(stage, error) {
    const initialState = await page.evaluate(() => {
      const menu = document.querySelector("#main-menu-layer");
      const loading = document.querySelector("#loading-layer");
      const progress = document.querySelector("#loading-progress");
      return {
        menuExists: !!menu,
        menuHidden: menu instanceof HTMLElement ? menu.hidden : null,
        loadingExists: !!loading,
        loadingHidden: loading instanceof HTMLElement ? loading.hidden : null,
        loadingStatus: document.querySelector("#loading-status")?.textContent ?? null,
        loadingProgress: progress?.getAttribute("aria-valuenow") ?? null,
        runtimeState: document.querySelector("#runtime-state")?.textContent ?? null,
        bodyText: document.body.innerText.slice(0, 2000),
        readyState: document.readyState,
        canvasExists: !!document.querySelector("#game-canvas"),
        canvasSize: (()=>{const canvas=document.querySelector("#game-canvas");return canvas instanceof HTMLCanvasElement?{width:canvas.width,height:canvas.height}:null;})()
      };
    });
    await page.screenshot({ path: output + "/00-boot-failure-" + stage + ".png", fullPage: true }).catch(() => {});
    console.error("WILDRUNE boot diagnostic:", JSON.stringify({stage,error:error instanceof Error?error.message:String(error),initialState,pageErrors,consoleErrors,failedRequests,badResponses}));
  }

  try {
    await page.waitForFunction(() => document.querySelector("#loading-layer")?.hidden === true, { timeout: 90000 });
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.evaluate(()=>document.fonts.check('16px "Inter"')),true,"Self-hosted Inter font is loaded before screen captures.");
  assert.match(await page.locator("body").evaluate(element=>getComputedStyle(element).fontFamily),/^Inter,/,"Body uses the self-hosted Inter font.");
  } catch (error) {
    await captureBootDiagnostics("loading",error);
    throw error;
  }
  try {
    await page.waitForFunction(() => document.querySelector("#main-menu-layer")?.hidden === false, { timeout: 10000 });
  } catch (error) {
    await captureBootDiagnostics("menu",error);
    throw error;
  }


  async function assertTouchTargets() {
    const small = await page.locator("button:visible").evaluateAll(buttons => buttons.map(button => {
      const rect = button.getBoundingClientRect();
      return { id: button.id || button.textContent?.trim(), width: rect.width, height: rect.height };
    }).filter(item => item.width < 44 || item.height < 44));
    assert.deepEqual(small, [], "all visible buttons meet the 44px minimum touch target");
  }
  async function assertCoreTextContrast() {
    const ratios = await page.evaluate(() => {
      const luminance = (color) => {
        const open=color.indexOf("("),close=color.lastIndexOf(")");
        const values=open>=0&&close>open?color.slice(open+1,close).split(",").map(value=>Number(value.trim())).slice(0,3):[0,0,0];
        const linear = values.map(value => {
          const channel=value/255;
          return channel<=0.04045?channel/12.92:((channel+0.055)/1.055)**2.4;
        });
        return 0.2126*linear[0]+0.7152*linear[1]+0.0722*linear[2];
      };
      const parse = (color) => {
        const values=color.match(/[\d.]+/g)?.map(Number)??[0,0,0,1];
        return {rgb:values.slice(0,3),alpha:values[3]??1};
      };
      const composite=(front,back) => {
        const f=parse(front),b=parse(back);
        const rgb=f.rgb.map((v,i)=>Math.round(v*f.alpha+b.rgb[i]*(1-f.alpha)));
        return "rgb("+rgb.join(",")+")";
      };
      const ratio=(a,b)=>{
        const l1=luminance(a),l2=luminance(b);
        return (Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);
      };
      const selectors=[".main-menu-card h1",".main-menu-card p",".main-menu-card .eyebrow",".main-menu-card .primary-button",".main-menu-card .secondary-button",".objective h1",".objective p",".objective .eyebrow"];
      return selectors.flatMap(selector=>Array.from(document.querySelectorAll(selector)).filter(element=>{
        const style=getComputedStyle(element);
        return element.getClientRects().length>0&&style.display!=="none"&&style.visibility!=="hidden";
      }).map(element=>{
        const style=getComputedStyle(element);let background=style.backgroundColor;
        let parent=element.parentElement;
        while(parse(background).alpha<0.98&&parent){
          const next=getComputedStyle(parent).backgroundColor;
          background=composite(background,next);parent=parent.parentElement;
        }
        return {selector,ratio:ratio(style.color,background)};
      }));
    });
    const failing=ratios.filter(item=>item.ratio<4.5);
    assert.deepEqual(failing,[],"core text meets WCAG AA 4.5:1 contrast");
  }

  async function assertAxeNoSerious(screenName) {
    const results=await page.evaluate(async()=>await window.axe.run(document));
    const severe=results.violations.filter(item=>item.impact==="serious"||item.impact==="critical").map(item=>({id:item.id,impact:item.impact,nodes:item.nodes.map(node=>({target:node.target,html:node.html,summary:node.failureSummary}))}));
    assert.deepEqual(severe,[],screenName+" has no serious or critical axe-core violations");
  }
  async function capture(name, width, height) {
    await assertAxeNoSerious(name);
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
  await assertTouchTargets();
  await assertCoreTextContrast();
  await capture("02-menu-settings-720x1576.png", 720, 1576);
  const normalTextSize=await page.locator(".main-menu-card .eyebrow").first().evaluate(element=>getComputedStyle(element).fontSize);
  await page.locator("#menu-text-size-button").click();
  const largeTextSize=await page.locator(".main-menu-card h1").evaluate(element=>getComputedStyle(element).fontSize);
  assert.notEqual(largeTextSize,normalTextSize,"Text-size setting changes computed font size.");
  await capture("03-large-text-720x1576.png",720,1576);
  await page.locator("#menu-text-size-button").click();
  await page.locator("#menu-contrast-button").click();
  assert.equal(await page.locator("body").evaluate(element=>element.classList.contains("high-contrast")),true);
  await capture("04-high-contrast-720x1576.png",720,1576);
  await page.locator("#menu-contrast-button").click();
  await page.locator("#menu-reduced-motion-button").click();
  await capture("05-reduced-motion-settings-720x1576.png", 720, 1576);
  await page.locator("#menu-reduced-motion-button").click();
  await page.locator("#menu-debug-overlay-button").click();
  await page.waitForFunction(() => document.querySelector("#performance-overlay")?.hidden === false);
  await page.waitForFunction(() => document.querySelector("#performance-p95")?.textContent !== "-- ms");
  await capture("06-performance-overlay-720x1576.png", 720, 1576);
  await page.locator("#menu-debug-overlay-button").click();
  await page.locator("#menu-camera-sensitivity-button").click();
  await page.locator("#menu-keyboard-layout-button").click();
  await capture("07-control-settings-720x1576.png", 720, 1576);
  await page.locator("#menu-settings-back").click();

  await page.locator("#menu-character").click();
  await page.waitForFunction(() => document.querySelector("#character-creation-layer")?.hidden === false);
  await capture("08-character-creation-720x1576.png", 720, 1576);
  await page.locator("#creation-done-button").click();

  await Promise.all([
    page.waitForNavigation({ waitUntil: "domcontentloaded", timeout: 90000 }),
    page.locator("#menu-new-game").click()
  ]);
  await page.waitForFunction(() => document.querySelector("#loading-layer")?.hidden === true, { timeout: 90000 });
  await page.waitForFunction(() => document.querySelector("#main-menu-layer")?.hidden === true, { timeout: 10000 });
  await page.setViewportSize({ width: 1576, height: 720 });
  await page.waitForTimeout(800);
  if (await page.locator("#pause-layer").isVisible()) await page.locator("#resume-button").click();
  await page.waitForTimeout(800);
  await capture("09-gameplay-1576x720.png", 1576, 720);
  await page.locator("#pause-button").click();
  await page.waitForFunction(() => document.querySelector("#pause-layer")?.hidden === false);
  await assertTouchTargets();
  await capture("10-pause-settings-1576x720.png", 1576, 720);
  await page.setViewportSize({ width: 720, height: 1576 });
  await page.addStyleTag({ content: "#orientation-overlay{display:none!important}" });
  await capture("11-pause-settings-720x1576.png", 720, 1576);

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
