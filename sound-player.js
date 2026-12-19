import {SOUNDS,soundDefaults,validateSound} from './sounds.js';
export function createSoundPlayer(onError=()=>{}) {
 const audio=new Audio();audio.loop=true;audio.preload='none';
 let settings=soundDefaults();audio.volume=settings.volume;
 const snapshot=()=>({...settings,playing:!audio.paused&&!audio.ended});
 audio.addEventListener('error',()=>{audio.pause();onError('Could not load this sound. Try another track or reload the extension.',snapshot());});
 async function command(action){
  if(action.type==='get')return snapshot();
  const next=validateSound({...settings,...action.settings});
  const wasPlaying=!audio.paused;
  const changed=next.track!==settings.track||!audio.getAttribute('src');
  settings=next;audio.volume=settings.volume;
  if(changed){audio.pause();audio.src=SOUNDS.find(s=>s.id===settings.track).file;}
  if(action.type==='pause')audio.pause();
  else if(action.type==='play'||(changed&&wasPlaying)){
   try{await audio.play();}catch(e){audio.pause();throw Error('Playback could not start. Press Play to try again.');}
  }
  return snapshot();
 }
 return {command,snapshot};
}
