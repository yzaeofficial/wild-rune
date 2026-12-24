import assert from "node:assert/strict";
import { mkdir,writeFile } from "node:fs/promises";
import { dirname,join,resolve } from "node:path";
import { chromium } from "playwright";

const output=resolve(process.env.WILDRUNE_CHARACTER_INSPECTION_DIR??"build/character-inspection");
const expectedName="Universal Base Characters[Standard].zip";
const purchaseUrl="https://quaternius.itch.io/universal-base-characters/purchase";
await mkdir(output,{recursive:true});
let browser=null;
const errors=[];
const requests=[];
try{
  browser=await chromium.launch({
    headless:true,
    ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{executablePath:"/usr/bin/google-chrome"}),
    args:["--no-sandbox","--disable-dev-shm-usage"]
  });
  const context=await browser.newContext({acceptDownloads:true});
  const page=await context.newPage();
  page.on("pageerror",error=>errors.push(error.message));
  page.on("requestfailed",request=>requests.push({url:request.url(),error:request.failure()?.errorText??"unknown"}));
  await page.goto(purchaseUrl,{waitUntil:"domcontentloaded",timeout:60000});
  const pageText=await page.locator("body").innerText({timeout:15000});
  assert.match(pageText,/Universal Base Characters\[Standard\]\.zip/i,"Official checkout must list the free Standard archive.");
  assert.match(pageText,/Universal Base Characters\[Source\]\.zip/i,"Official checkout archive list is not the expected pack.");
  assert.match(pageText,/No thanks, just take me to the downloads/i,"Free skip-payment option must be present.");
  assert.match(pageText,/122 MB/i,"Standard archive size is the known 122 MB release.");
  const noThanks=page.getByText("No thanks, just take me to the downloads",{exact:true}).first();
  const popupPromise=context.waitForEvent("page",{timeout:12000}).catch(()=>null);
  await noThanks.click({timeout:15000});
  const popup=await popupPromise;
  const downloadsPage=popup??page;
  await downloadsPage.waitForLoadState("domcontentloaded",{timeout:30000}).catch(()=>{});
  await downloadsPage.getByText(expectedName,{exact:false}).first().waitFor({state:"visible",timeout:30000}).catch(async()=>{
    const diagnostic={
      url:downloadsPage.url(),
      title:await downloadsPage.title().catch(()=>""),
      bodyText:await downloadsPage.locator("body").innerText().catch(()=>""),
      links:await downloadsPage.locator("a[href]").evaluateAll(anchors=>anchors.map(anchor=>({text:(anchor.textContent??"").trim(),href:anchor.href}))).catch(()=>[]),
      buttons:await downloadsPage.locator("button").evaluateAll(buttons=>buttons.map(button=>(button.textContent??"").trim())).catch(()=>[])
    };
    await writeFile(join(output,"download-page-diagnostic.json"),JSON.stringify(diagnostic,null,2)+"\\n");
    await downloadsPage.screenshot({path:join(output,"download-page-diagnostic.png"),fullPage:true}).catch(()=>{});
    throw new Error("The free-download popup did not expose the Standard file. Diagnostic saved.");
  });
  const links=await downloadsPage.locator("a[href]").evaluateAll(anchors=>anchors.map(anchor=>({
    text:(anchor.textContent??"").trim(),
    href:anchor.href
  })));
  const standardLink=links.find(link=>link.text.includes(expectedName));
  assert.ok(standardLink,"The no-payment downloads page must expose the exact Standard file. Available links: "+JSON.stringify(links));
  assert.ok(!/Source/i.test(standardLink.text+standardLink.href),"Never request the paid Source archive.");
  const downloadLink=downloadsPage.locator("a[href]").filter({hasText:"Universal Base Characters[Standard].zip"}).first();
  const [download]=await Promise.all([
    downloadsPage.waitForEvent("download",{timeout:60000}),
    downloadLink.click({timeout:15000})
  ]);
  const suggested=download.suggestedFilename();
  assert.match(suggested,/Universal Base Characters\[Standard\]\.zip/i,"Downloaded filename must be Standard.");
  const archivePath=join(output,expectedName);
  await download.saveAs(archivePath);
  const metadata={
    purchasePage:purchaseUrl,
    noPaymentOptionUsed:true,
    accountCreated:false,
    paymentMade:false,
    chosenFile:expectedName,
    suggestedFilename:suggested,
    downloadUrl:standardLink.href,
    sourceAuthor:"Quaternius",
    sourceLicenseClaim:"CC0 1.0 Universal (verified against bundled archive license in the next step)",
    pageErrors:errors,
    failedRequests:requests
  };
  await writeFile(join(output,"download-flow.json"),JSON.stringify(metadata,null,2)+"\n");
  await downloadsPage.screenshot({path:join(output,"itch-downloads-page.png"),fullPage:true}).catch(()=>{});
  console.log("Downloaded the free Standard archive via the official no-payment flow; no account or payment was used.");
}catch(error){
  console.error("Official Standard download flow failed:",error);
  console.error("Browser errors:",JSON.stringify(errors));
  console.error("Failed requests:",JSON.stringify(requests));
  process.exitCode=1;
}finally{
  if(browser)await browser.close();
}
