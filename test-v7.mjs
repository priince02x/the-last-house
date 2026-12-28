import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {create,begin,action,view} from './lib/house.mjs';
import {brains,remember,reply} from './lib/strategy.mjs';
const intents=['hello','tell a joke','chai?','thank you','sorry','why your plan?','proof','vote','alliance','stop','hello again','tell a joke again'];
let count=0,vers=0;
for(const lang of ['en','hi','mix'])for(let id=1;id<8;id++){
 const s=create(8,0);s.seed=1234;s.lang=lang;begin(s,0);
 const lines=intents.map(m=>reply(s,id,0,m));
 assert(lines.every(l=>typeof l==='string'&&l.length>4&&l.length<=150));
 assert(new Set(lines).size>=10);
 if(lang==='hi')assert(lines.every(l=>/[\u0900-\u097f]/.test(l)));
 count+=lines.length;vers+=new Set(lines).size;
 remember(s,id,'broken',0);s.trust[id][0]=-5;
 assert.match(reply(s,id,0,'vote'),lang==='en'?/promise|deal|vote/i:lang==='mix'?/vaada|deal|vote/i:/वादा|समझौता|वोट/);
 assert.equal(brains(s)[id].tone,'hurt');
 reply(s,id,0,'tell me a joke');assert.equal(brains(s)[id].tone,'playful');
 assert(!('brains' in view(s,0)));
}
const s=create(4,0);s.lang='mix';begin(s,0);action(s,0,{kind:'msg',seq:s.seq,target:1,text:'tell me a joke'},1000);
assert(view(s,0).msgs.some(x=>x.i===1&&x.tone==='playful'));assert(!view(s,2).msgs.some(x=>x.j===0));
for(const x of ['house','strategy','drama'])assert.equal(readFileSync('public/'+x+'.mjs','utf8'),readFileSync('lib/'+x+'.mjs','utf8'));
const ui=readFileSync('public/game.js','utf8');
assert(ui.includes("b('join', 'Join room with code'")&&ui.includes("primary('friends','Create room'")&&ui.includes("b('copyCode', 'Copy code'"));
console.log('V7: '+count+' multilingual dialogue replies, '+vers+' distinct per-bot replies across intent suites; emotion, private chat and join UI assertions passed.');
