import {test} from 'node:test';
import assert from 'node:assert/strict';
let listener,present=false,creates=0,stored={},player={track:'rain',volume:.35,playing:false};
globalThis.chrome={runtime:{id:'test',getURL:p=>'chrome-extension://test/'+p,async getContexts(){return present?[{}]:[];},onMessage:{addListener:f=>listener=f},async sendMessage(m){if(m.target==='sound-update')return;if(m.type!=='get'){player={...player,...m.settings};if(m.type==='play')player.playing=true;if(m.type==='pause')player.playing=false;}return {ok:true,state:structuredClone(player)};}},offscreen:{async createDocument(){assert.equal(present,false);present=true;creates++;}},storage:{local:{async get(){return structuredClone(stored);},async set(value){Object.assign(stored,structuredClone(value));}}}};
await import('../sound-service.js');
const send=action=>new Promise(resolve=>listener({target:'sound-controller',...action},{id:'test'},resolve));
test('one player across requests, persistent preferences and no automatic restart',async()=>{
 assert.equal((await send({type:'get'})).state.playing,false);assert.equal(creates,0);
 await Promise.all([send({type:'play'}),send({type:'play'})]);assert.equal(creates,1);
 assert.equal((await send({type:'select',track:'birds'})).state.playing,true);
 assert.equal((await send({type:'volume',volume:.2})).state.volume,.2);
 assert.equal((await send({type:'pause'})).state.playing,false);
 present=false;
 const result=await send({type:'get'});assert.equal(result.state.track,'birds');assert.equal(result.state.volume,.2);assert.equal(result.state.playing,false);assert.equal(creates,1);
 assert.equal((await send({type:'select',track:'unknown'})).ok,false);
 assert.equal((await send({type:'volume',volume:100})).ok,false);
 await send({type:'play'});assert.equal(creates,2);
});
test('invalid saved sound preferences recover on next selection', async () => {
  present = false;
  stored = {soundSettings:{track:'missing', volume:42}};
  const {state} = await send({type:'get'});
  assert.equal(state.track, 'rain');
  assert.equal(state.volume, .35);
  assert.equal((await send({type:'select',track:'birds'})).ok, true);
  assert.equal(stored.soundSettings.track, 'birds');
});
