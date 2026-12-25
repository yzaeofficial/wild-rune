#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const args=process.argv.slice(2);
let productionUrl=null,expectedSha=process.env.EXPECTED_COMMIT_SHA??null;
let summaryPath=process.env.V1_SUMMARY_PATH??"build/evidence/v1-summary.json";
for(let i=0;i<args.length;i++){
  if(args[i]==="--production"){
    productionUrl=args[++i];
    if(!productionUrl)throw new Error("--production requires a URL.");
  }else if(args[i]==="--expected-sha"){
    expectedSha=args[++i];
    if(!expectedSha)throw new Error("--expected-sha requires a commit SHA.");
  }else if(args[i]==="--summary"){
    summaryPath=args[++i];
    if(!summaryPath)throw new Error("--summary requires a file path.");
  }else if(args[i]==="--help"){
    console.log("Usage: node scripts/verify-v1.mjs [--production <url> --expected-sha <sha>] [--summary <path>]");
    process.exit(0);
  }else throw new Error("Unknown argument: "+args[i]);
}

const checks=[
  {id:"A1",title:"Rigged humanoid GLB is verified CC0 at source and in archive",tests:["tests/character_asset_license.mjs"]},
  {id:"A2",title:"Character customization options meet the selected cut ladder",tests:["tests/character_options_contract.mjs"]},
  {id:"A3",title:"Every character option persists after reload",tests:["tests/character_persistence_contract.mjs"]},
  {id:"A4",title:"Character switching disposes inactive scene assets",tests:["tests/character_scene_isolation.mjs"]},
  {id:"A5",title:"Eyes and hair pass fixed-camera visual bounds checks",tests:["tests/character_visual_contract.mjs"]},
  {id:"A6",title:"All required character animations pass skeleton and motion checks",tests:["tests/character_animation_contract.mjs"]},
  {id:"B1",title:"Both creature types pass patrol, chase, return, calm and reward behavior",tests:["tests/creature_system_contract.mjs"]},
  {id:"B2",title:"Creature count, despawn and ten-transition disposal budgets pass",tests:["tests/creature_system_contract.mjs"]},
  {id:"B3",title:"Scripted creature encounter survives reload",tests:["tests/creature_system_contract.mjs","tests/full_playthrough.mjs"]},
  {id:"C1",title:"XP thresholds, rewards and persistence match the progression data",tests:["tests/progression_contract.mjs","tests/runtime_progression_contract.mjs","tests/full_playthrough.mjs"]},
  {id:"C2",title:"Currency rewards and three earned cosmetic unlocks persist",tests:["tests/cosmetics_contract.mjs","tests/full_playthrough.mjs"]},
  {id:"C3",title:"No real-money or external purchase path exists",tests:["tests/no_real_money_contract.mjs"]},
  {id:"D1",title:"24-slot inventory, stack, transfer, removal and rollback pass unit and browser tests",tests:["tests/inventory_contract.mjs","tests/full_playthrough.mjs"]},
  {id:"D2",title:"All six recipes craft at a required station and survive reload",tests:["tests/crafting_station_contract.mjs","tests/full_playthrough.mjs"]},
  {id:"D3",title:"Runestone consumes gathered items, animates and unlocks the next zone",tests:["tests/runestone_visual_contract.mjs","tests/region_restore_integration.mjs"]},
  {id:"E1",title:"All three zones contain required environment, puzzle, guide, lighting and audio data",tests:["tests/region_manifest_contract.mjs","tests/zone_content_contract.mjs","tests/audio_music_contract.mjs"]},
  {id:"E2",title:"Zone transitions save at the boundary and unload the previous zone",tests:["tests/region_runtime_contract.mjs","tests/region_scene_manager.mjs","tests/full_playthrough.mjs"]},
  {id:"E3",title:"Heap remains flat across ten zone transitions",tests:["tests/full_playthrough.mjs"]},
  {id:"F1",title:"Lighting presets, zone-three rain and both low-memory flag states pass",tests:["tests/lighting_cycle_contract.mjs","tests/rain_effect_contract.mjs"]},
  {id:"F2",title:"Menu and region music, gesture-gated audio, synthesized effects and persistent settings pass",tests:["tests/audio_music_contract.mjs","tests/audio_lifecycle_contract.mjs","tests/full_playthrough.mjs"]},
  {id:"G1",title:"Every required game screen is reachable and has a working route back",tests:["tests/screen_reachability_contract.mjs","tests/full_playthrough.mjs"]},
  {id:"G2",title:"Accessibility settings, contrast, reduced motion, touch sizes and axe checks pass",tests:["tests/accessibility_contract.mjs","tests/visual_screenshots.mjs","tests/full_playthrough.mjs"]},
  {id:"G3",title:"Every screen has a 720x1576 screenshot with no horizontal overflow",tests:["tests/visual_screenshots.mjs","tests/full_playthrough.mjs"]},
  {id:"G4",title:"Fonts are self-hosted under OFL or CC0 and no third-party runtime requests occur",tests:["tests/font_runtime_contract.mjs"]},
  {id:"H1",title:"Save schema v1 contains every required field and round-trips",tests:["tests/application_save_contract.mjs","tests/application_save_runtime_contract.mjs"]},
  {id:"H2",title:"Autosave runs on transitions, restoration, timer, visibilitychange and pagehide",tests:["tests/autosave_contract.mjs","tests/full_playthrough.mjs"]},
  {id:"H3",title:"Corruption, missing fields and future versions recover without destructive overwrite",tests:["tests/application_save_contract.mjs","tests/application_save_runtime_contract.mjs"]},
  {id:"H4",title:"Interrupted writes and every boundary/ending round-trip preserve last-known-good save",tests:["tests/application_save_contract.mjs","tests/full_playthrough.mjs"]},
  {id:"H5",title:"Three runestones lead to completion, attribution-generated credits and completed Continue",tests:["tests/ending_credits_contract.mjs","tests/full_playthrough.mjs"]},
  {id:"I1",title:"Geometry, texture and gzip bundle budgets are measured and enforced",tests:["tests/performance_budget_contract.mjs","tests/region_scene_manager.mjs"]},
  {id:"I2",title:"Chromium heap trend is flat across ten zone transitions",tests:["tests/transition_heap_contract.mjs"]},
  {id:"I3",title:"WebGL context loss restores from the last save with a recoverable message",tests:["tests/webgl_context_loss_contract.mjs"]},
  {id:"I4",title:"Fixed-step headless New Game-to-credits playthrough has no console errors or frozen steps",tests:["tests/full_playthrough.mjs"]},
  {id:"I5",title:"All break-it scenarios end in valid state without console errors",tests:["tests/break_it_contract.mjs"]},
  {id:"J1",title:"Release build excludes development character fallback and test hooks",tests:["tests/release_build_contract.mjs"]},
  {id:"J2",title:"Release has no analytics or third-party scripts",tests:["tests/release_hygiene_contract.mjs"]},
  {id:"J3",title:"Every shipped asset, library, font and tool has a source, version, license and checksum",tests:["tests/attributions_contract.mjs"]},
  {id:"J4",title:"Build emits commit-bound version.json and deployed smoke test passes",tests:["tests/version_artifact_contract.mjs"]}
];

const executionCache=new Map();
function execute(test){
  if(executionCache.has(test))return executionCache.get(test);
  const path=resolve(root,test);
  const result=spawnSync(process.execPath,[path],{
    cwd:root,encoding:"utf8",timeout:test==="tests/full_playthrough.mjs"?900000:test==="tests/visual_screenshots.mjs"?300000:120000,maxBuffer:12*1024*1024,
    env:{...process.env,CI:"1",WILDRUNE_V1_TEST:"1"}
  });
  if(result.error)return{ok:false,exitCode:null,stdout:result.stdout??"",stderr:String(result.error)};
  const outcome={ok:result.status===0,exitCode:result.status,stdout:result.stdout??"",stderr:result.stderr??""};
  executionCache.set(test,outcome);
  return outcome;
}
function short(value){return String(value??"").trim().split("\n").slice(-8).join("\n").slice(-1800);}
const results=[];
for(const check of checks){
  const missing=check.tests.filter(test=>{
    try{return spawnSync("test",["-f",resolve(root,test)]).status!==0;}catch{return true;}
  });
  if(missing.length){
    const result={id:check.id,title:check.title,status:"FAIL",reason:"Missing automated test(s): "+missing.join(", "),tests:check.tests};
    results.push(result);
    console.log("FAIL "+check.id+" "+check.title+" — "+result.reason);
    continue;
  }
  const evidence=[];
  let ok=true;
  for(const test of check.tests){
    const run=execute(test);
    evidence.push({test,status:run.ok?"PASS":"FAIL",exitCode:run.exitCode,stdout:short(run.stdout),stderr:short(run.stderr)});
    if(!run.ok){ok=false;break;}
  }
  const result={id:check.id,title:check.title,status:ok?"PASS":"FAIL",tests:evidence};
  results.push(result);
  console.log((ok?"PASS ":"FAIL ")+check.id+" "+check.title);
  if(!ok){
    const failed=evidence.find(entry=>entry.status==="FAIL");
    console.log("  "+failed.test+" exited "+failed.exitCode);
    if(failed.stderr)console.log("  "+failed.stderr);
    else if(failed.stdout)console.log("  "+failed.stdout);
  }
}

let production=null;
if(productionUrl){
  const productionChecks=[];
  try{
    const url=new URL(productionUrl);
    if(url.protocol!=="https:")throw new Error("Production URL must use HTTPS.");
    const response=await fetch(new URL("/version.json",url),{redirect:"error"});
    const body=await response.text();
    if(!response.ok)throw new Error("/version.json returned HTTP "+response.status);
    let version;
    try{version=JSON.parse(body);}catch{throw new Error("/version.json is not valid JSON.");}
    const servedSha=version.commitSha??version.sha??version.gitCommitSha;
    if(!servedSha)throw new Error("/version.json is missing commitSha.");
    if(!expectedSha)throw new Error("Pass --expected-sha <merged-main-sha> to verify deployment identity.");
    if(servedSha!==expectedSha)throw new Error("Production SHA mismatch: expected "+expectedSha+", received "+servedSha+".");
    productionChecks.push({name:"J4 version.json identifies exact merged commit",status:"PASS",servedSha});
  }catch(error){
    productionChecks.push({name:"J4 version.json identifies exact merged commit",status:"FAIL",error:String(error)});
  }
  const smoke=spawnSync(process.execPath,[resolve(root,"tests/production_smoke.mjs"),productionUrl,expectedSha??""],{
    cwd:root,encoding:"utf8",timeout:240000,maxBuffer:12*1024*1024,
    env:{...process.env,CI:"1",CHROME_PATH:process.env.CHROME_PATH??"/usr/bin/google-chrome"}
  });
  const smokeOk=smoke.status===0&&!smoke.error;
  productionChecks.push({name:"Production smoke: title → New Game → gather → save → reload → Continue",status:smokeOk?"PASS":"FAIL",exitCode:smoke.status,stdout:short(smoke.stdout),stderr:short(smoke.stderr),error:smoke.error?String(smoke.error):undefined});
  production={url:productionUrl,expectedSha,checks:productionChecks,status:productionChecks.every(item=>item.status==="PASS")?"PASS":"FAIL"};
  console.log((production.status==="PASS"?"PASS ":"FAIL ")+"J4 production identity and smoke test");
  for(const item of productionChecks)if(item.status==="FAIL")console.log("  "+(item.error??item.stderr??item.name));
}else{
  console.log("INFO J4 production URL check is deferred; build artifact and release wiring are tested by the J4 contract.");
}

const passed=results.filter(item=>item.status==="PASS").length;
const failed=results.length-passed+(production&&production.status==="FAIL"?1:0);
const summary={
  format:"wildrune-v1-verification",
  timestamp:new Date().toISOString(),
  headSha:process.env.GITHUB_SHA??null,
  production,
  totals:{items:results.length,passed,failed},
  status:failed===0?"PASS":"FAIL",
  results
};
const output=resolve(root,summaryPath);
mkdirSync(dirname(output),{recursive:true});
writeFileSync(output,JSON.stringify(summary,null,2)+"\n");
console.log("V1 SUMMARY "+summary.status+" "+passed+"/"+results.length+" spec items; "+failed+" failure(s).");
console.log("JSON "+output);
process.exitCode=failed===0?0:1;
