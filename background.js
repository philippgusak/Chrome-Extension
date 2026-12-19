import { defaults, apply, validTasks } from './core.js';
import './sound-service.js';
let queue = Promise.resolve();
const serial = work => { const result = queue.then(work); queue = result.catch(() => {}); return result; };
async function read() {
  const data = await chrome.storage.local.get(['timer','notes','tasks','preferences']);
  const s = defaults();
  const t = data.timer;
  if (['ready','running','paused','completed'].includes(t?.status) &&
      Number.isInteger(t.duration) && t.duration >= 1 && t.duration <= 120 &&
      Number.isFinite(t.remaining) && t.remaining >= 0 &&
      (t.status !== 'running' || Number.isFinite(t.end))) s.timer = t;
  if (typeof data.notes?.text === 'string') {
    s.notes = {text:data.notes.text, revision:Number.isSafeInteger(data.notes.revision) ? data.notes.revision : 0};
  }
  const prefs = data.preferences || {};
  if (typeof prefs.name === 'string') s.preferences.name = prefs.name;
  if (typeof prefs.notifications === 'boolean') s.preferences.notifications = prefs.notifications;
  if (['timer','notes','tasks'].includes(prefs.section)) s.preferences.section = prefs.section;
  s.tasks = validTasks(data.tasks);
  if (data.tasks !== undefined && (!Array.isArray(data.tasks) || s.tasks.length !== data.tasks.length))
    s.taskWarning = true;
  return s;
}
async function save(s, key) {
  await chrome.storage.local.set({[key]:s[key]});
}
async function reconcile(s) {
  if (s.timer.status === 'running' && s.timer.end <= Date.now()) {
    s.timer = {...s.timer, status: 'completed', remaining: 0, end: null};
    // Persist completion before notification to avoid replay after worker restart.
    await save(s, 'timer');
    if (s.preferences.notifications) {
      try { await chrome.notifications.create('focus-' + s.timer.session, {type:'basic', iconUrl:'icons/icon128.png', title:'Session complete', message:'You made time for what matters. Take a moment to breathe.'}); } catch { /* Completion remains available in the UI. */ }
    }
  }
  return s;
}
async function schedule(s) {
  if (s.timer.status === 'running') await chrome.alarms.create('focus-session', {when:s.timer.end});
  else await chrome.alarms.clear('focus-session');
}
chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (sender.id !== chrome.runtime.id || message.target) return false;
  serial(async () => {
    let state = await reconcile(await read());
    if (message.type !== 'get') {
      state = apply(state, message);
      const key = ['add','toggle','delete','edit','clearCompleted'].includes(message.type) ? 'tasks'
        : ['name','section','notifications'].includes(message.type) ? 'preferences'
        : message.type === 'notes' ? 'notes' : 'timer';
      await save(state,key);
      if (key === 'tasks') delete state.taskWarning;
    }
    await schedule(state);
    return state;
  }).then(state => reply({ok:true,state}), error => reply({ok:false,error:error.message || 'Could not save. Try again.'}));
  return true;
});
const recover = () => serial(async () => { const state = await reconcile(await read()); await schedule(state); }).catch(console.error);
chrome.alarms.onAlarm.addListener(alarm => { if (alarm.name === 'focus-session') recover(); });
chrome.runtime.onStartup.addListener(recover);
chrome.runtime.onInstalled.addListener(recover);
