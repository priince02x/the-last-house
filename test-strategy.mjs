import assert from 'node:assert/strict';
import {create,begin,active,view,tick,action} from './lib/house.mjs';
import {brains,remember,planVote,reply} from './lib/strategy.mjs';
import {createGeminiAgent} from './lib/gemini-v5.mjs';
const s=create(8,0);s.seed=1234;begin(s,100);
assert(brains(s).length===8); assert(!('brains' in view(s,0)));
for(const o of s.offers.filter(o=>o.from!==0&&o.to!==0))assert(!view(s,0).offers.includes(o));
let kept=0,broken=0;
for(let seed=1;seed<=100;seed++){
 const t=create(8,0);t.seed=seed;begin(t,100);
 for(const i of [2,3,4,5,6,7]){
  t.people[i].human=false;t.offers=[{from:i,to:0,ok:true}];
  t.trust[i][1]=5;t.people[0].score=3;
  const vote=planVote(t,t.people[i],active(t).filter(q=>q.id!==i));
  if(vote===0)kept++;else broken++;
 }
}
assert(kept>0&&broken>0);
for(const lang of ['en','hi','mix']){
 s.lang=lang;remember(s,1,'broken',0);s.trust[1][0]=-4;
 const lines=new Set(Array.from({length:3},()=>reply(s,1,0,'vote')));
 assert.equal(lines.size,3);if(lang==='hi')assert(/[\u0900-\u097f]/.test([...lines][0]));
}
const p=s.people[1],choices=active(s).filter(q=>q.id!==1);
const env={PRIVATE_AI_TEST:'1',ADULT_PRIVATE_TEST:'1',GEMINI_FREE_TIER_CONFIRMED:'1',GEMINI_API_KEY:'mock-only'};
let requests=0;
const planner=createGeminiAgent({env,reserve:async()=>true,request:async(url,opts)=>{requests++;assert(!opts.body.includes('Veer'));return {ok:true,json:async()=>({candidates:[{content:{parts:[{text:JSON.stringify({target:2,allies:[2],stance:'loyal',line:'मेरे साथ रहो।'})}]}}]})}}});
s.lang='hi';
assert.equal((await planner(s,p,choices,'vote')).source,'synthetic-only');assert.equal(requests,0);
s.people.forEach(q=>q.human=false);
for(let i=0;i<10;i++)assert.equal((await planner(s,p,choices,'vote')).source,'gemini');
assert.equal((await planner(s,p,choices,'vote')).source,'quota');assert.equal(requests,10);
assert.equal((await createGeminiAgent({env:{}})(s,p,choices,'vote')).source,'local');
console.log('Strategy: 600 decisions, '+kept+' kept, '+broken+' betrayed. Hidden memory/offers, three languages, mock API privacy/limit passed.');
