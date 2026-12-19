import {SOUNDS,soundDefaults} from './sounds.js';
import {createSoundPlayer} from './sound-player.js';
export function mountSoundPlayer(){
 const container=document.createElement('section');container.className='sound-bar';container.setAttribute('aria-labelledby','sound-heading');
 container.innerHTML=`<div class="sound-label"><span class="sound-symbol" aria-hidden="true">♫</span><div><h2 id="sound-heading">A little nature, in the background.</h2><p id="sound-status" role="status">Choose a sound and press Play.</p></div></div><div class="sound-controls"><label class="sound-select-label" for="sound-track">Sound<select id="sound-track"></select></label><button class="primary" id="sound-play" disabled>Play</button><label class="sound-volume" for="sound-volume">Volume <output id="sound-volume-value">35%</output><input id="sound-volume" type="range" min="0" max="100" value="35"></label></div>`;
 document.querySelector('.dashboard').after(container);
 const $=id=>document.getElementById(id);
 for(const sound of SOUNDS){const option=document.createElement('option');option.value=sound.id;option.textContent=sound.name;$('sound-track').append(option);}
 const extension=typeof chrome!=='undefined'&&!!chrome.runtime?.id;
 let current={...soundDefaults(),playing:false},busy=false;
 const preview=extension?null:createSoundPlayer((error,state)=>{current=state;render();$('sound-status').textContent=error;});
 function render(){
  $('sound-track').value=current.track;$('sound-volume').value=Math.round(current.volume*100);$('sound-volume-value').textContent=Math.round(current.volume*100)+'%';
  $('sound-play').textContent=current.playing?'Pause':'Play';$('sound-play').setAttribute('aria-label',current.playing?'Pause nature sound':'Play nature sound');
  $('sound-play').disabled=busy;$('sound-track').disabled=busy;$('sound-volume').disabled=busy;
  $('sound-status').textContent=current.playing?`Playing ${SOUNDS.find(s=>s.id===current.track).name.toLowerCase()}.`:'Paused · press Play when you’re ready.';
 }
 async function request(action){
  if(extension){const r=await chrome.runtime.sendMessage({target:'sound-controller',...action});if(!r?.ok)throw Error(r?.error||'Sound player unavailable.');return r.state;}
  const saved=JSON.parse(localStorage.getItem('focus-sound-preview')||'null')||soundDefaults();
  const settings={...saved,...(action.type==='select'?{track:action.track}:{}),...(action.type==='volume'?{volume:action.volume}:{})};
  const result=await preview.command({...action,type:action.type==='get'?'select':action.type,settings});localStorage.setItem('focus-sound-preview',JSON.stringify(settings));return result;
 }
 async function act(action){if(busy)return;busy=true;render();try{current=await request(action);busy=false;render();}catch(e){busy=false;render();$('sound-status').textContent=e.message;}}
 $('sound-play').onclick=()=>act({type:current.playing?'pause':'play'});
 $('sound-track').onchange=()=>act({type:'select',track:$('sound-track').value});
 $('sound-volume').oninput=()=>$('sound-volume-value').textContent=$('sound-volume').value+'%';
 $('sound-volume').onchange=()=>act({type:'volume',volume:Number($('sound-volume').value)/100});
 if(extension)chrome.runtime.onMessage.addListener(message=>{if(message.target==='sound-update'){current=message.state;render();if(message.error)$('sound-status').textContent=message.error;}});
 window.addEventListener('focus',()=>act({type:'get'}));
 act({type:'get'});
}
