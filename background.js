import { defaults, apply } from './core.js';
import './sound-service.js';
let queue = Promise.resolve();
const serial = work => { const result = queue.then(work); queue = result.catch(() => {}); return result; };
async function read() {
  const data = await chrome.storage.local.get(['timer','notes','tasks','preferences']);
  return {...defaults(), ...data, preferences: {...defaults().preferences, ...data.preferences}};
}
async function save(s) { await chrome.storage.local.set(s); }
async function reconcile(s) {
  if (s.timer.status === 'running' && s.timer.end <= Date.now()) {
    s.timer = {...s.timer, status: 'completed', remaining: 0, end: null};
    // Persist completion before notification to avoid replay after worker restart.
    await save(s);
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
      await save(state);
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
