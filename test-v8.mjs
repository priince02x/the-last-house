import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {create,begin,view} from './lib/house.mjs';
import {reply,remember,brains} from './lib/strategy.mjs';
import {createLocalAI,buildPrompt,validateLine} from './public/local-ai.mjs';
let replies=0,distinct=0;
for(const lang of ['en','mix','hi'])for(let id=1;id<8;id++){
 const state=create(8,0);state.seed=4244;state.lang=lang;begin(state,0);
 for(const [topic,count] of [['tell me a joke',10],['vote for me',10],['chai?',6],['what is your plan',6]]){
  const lines=Array.from({length:count},()=>reply(state,id,0,topic));
  assert(lines.every(l=>l.length>=5&&l.length<=150));
  assert(new Set(lines).size>=count-1,JSON.stringify({lang,id,topic,lines}));
  if(lang==='hi')assert(lines.every(l=>/[\u0900-\u097f]/.test(l)));
  replies+=count;distinct+=new Set(lines).size;
 }
 remember(state,id,'broken',0);state.trust[id][0]=-5;
 const line=reply(state,id,0,'vote');assert(line.length>5);assert.equal(brains(state)[id].tone,'hurt');assert(!('brains' in view(state,0)));
}
const prompt=buildPrompt({id:1,from:0,lang:'mix',round:2,phase:'discuss',mood:'hurt',history:[{i:0,msg:'hello'},{i:1,msg:'hey'}],events:[{kind:'broken',other:0,round:1}],latest:'you betrayed me?',fallback:'I remember the deal',previous:['hey']});
assert.match(prompt[0].content,/Tara.*Hinglish/);assert.match(prompt[1].content,/broken/);assert.match(prompt[1].content,/you betrayed me/);
assert.equal(validateLine('hello there',{previous:['Hello there!']}),'');assert.equal(validateLine('hello there',{lang:'hi'}),'');assert.equal(validateLine('https://example.com'), '');assert.equal(validateLine('Bhai, vote toh baad mein; chai pehle!',{lang:'mix'}),'Bhai, vote toh baad mein; chai pehle!');
let worker;const emitted=[];const makeWorker=()=>worker={postMessage(m){emitted.push(m)},terminate(){this.terminated=true}};
const noGPU=createLocalAI({getGPU:()=>undefined});await noGPU.enable();assert.equal(noGPU.status,'unavailable');assert.equal(await noGPU.generate(prompt),'');
const ai=createLocalAI({getGPU:()=>({requestAdapter:async()=>({features:new Set(['shader-f16'])})}),makeWorker,timeout:20,loadTimeout:100});
await ai.enable();assert.equal(ai.status,'loading');assert.match(emitted[0].model,/q4f16_1-MLC/);
worker.onmessage({data:{kind:'progress',progress:.5}});assert.equal(ai.info.progress,.5);worker.onmessage({data:{kind:'ready'}});assert.equal(ai.status,'ready');
const generating=ai.generate(prompt,{lang:'mix'});assert.equal(await ai.generate(prompt),'');worker.onmessage({data:{kind:'reply',id:emitted.at(-1).id,text:'Mujhe chai se zyada trophy ki fikr hai.'}});assert.match(await generating,/trophy/);
const invalid=ai.generate(prompt,{lang:'mix',previous:['same line']});worker.onmessage({data:{kind:'reply',id:emitted.at(-1).id,text:'same line'}});assert.equal(await invalid,'');
assert.equal(await ai.generate(prompt),'');assert.equal(ai.status,'error');assert(worker.terminated);
await ai.enable();worker.onmessage({data:{kind:'error'}});assert.equal(ai.status,'error');
await ai.enable();worker.onmessage({data:{kind:'ready'}});const pending=ai.generate(prompt);ai.stop();assert.equal(await pending,'');assert.equal(ai.status,'off');
for(const file of ['strategy','story-dialogue'])assert.equal(readFileSync('lib/'+file+'.mjs','utf8'),readFileSync('public/'+file+'.mjs','utf8'));
assert.match(readFileSync('public/game.js','utf8'),/source:generated\?'device':'standard'/);
console.log('V8: '+replies+' sustained multilingual replies, '+distinct+' distinct within repeated-topic groups; memory isolation, prompt validation, simulated model setup, progress, generation, rejection, timeout and cancellation passed. Real model inference not tested.');
