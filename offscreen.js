import {createSoundPlayer} from './sound-player.js';
const player=createSoundPlayer((error,state)=>chrome.runtime.sendMessage({target:'sound-update',error,state}).catch(()=>{}));
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
 if(sender.id!==chrome.runtime.id||message.target!=='sound-player')return false;
 player.command(message).then(state=>reply({ok:true,state}),error=>reply({ok:false,error:error.message}));
 return true;
});
