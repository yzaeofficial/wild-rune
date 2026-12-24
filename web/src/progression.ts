export interface ProgressionState {
  readonly experience:number;
  readonly level:number;
  readonly currency:number;
}
export interface ProgressionReward {
  readonly experience:number;
  readonly currency?:number;
}
export interface ProgressionResult {
  readonly state:ProgressionState;
  readonly levelsGained:number;
}
export const MAX_LEVEL=10;
export const QUEST_COMPLETION_REWARD={experience:50,currency:15} as const;
export const LEVEL_THRESHOLDS:readonly number[]=[0,100,250,450,700,1000,1400,1850,2350,2900];
export function levelForExperience(experience:number):number {
  if(!Number.isSafeInteger(experience)||experience<0)throw new Error("Experience must be a non-negative safe integer.");
  let level=1;
  for(let index=1;index<LEVEL_THRESHOLDS.length;index++){
    if(experience<LEVEL_THRESHOLDS[index])break;
    level=index+1;
  }
  return Math.min(MAX_LEVEL,level);
}
export function applyProgressionReward(current:ProgressionState,reward:ProgressionReward):ProgressionResult {
  if(!Number.isSafeInteger(current.experience)||current.experience<0||
    !Number.isInteger(current.level)||current.level<1||current.level>MAX_LEVEL||
    !Number.isSafeInteger(current.currency)||current.currency<0)throw new Error("Invalid progression state.");
  if(!Number.isSafeInteger(reward.experience)||reward.experience<0||
    !Number.isSafeInteger(reward.currency??0)||(reward.currency??0)<0)throw new Error("Invalid progression reward.");
  const experience=Math.min(Number.MAX_SAFE_INTEGER,current.experience+reward.experience);
  const currency=Math.min(Number.MAX_SAFE_INTEGER,current.currency+(reward.currency??0));
  const level=levelForExperience(experience);
  return {state:{experience,level,currency},levelsGained:Math.max(0,level-current.level)};
}
