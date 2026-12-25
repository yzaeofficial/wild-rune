import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const runtime=readFileSync(new URL("../web/src/main3d.ts",import.meta.url),"utf8");
assert.ok(runtime.includes('let audioContext: AudioContext | null = null;')||runtime.includes('let audioContext:AudioContext|null=null;'),
  "AudioContext is absent until a user gesture.");
assert.ok(runtime.includes('const audioStateBeforeGesture:AudioContextState|"not-created"="not-created"'),
  "The runtime records that AudioContext has not been created before interaction.");
assert.ok(runtime.includes('document.addEventListener("pointerdown", startAmbientAudio, {once:true, capture:true})'),
  "The first pointer gesture starts ambient audio exactly once.");
const start=runtime.indexOf("function startAmbientAudio(): void");
const end=runtime.indexOf("\n  function playFootstep()",start);
assert.ok(start>=0&&end>start,"Ambient audio initializer exists.");
const initializer=runtime.slice(start,end);
for(const source of ["if (!audioEnabled) return;","audioContext = new AudioContext();","audioContext.createGain()","audioContext.createBuffer(","audioContext.createBufferSource()","audioContext.createOscillator()","audioContext.resume()"])
  assert.ok(initializer.includes(source),"Ambient audio initializes "+source);
const footstepStart=runtime.indexOf("function playFootstep(): void");
const toneStart=runtime.indexOf("function playTone(",footstepStart);
const musicStart=runtime.indexOf("const musicTracks:",toneStart);
assert.ok(footstepStart>=0&&toneStart>footstepStart&&musicStart>toneStart,"Footstep and interaction synthesis functions exist.");
assert.ok(runtime.slice(footstepStart,toneStart).includes("createBufferSource()")&&runtime.slice(footstepStart,toneStart).includes("audioContext.state !== \"running\""),
  "Footsteps use a synthesized buffer and only play in a running context.");
assert.ok(runtime.slice(toneStart,musicStart).includes("createOscillator()")&&runtime.slice(toneStart,musicStart).includes("oscillator.frequency.setValueAtTime"),
  "Interaction sounds are synthesized from oscillators.");
assert.ok(runtime.includes("audioEnabled=!audioEnabled")&&runtime.includes("persistSettings();")&&runtime.includes('audio: audioEnabled'),
  "The audio/mute preference is saved in settings.");
assert.ok(runtime.includes('masterAudioGain.gain.setTargetAtTime(0,audioContext.currentTime,0.04)')&&runtime.includes('masterAudioGain.gain.setTargetAtTime(0.62,audioContext.currentTime,0.08)'),
  "Mute and unmute ramp the master gain without stopping gameplay.");
assert.ok(runtime.includes('audioState:()=>({beforeGesture:audioStateBeforeGesture,afterGesture:audioContext?.state??"suspended"})'),
  "The browser playthrough can inspect AudioContext state before and after interaction.");
console.log("WebAudio gesture, synthesis, mute and persistence lifecycle contract passed.");
