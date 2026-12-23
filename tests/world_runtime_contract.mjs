import assert from "node:assert/strict";
import { WorldRuntime } from "../web/src/worldRuntime";
const memory=new Float32Array(256);let nextPointer=16;let freed=0;let activeRegion=0;let imported=false;const saved=new Float32Array(45);
const fake={
 HEAPF32:memory,_malloc(bytes:number){assert.equal(bytes,180);const p=nextPointer;nextPointer+=64;return p;},_free(_p:number){freed++;},
 _wr2_reset(){activeRegion=0;},_wr2_move(){},_wr2_active_region(){return activeRegion;},_wr2_completed(){return 0;},
 _wr2_player_x(){return 2.5;},_wr2_player_z(){return -1.5;},_wr2_wood(){return 1;},_wr2_stone(){return 2;},_wr2_collected_mask(){return 7;},
 _wr2_puzzle_started(){return 1;},_wr2_puzzle_solved(){return 0;},_wr2_puzzle_step(){return 2;},_wr2_discovery_mask(){return 3;},_wr2_runestone_restored(){return 0;},_wr2_puzzle_type(){return 0;},
 _wr2_target_x(){return 4;},_wr2_target_z(){return 5;},_wr2_can_interact(){return 1;},_wr2_interact(){return 1;},_wr2_activate_glyph(){return 2;},_wr2_set_flow_gate(){return 2;},_wr2_set_reflector_angle(){return 2;},_wr2_transition_to_next(){activeRegion++;return 1;},
 _wr2_export_state(p:number,n:number){if(n!==45)return 0;for(let i=0;i<45;i++)memory[(p>>>2)+i]=i+.25;return 45;},
 _wr2_import_state(p:number,n:number){if(n!==45)return 0;for(let i=0;i<45;i++)saved[i]=memory[(p>>>2)+i];imported=true;return 1;}
} as unknown as import("../web/src/wildrune").WildRuneModule;
const world=new WorldRuntime(fake);
assert.equal(world.status.regionId,"veiled-grove");assert.equal(world.status.x,2.5);assert.deepEqual(world.targetPosition(1),{x:4,z:5});
assert.equal(world.canInteract(1),true);assert.equal(world.interact(1),1);assert.equal(world.activateGlyph(2),2);
assert.equal(world.transitionToNext(),1);assert.equal(world.status.regionId,"forgotten-hollow");
const snapshot=world.exportState();assert.equal(snapshot.words.length,45);assert.equal(snapshot.words[44],44.25);
assert.equal(world.importState(snapshot),true);assert.equal(imported,true);assert.equal(saved[44],44.25);
assert.equal(world.importState({words:new Float32Array(44)}),false);assert.equal(freed,2);
console.log("WorldRuntime adapter passed: region mapping, state access, interaction, transition and save memory ownership.");
