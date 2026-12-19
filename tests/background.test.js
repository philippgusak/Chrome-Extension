import {test} from 'node:test';
import assert from 'node:assert/strict';
let listener, alarmListener, failRead=false,failWrite=false,stored={},notifications=[],alarms=new Map();
globalThis.chrome={runtime:{id:'test',onMessage:{addListener:f=>listener=f},onStartup:{addListener(){}},onInstalled:{addListener(){}}},storage:{local:{async get(){if(failRead)throw Error('read unavailable');return structuredClone(stored);},async set(s){if(failWrite)throw Error('write unavailable');Object.assign(stored,structuredClone(s));}}},alarms:{async create(k,v){alarms.set(k,v);},async clear(k){alarms.delete(k);},onAlarm:{addListener:f=>alarmListener=f}},notifications:{async create(id,value){notifications.push({id,value});}}};
await import('../background.js');
const send=action=>new Promise(resolve=>listener(action,{id:'test'},resolve));
test('worker persistence, recovery, notifications and failures',async()=>{
 assert.equal((await send({type:'get'})).ok,true);
 await send({type:'start',id:'session'});assert.ok(alarms.has('focus-session'));
 stored.timer.end=Date.now()-100;
 await send({type:'get'});await send({type:'get'});
 assert.equal(stored.timer.status,'completed');assert.equal(notifications.length,1);assert.equal(alarms.size,0);
 const results=await Promise.all([send({type:'notes',revision:0,previousText:'',text:'a'}),send({type:'notes',revision:1,previousText:'a',text:'ab'}),send({type:'notes',revision:2,previousText:'ab',text:'abc'})]);
 assert.ok(results.every(r=>r.ok));assert.equal(stored.notes.text,'abc');
 const before=structuredClone(stored);failRead=true;assert.equal((await send({type:'get'})).ok,false);assert.deepEqual(stored,before);failRead=false;
 failWrite=true;assert.equal((await send({type:'add',id:'fail',title:'keep draft'})).ok,false);assert.deepEqual(stored,before);failWrite=false;
 await send({type:'notifications',value:false});await send({type:'start',id:'second'});stored.timer.end=Date.now()-100;await send({type:'get'});assert.equal(notifications.length,1);
});
test('damaged tasks are skipped without rewriting them on unrelated saves', async () => {
  const valid = {id:'ok', title:'Keep', done:false};
  stored = {tasks:[null, valid], timer:{status:'running'}, preferences:{name:4}};
  const {state} = await send({type:'get'});
  assert.equal(state.taskWarning, true);
  assert.deepEqual(state.tasks, [valid]);
  assert.equal(state.timer.status, 'ready');
  assert.equal(state.preferences.name, '');
  assert.equal((await send({type:'name', value:'Alex'})).ok, true);
  assert.deepEqual(stored.tasks, [null, valid]);
});
