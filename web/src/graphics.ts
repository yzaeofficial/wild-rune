export function shouldEnableRain(regionId:string,lowMemory:boolean,reducedMotion:boolean):boolean {
  return regionId==="ancient-reach"&&!lowMemory&&!reducedMotion;
}
