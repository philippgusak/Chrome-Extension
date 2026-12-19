import {SOUNDS,soundDefaults,validateSound} from './sounds.js';
let queue=Promise.resolve();
async function exists(){return (await chrome.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT'],documentUrls:[chrome.runtime.getURL('offscreen.html')]})).length>0;}
async function control(action){
 const saved=await chrome.storage.local.get('soundSettings');
 let settings=soundDefaults();
 const value=saved.soundSettings;
 if(SOUNDS.some(s=>s.id===value?.track))settings.track=value.track;
 if(Number.isFinite(value?.volume)&&value.volume>=0&&value.volume<=1)settings.volume=value.volume;
 if(action.type==='select')settings=validateSound({...settings,track:action.track});
 if(action.type==='volume')settings=validateSound({...settings,volume:action.volume});
 if(!['get','play','pause','select','volume'].includes(action.type))throw Error('Unknown sound action.');
 let present=await exists();
 if(action.type==='play'&&!present){await chrome.offscreen.createDocument({url:'offscreen.html',reasons:['AUDIO_PLAYBACK'],justification:'Play the user-selected nature sound while they work in other tabs.'});present=true;}
 let state={...settings,playing:false};
 if(present){
  const response=await chrome.runtime.sendMessage({target:'sound-player',type:action.type,settings});
  if(!response?.ok)throw Error(response?.error||'The sound player is unavailable. Try Play again.');
  state=response.state;
 }
 if(action.type!=='get')await chrome.storage.local.set({soundSettings:settings});
 return state;
}
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
 if(sender.id!==chrome.runtime.id||message.target!=='sound-controller')return false;
 const result=queue.then(()=>control(message));queue=result.catch(()=>{});
 result.then(state=>{reply({ok:true,state});if(message.type!=='get')chrome.runtime.sendMessage({target:'sound-update',state}).catch(()=>{});},error=>reply({ok:false,error:error.message}));
 return true;
});
