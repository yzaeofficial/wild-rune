import type { WildRuneModule } from "./wildrune";
import type { RegionId } from "./regions";
const SAVE_WORDS=45;
const REGION_IDS:readonly RegionId[]=["veiled-grove","forgotten-hollow","ancient-reach"];
export interface WorldSnapshot { readonly words:Float32Array; }
export interface WorldStatus {
 readonly regionId:RegionId; readonly completed:boolean; readonly x:number; readonly z:number;
 readonly wood:number; readonly stone:number; readonly collectedMask:number;
 readonly puzzleStarted:boolean; readonly puzzleSolved:boolean; readonly puzzleStep:number;
 readonly discoveryMask:number; readonly runestoneRestored:boolean; readonly puzzleType:number;
}
/** Typed browser adapter for the stable WorldCore v2 WASM ABI. */
export class WorldRuntime {
 constructor(private readonly wasm:WildRuneModule){}
 reset():void{this.wasm._wr2_reset();}
 move(x:number,z:number,deltaSeconds:number):void{this.wasm._wr2_move(x,z,deltaSeconds);}
 get status():WorldStatus{
  const index=this.wasm._wr2_active_region();
  if(!Number.isInteger(index)||index<0||index>=REGION_IDS.length)throw new Error("Invalid active region index: "+index);
  return {regionId:REGION_IDS[index],completed:this.wasm._wr2_completed()===1,x:this.wasm._wr2_player_x(),z:this.wasm._wr2_player_z(),wood:this.wasm._wr2_wood(),stone:this.wasm._wr2_stone(),collectedMask:this.wasm._wr2_collected_mask(),puzzleStarted:this.wasm._wr2_puzzle_started()===1,puzzleSolved:this.wasm._wr2_puzzle_solved()===1,puzzleStep:this.wasm._wr2_puzzle_step(),discoveryMask:this.wasm._wr2_discovery_mask(),runestoneRestored:this.wasm._wr2_runestone_restored()===1,puzzleType:this.wasm._wr2_puzzle_type()};
 }
 targetPosition(id:number):{x:number;z:number}{if(!Number.isInteger(id)||id<=0)throw new Error("Invalid target id.");return{x:this.wasm._wr2_target_x(id),z:this.wasm._wr2_target_z(id)};}
 canInteract(id:number):boolean{return this.wasm._wr2_can_interact(id)===1;}
 interact(id:number):number{return this.wasm._wr2_interact(id);}
 activateGlyph(glyph:number):number{return this.wasm._wr2_activate_glyph(glyph);}
 setFlowGate(id:number,orientation:number):number{return this.wasm._wr2_set_flow_gate(id,orientation);}
 setReflectorAngle(id:number,degrees:number):number{return this.wasm._wr2_set_reflector_angle(id,degrees);}
 transitionToNext():number{return this.wasm._wr2_transition_to_next();}
 exportState():WorldSnapshot{
  const pointer=this.wasm._malloc(SAVE_WORDS*Float32Array.BYTES_PER_ELEMENT);
  if(!pointer)throw new Error("Unable to allocate WorldCore save buffer.");
  try{const written=this.wasm._wr2_export_state(pointer,SAVE_WORDS);if(written!==SAVE_WORDS)throw new Error("Unexpected WorldCore save length: "+written);const offset=pointer>>>2;return{words:this.wasm.HEAPF32.slice(offset,offset+SAVE_WORDS)};}finally{this.wasm._free(pointer);}
 }
 importState(snapshot:WorldSnapshot):boolean{
  if(!(snapshot.words instanceof Float32Array)||snapshot.words.length!==SAVE_WORDS)return false;
  const pointer=this.wasm._malloc(SAVE_WORDS*Float32Array.BYTES_PER_ELEMENT);if(!pointer)return false;
  try{const offset=pointer>>>2;this.wasm.HEAPF32.set(snapshot.words,offset);return this.wasm._wr2_import_state(pointer,SAVE_WORDS)===1;}finally{this.wasm._free(pointer);}
 }
}
