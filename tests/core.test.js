import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaults,apply,remaining} from '../core.js';
test('name is trimmed, validated and preserves existing data',()=>{const original=defaults();original.tasks=[{id:'a',title:'Keep me',done:false}];const next=apply(original,{type:'name',value:'  Philipp  '});assert.equal(next.preferences.name,'Philipp');assert.deepEqual(next.tasks,original.tasks);assert.equal(original.preferences.name,'');for(const value of ['', '   ', 'x'.repeat(51), null, 'a\nb'])assert.throws(()=>apply(original,{type:'name',value}));assert.equal(apply(original,{type:'name',value:'Élodie 李'}).preferences.name,'Élodie 李');});
test('timer retains elapsed time through pause and resume',()=>{let s=apply(defaults(),{type:'start',id:'a'},1000);assert.equal(remaining(s.timer,61000),1440000);s=apply(s,{type:'pause'},61000);assert.equal(remaining(s.timer,900000),1440000);s=apply(s,{type:'resume'},900000);assert.equal(s.timer.end,2340000);s=apply(s,{type:'reset'});assert.equal(s.timer.end,null);assert.equal(s.timer.remaining,1500000);});
test('duplicate starts and duration validation',()=>{let s=apply(defaults(),{type:'start',id:'a'},0);assert.deepEqual(apply(s,{type:'start',id:'b'},5000),s);for(const value of [0,121,1.2,NaN])assert.throws(()=>apply(defaults(),{type:'duration',value}));assert.throws(()=>apply(s,{type:'duration',value:10}));assert.equal(remaining(s.timer,9999999),0);});
test('stale notes cannot overwrite newer content',()=>{let s=apply(defaults(),{type:'notes',text:'first\n日本語',revision:0});assert.throws(()=>apply(s,{type:'notes',text:'stale',revision:0}));assert.equal(s.notes.text,'first\n日本語');assert.throws(()=>apply(s,{type:'notes',text:'a'.repeat(10001),revision:1}));});
test('duplicate titles independent and edits detect conflicts',()=>{let s=apply(defaults(),{type:'add',id:'a',title:' Same '});s=apply(s,{type:'add',id:'b',title:'Same'});s=apply(s,{type:'toggle',id:'a',done:true});assert.equal(s.tasks[0].done,false);s=apply(s,{type:'edit',id:'b',title:'New',previous:'Same'});assert.throws(()=>apply(s,{type:'edit',id:'b',title:'Old',previous:'Same'}));s=apply(s,{type:'clearCompleted'});assert.equal(s.tasks.length,1);assert.equal(s.tasks[0].id,'b');});
test('task boundaries and plain text',()=>{assert.throws(()=>apply(defaults(),{type:'add',title:'  '}));assert.throws(()=>apply(defaults(),{type:'add',title:'a'.repeat(201)}));let s=defaults();for(let i=0;i<200;i++)s=apply(s,{type:'add',title:'<script>literal</script>',id:String(i)});assert.throws(()=>apply(s,{type:'add',title:'overflow',id:'x'}));assert.equal(s.tasks[0].title,'<script>literal</script>');});
test('Start validates and uses the typed duration immediately', () => {
  const {timer} = apply(defaults(), {type:'start', id:'focus', duration:7}, 1000);
  assert.equal(timer.end, 421000);
  for (const duration of [0, 121, 1.5, NaN])
    assert.throws(() => apply(defaults(), {type:'start', duration}));
});
