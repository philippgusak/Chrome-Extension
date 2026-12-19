import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {SOUNDS,validateSound,soundDefaults} from '../sounds.js';
test('five local sound assets have valid WAV headers and nonempty audio',()=>{
 assert.equal(SOUNDS.length,5);assert.equal(new Set(SOUNDS.map(s=>s.id)).size,5);
 for(const sound of SOUNDS){assert.ok(existsSync(sound.file));const b=readFileSync(sound.file);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WAVE');assert.ok(b.length>100000);assert.equal(b.readUInt32LE(40)+44,b.length);}
});
test('sound settings validate catalog selection and volume boundaries',()=>{
 assert.deepEqual(validateSound(soundDefaults()),{track:'rain',volume:.35});
 for(const volume of [0,1,.6])assert.equal(validateSound({track:'wind',volume}).volume,volume);
 for(const volume of [-1,2,NaN,'50'])assert.throws(()=>validateSound({track:'wind',volume}));
 assert.throws(()=>validateSound({track:'https://example.com/sound',volume:.5}));
});
