import { remaining } from './core.js';
import { mountSoundPlayer } from './sound-ui.js';
const $=id=>document.getElementById(id);
$('app').innerHTML=`<header><div class="brand"><span aria-hidden="true">f</span>focus companion</div><time id="date"></time></header>
<section class="intro"><div class="eyebrow">A little space for a clearer mind</div><h1>Make room for what matters.</h1><p>One task. One moment. A little more focus.</p></section>
<div id="error" class="error" role="alert" hidden><span id="error-text"></span> <button id="retry-load" class="small">Retry</button></div>
<nav class="tabs" aria-label="Productivity tools"><button data-section="timer">Timer</button><button data-section="notes">Notes</button><button data-section="tasks">Tasks</button></nav>
<main class="dashboard"><section class="panel timer-panel selected" id="timer-panel" aria-labelledby="timer-heading"><div class="panel-title"><h2 id="timer-heading">Focus timer</h2><span class="number">01 / FOCUS</span></div><div class="timer-face"><div id="clock" class="clock" aria-label="Time remaining">25:00</div><p id="timer-status" role="status">Time for a fresh start.</p></div><div class="timer-controls"><button class="primary" id="timer-action">Start focus</button><button id="reset">Reset</button></div><div class="duration-row"><label for="duration">Session length</label><input id="duration" type="number" min="1" max="120" step="1" value="25"><span>min</span><button id="set-duration" class="small">Set</button></div></section>
<section class="panel" id="notes-panel" aria-labelledby="notes-heading"><div class="panel-title"><h2 id="notes-heading">Quick notes</h2><button id="clear-notes" class="quiet small">Clear</button></div><textarea id="notes" aria-label="Your notes" maxlength="10000" placeholder="A thought, an idea, a little reminder…&#10;&#10;Make some space in your mind."></textarea><div class="note-meta"><span id="note-status" role="status">Saved on this device</span><span id="note-count">0 / 10,000</span></div><div class="save-actions" id="note-recovery" hidden><button id="retry-notes" class="small">Retry save</button><button id="reload-notes" class="small">Load saved notes</button></div></section>
<section class="panel" id="tasks-panel" aria-labelledby="tasks-heading"><div class="panel-title"><h2 id="tasks-heading">To do list</h2><span class="number">03 / DO</span></div><p id="task-warning" role="alert" hidden>Some damaged tasks were skipped. Editing the list will keep only valid tasks.</p><form id="task-form"><input id="task-title" aria-label="New task" maxlength="200" placeholder="What's your next small step?" required><button class="primary" aria-label="Add task">+</button></form><div class="filters" role="group" aria-label="Filter tasks"><button data-filter="all" aria-pressed="true">All</button><button data-filter="active" aria-pressed="false">Active</button><button data-filter="completed" aria-pressed="false">Completed</button></div><ul class="tasks" id="tasks"></ul><div id="empty" class="empty"></div><div class="task-bottom"><span id="task-count">0 active tasks</span><button id="clear-completed" class="quiet small">Clear completed</button></div></section></main>
<footer><p>Slow down. You're right where you need to be.</p><button id="settings" class="quiet">Settings & help</button></footer>
<dialog id="confirm-dialog"><h2 id="confirm-title"></h2><p id="confirm-text"></p><div class="actions"><button id="confirm-cancel">Cancel</button><button id="confirm-ok" class="primary">Confirm</button></div></dialog>
<dialog id="edit-dialog"><form id="edit-form"><h2>Edit task</h2><label for="edit-title">Task title</label><input type="text" id="edit-title" maxlength="200" required><p id="edit-error" role="alert"></p><div class="actions"><button type="button" id="edit-cancel">Cancel</button><button class="primary">Save</button></div></form></dialog>
<dialog id="settings-dialog"><h2>Your quiet corner</h2><label class="settings-row"><input id="notifications" type="checkbox"> Desktop completion notifications</label><p>Everything stays in this Chrome profile. No account, tracking or cloud sync. Your notes and tasks are removed if you uninstall the extension.</p><p>Timers continue when you close this page. Alerts may be delayed while Chrome is closed or your device is asleep. The session updates when the extension next runs.</p><p>One shared notepad · 10,000 characters<br>Up to 200 tasks · 200 characters each</p><div class="actions"><button id="settings-close" class="primary">Back to focus</button></div></dialog>`;
mountSoundPlayer();
const soundStyle=document.createElement('link');soundStyle.rel='stylesheet';soundStyle.href='sound.css';document.head.append(soundStyle);
$('settings-dialog').querySelector('.actions').insertAdjacentHTML('beforebegin','<p><a class="sound-credits" href="audio/CREDITS.html" target="_blank" rel="noopener">Nature sound sources and credits</a></p>');
$('app').hidden=true;
document.body.insertAdjacentHTML('afterbegin', `<section id="welcome" class="welcome" aria-labelledby="welcome-title"><div class="welcome-card"><div class="brand"><span aria-hidden="true">f</span>focus companion</div><p class="eyebrow">Your own little space to focus</p><h1 id="welcome-title">A fresh start.<br>A space for you.</h1><p class="welcome-copy">Before we begin, what should we call you?</p><form id="welcome-form"><label for="welcome-name">Your name</label><input id="welcome-name" type="text" autocomplete="given-name" maxlength="50" placeholder="e.g. Philipp" required aria-describedby="welcome-error" disabled><button id="welcome-submit" class="primary" disabled>Let’s begin <span aria-hidden="true">→</span></button></form><p id="welcome-error" class="name-error" role="status">Loading your space…</p><button id="welcome-retry" class="small" hidden>Try again</button><p class="welcome-privacy">Just for your greeting. Saved only on this device.</p></div></section>`);
$('settings-dialog').querySelector('h2').insertAdjacentHTML('afterend', `<form id="name-form" class="name-form"><label for="settings-name">Your name</label><div class="row"><input id="settings-name" type="text" maxlength="50" autocomplete="given-name" required><button class="small" id="save-name">Save name</button></div><p id="name-status" class="name-error" role="status"></p></form>`);
const formatter=new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long'});
function refreshDate(){
 const today=formatter.format(new Date());
 if($('date').textContent!==today)$('date').textContent=today;
}
refreshDate();
document.addEventListener('visibilitychange',refreshDate);
let welcomeResolved=false,entering=false;
async function revealDashboard(animate){
 if(entering)return;entering=true;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(animate&&!reduced){await $('welcome').animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-16px)'}],{duration:280,easing:'ease-in',fill:'forwards'}).finished;}
 $('welcome').hidden=true;$('app').hidden=false;
 if(animate&&!reduced)$('app').animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,easing:'ease-out'});
 if(animate){const target=document.body.classList.contains('popup')?document.querySelector('[data-section][aria-pressed="true"]'):document.querySelector('.intro h1');target.tabIndex=-1;target.focus({preventScroll:true});}
 entering=false;
}
function renderWelcome(){
 const name=state.preferences.name||'';
 document.querySelector('.intro h1').textContent=name?`Make room for you, ${name}.`:'Make room for what matters.';
 if(document.activeElement!==$('settings-name'))$('settings-name').value=name;
 if(name){if(!$('welcome').hidden)revealDashboard(welcomeResolved);}
 else{$('welcome-error').textContent='';$('welcome-retry').hidden=true;$('welcome-name').disabled=false;$('welcome-submit').disabled=false;if(!welcomeResolved)$('welcome-name').focus();}
 welcomeResolved=true;
}
$('welcome-form').onsubmit=async e=>{
 e.preventDefault();$('welcome-submit').disabled=true;$('welcome-error').textContent='Saving your name…';
 try{state=await send({type:'name',value:$('welcome-name').value});render();}
 catch(e){$('welcome-error').textContent=e.message;$('welcome-submit').disabled=false;}
};
$('name-form').onsubmit=async e=>{
 e.preventDefault();$('save-name').disabled=true;
 try{state=await send({type:'name',value:$('settings-name').value});render();$('name-status').textContent='Name saved.';}
 catch(e){$('name-status').textContent=e.message;}
 finally{$('save-name').disabled=false;}
};
$('welcome-retry').onclick=load;
let state,filter='all',noteRevision=0,noteDirty=false,noteBusy=0,noteFailed=false,editing=null,refreshBusy=false,lastSentText='';
const extension=typeof chrome!=='undefined'&&!!chrome.runtime?.id;
let previewState;
async function send(action){
 if(extension){const r=await chrome.runtime.sendMessage(action);if(!r?.ok)throw Error(r?.error||'Could not respond. Please retry.');return r.state;}
 const {defaults,apply}=await import('./core.js');previewState ||= JSON.parse(localStorage.getItem('focus-preview')||'null')||defaults();
 if(action.type!=='get')previewState=apply(previewState,action);
 if(previewState.timer.status==='running'&&previewState.timer.end<=Date.now())previewState.timer={...previewState.timer,status:'completed',remaining:0,end:null};
 localStorage.setItem('focus-preview',JSON.stringify(previewState));return structuredClone(previewState);
}
function error(message){$('error-text').textContent=message;$('error').hidden=false;if(!$('welcome').hidden){$('welcome-error').textContent=message;$('welcome-retry').hidden=false;}}
async function load(){if(refreshBusy)return;refreshBusy=true;try{state=await send({type:'get'});$('error').hidden=true;render();}catch(e){error('Could not load saved data. '+e.message);}finally{refreshBusy=false;}}
async function mutate(action){try{state=await send(action);$('error').hidden=true;render();return true;}catch(e){error(e.message);return false;}}
function confirmAction(title,text){$('confirm-title').textContent=title;$('confirm-text').textContent=text;const d=$('confirm-dialog');d.returnValue='cancel';d.showModal();return new Promise(resolve=>d.addEventListener('close',()=>resolve(d.returnValue==='yes'),{once:true}));}
$('confirm-cancel').onclick=()=>$('confirm-dialog').close('cancel');$('confirm-ok').onclick=()=>$('confirm-dialog').close('yes');
function tick(){refreshDate();if(!state)return;const sec=Math.ceil(remaining(state.timer)/1000);$('clock').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');if(state.timer.status==='running'&&sec===0)load();}
function render(){if(!state)return;renderWelcome();const t=state.timer;
 $('timer-action').textContent={ready:'Start focus',running:'Pause',paused:'Resume',completed:'Start again'}[t.status];
 $('timer-status').textContent={ready:'Time for a fresh start.',running:'One thing at a time. You have this.',paused:'Take a breath. Resume when ready.',completed:'Session complete. Nicely done.'}[t.status];
 $('duration').disabled=$('set-duration').disabled=['running','paused'].includes(t.status);if($('duration').disabled)pendingDuration=false;if(!pendingDuration&&document.activeElement!==$('duration'))$('duration').value=t.duration;
 $('reset').disabled=t.status==='ready';$('notifications').checked=state.preferences.notifications;
 document.querySelectorAll('[data-section]').forEach(b=>{const selected=b.dataset.section===state.preferences.section;b.setAttribute('aria-selected',selected);b.setAttribute('aria-pressed',selected);$(b.dataset.section+'-panel').classList.toggle('selected',selected);});
 if(!noteDirty&&!noteBusy){$('notes').value=state.notes.text;noteRevision=state.notes.revision;lastSentText=state.notes.text;}
 $('note-count').textContent=$('notes').value.length.toLocaleString()+' / 10,000';renderTasks();tick();
}
let taskRenderKey='';
function renderTasks(){
 $('task-warning').hidden=!state.taskWarning;
 const key=JSON.stringify([state.tasks,filter]);if(key===taskRenderKey)return;taskRenderKey=key;
 const focusKey=document.activeElement?.dataset?.focusKey;
 renderTaskRows();
 if(focusKey){Array.from($('tasks').querySelectorAll('[data-focus-key]')).find(x=>x.dataset.focusKey===focusKey)?.focus();}
}
function renderTaskRows(){const list=$('tasks');list.replaceChildren();const visible=state.tasks.filter(t=>filter==='all'||(filter==='completed'?t.done:!t.done));
 for(const task of visible){const li=document.createElement('li');li.className='task'+(task.done?' done':'');const check=document.createElement('input');check.type='checkbox';check.dataset.focusKey=task.id+'-toggle';check.checked=task.done;check.setAttribute('aria-label','Mark '+task.title+(task.done?' active':' complete'));check.onchange=()=>mutate({type:'toggle',id:task.id,done:check.checked});const label=document.createElement('span');label.className='task-name';label.textContent=task.title;
 const actions=document.createElement('span');actions.className='task-actions';const edit=document.createElement('button');edit.textContent='Edit';edit.dataset.focusKey=task.id+'-edit';edit.setAttribute('aria-label','Edit '+task.title);edit.onclick=()=>{editing=task;$('edit-title').value=task.title;$('edit-error').textContent='';$('edit-dialog').showModal();};const del=document.createElement('button');del.textContent='×';del.dataset.focusKey=task.id+'-delete';del.setAttribute('aria-label','Delete '+task.title);del.onclick=async()=>{if(await confirmAction('Delete task?',task.title))await mutate({type:'delete',id:task.id});};actions.append(edit,del);li.append(check,label,actions);list.append(li);}
 $('empty').hidden=visible.length>0;$('empty').textContent=filter==='completed'?'No completed tasks yet.':filter==='active'?'Nothing left on your list. Take a breath.':'A little less on your mind. Add your first task above.';const active=state.tasks.filter(x=>!x.done).length;$('task-count').textContent=active+' active task'+(active===1?'':'s');$('clear-completed').disabled=!state.tasks.some(x=>x.done);
}
let pendingDuration=false;
$('duration').oninput=()=>{pendingDuration=true;};
$('timer-action').onclick=async()=>{
 if(!state)return;
 const type={ready:'start',running:'pause',paused:'resume',completed:'start'}[state.timer.status];
 const action={type,id:crypto.randomUUID()};
 if(type==='start')action.duration=$('duration').valueAsNumber;
 if(await mutate(action))pendingDuration=false;
};
$('set-duration').onclick=async()=>{
 if(await mutate({type:'duration',value:$('duration').valueAsNumber}))pendingDuration=false;
};
$('reset').onclick=async()=>{if(state&&(!['running','paused'].includes(state.timer.status)||await confirmAction('Reset this session?','The current session will be discarded.')))mutate({type:'reset'});};
let failedBase=null;
async function saveNotes(){
 if(!noteDirty||!state||noteFailed)return;
 // Dispatch every input immediately so closing the popup cannot discard a queued draft.
 const text=$('notes').value,revision=noteRevision++,previousText=lastSentText;lastSentText=text;noteBusy++;
 $('note-status').textContent='Saving…';
 try{const response=await send({type:'notes',text,revision,previousText});state=response;if(!noteFailed){noteDirty=$('notes').value!==text;$('note-status').textContent=noteDirty?'Saving…':'Saved on this device';$('note-recovery').hidden=true;}}
 catch(e){failedBase??={revision,previousText};$('retry-notes').hidden=false;noteFailed=true;noteDirty=true;$('note-status').textContent='Could not save. '+e.message;$('note-recovery').hidden=false;}
 finally{noteBusy--;}
}
$('notes').addEventListener('input',()=>{noteDirty=true;$('note-count').textContent=$('notes').value.length.toLocaleString()+' / 10,000';saveNotes();});
for(const id of ['notes','task-title','edit-title']){
 const field=$(id);
 const notice=document.createElement('p');
 notice.role='alert';
 notice.className='error';
 notice.hidden=true;
 (id==='task-title'?$('task-form'):field).after(notice);
 function check(event,text){
  const available=field.maxLength-field.value.length+field.selectionEnd-field.selectionStart;
  if(text.length>available){
   event.preventDefault();
   notice.textContent='Text exceeds the '+field.maxLength.toLocaleString('en-GB')+' character limit. Shorten it and try again.';
   notice.hidden=false;
  }
 }
 field.addEventListener('paste',e=>check(e,e.clipboardData.getData('text/plain')));
 field.addEventListener('beforeinput',e=>{if(e.inputType.startsWith('insert'))check(e,e.data??(id==='notes'&&e.inputType==='insertLineBreak'?'\n':''));});
 field.addEventListener('input',()=>{notice.hidden=true;});
}
$('retry-notes').onclick=async()=>{
 if(noteBusy||!failedBase)return;
 try{
  const latest=await send({type:'get'});
  if(latest.notes.revision!==failedBase.revision||latest.notes.text!==failedBase.previousText){
   $('retry-notes').hidden=true;
   throw Error('Saved notes changed. Copy your draft, then load saved notes.');
  }
  noteRevision=failedBase.revision;
  lastSentText=failedBase.previousText;
  failedBase=null;
  noteFailed=false;
  await saveNotes();
 }catch(e){$('note-status').textContent=e.message;}
};
$('reload-notes').onclick=async()=>{
 if(noteBusy||!await confirmAction('Load saved notes?','Copy any unsaved text you want to keep first. This replaces your current draft.'))return;
 try{
  state=await send({type:'get'});
  noteDirty=noteFailed=false;
  failedBase=null;
  $('note-recovery').hidden=true;
  render();
  $('note-status').textContent='Saved notes loaded';
 }catch(e){$('note-status').textContent=e.message;}
};
$('clear-notes').onclick=async()=>{if(await confirmAction('Clear your notes?','This removes only the notepad. Your tasks and timer will stay.')){$('notes').value='';noteDirty=true;saveNotes();$('note-count').textContent='0 / 10,000';}};
$('task-form').onsubmit=async e=>{e.preventDefault();const value=$('task-title').value;if(await mutate({type:'add',title:value,id:crypto.randomUUID()})){$('task-title').value='';$('task-title').focus();}};
$('edit-form').onsubmit=async e=>{e.preventDefault();try{state=await send({type:'edit',id:editing.id,title:$('edit-title').value,previous:editing.title});$('edit-dialog').close();render();}catch(e){$('edit-error').textContent=e.message;}};
$('edit-cancel').onclick=()=>$('edit-dialog').close();
$('clear-completed').onclick=async()=>{const count=state.tasks.filter(t=>t.done).length;if(await confirmAction('Clear completed tasks?',`Remove ${count} completed task${count===1?'':'s'}?`))mutate({type:'clearCompleted'});};
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x===b));renderTasks();});
document.querySelectorAll('[data-section]').forEach(b=>b.onclick=()=>mutate({type:'section',value:b.dataset.section}));
$('settings').onclick=()=>$('settings-dialog').showModal();$('settings-close').onclick=()=>$('settings-dialog').close();$('notifications').onchange=()=>mutate({type:'notifications',value:$('notifications').checked});$('retry-load').onclick=load;
if(extension)chrome.storage.onChanged.addListener((changes,area)=>{
 if(area==='local'&&Object.keys(changes).some(k=>['tasks','notes','preferences','timer'].includes(k)))load();
});
window.addEventListener('focus',load);setInterval(tick,500);await load();
