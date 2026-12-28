import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {create,begin,active,advance,view,action} from './lib/house.mjs';
import {brains,privateContext,remember} from './lib/strategy.mjs';
import {createGeminiAgent,applyPrivatePlan,MODEL} from './lib/gemini-v5.mjs';
import {dailyQuota} from './lib/private-quota.mjs';
import {runPrivateMatch} from './lib/private-match.mjs';
const env={PRIVATE_AI_TEST:'1',ADULT_PRIVATE_TEST:'1',GEMINI_FREE_TIER_CONFIRMED:'1',GEMINI_API_KEY:'TEST_ONLY'};
const response=obj=>({ok:true,json:async()=>({candidates:[{content:{parts:[{text:JSON.stringify(obj)}]}}]})});
let calls=0;
const mock=async(url,opts)=>{
 calls++;
 assert(url.endsWith(MODEL+':generateContent'));assert.equal(opts.headers['x-goog-api-key'],'TEST_ONLY');
 const body=JSON.parse(opts.body),ctx=JSON.parse(body.contents[0].parts[0].text);
 assert(!JSON.stringify(ctx).includes('DO_NOT_SEND'));
 assert(!('msgs' in ctx)&&!('brains' in ctx)&&!('seed' in ctx));
 assert(ctx.candidates.every(p=>p.id!==ctx.id));
 return response({target:ctx.candidates.at(-1).id,allies:[ctx.candidates[0].id],stance:'loyal',line:ctx.language==='hi'?'मैं तुम्हारा साथ दूँगा।':ctx.language==='en'?'I will support you this round.':'Iss round mein main tumhare saath hoon.'});
};
const s=create(4,0,0,true);begin(s,0);s.msgs.push({i:0,j:1,msg:'DO_NOT_SEND',time:0,side:'in'});
let decide=createGeminiAgent({env,request:mock,reserve:async()=>true});
assert.equal((await decide(s,s.people[1],active(s).filter(q=>q.id!==1),'vote')).source,'synthetic-only');assert.equal(calls,0);
assert.equal(applyPrivatePlan(s,1,{target:0,allies:[0],stance:'loyal',line:'hi'},10),false);
s.online=false;s.people.forEach(q=>q.human=false);
remember(s,0,'DO_NOT_SEND',2,'DO_NOT_SEND');remember(s,1,'heard',2,'DO_NOT_SEND');
assert(!privateContext(s,1,active(s).filter(q=>q.id!==1)).memory.some(m=>m.kind==='DO_NOT_SEND'||'detail' in m));
const choices=active(s).filter(q=>q.id!==1);
assert.equal((await decide(s,s.people[1],choices,'discussion')).source,'gemini');
for(const bad of [{target:1,allies:[],stance:'loyal',line:'hi there'},{target:3,allies:[99],stance:'loyal',line:'hi there'},{target:3,allies:[],stance:'invalid',line:'hi there'}]){
 const d=createGeminiAgent({env,reserve:async()=>true,request:async()=>response(bad)});
 assert.equal((await d(s,s.people[1],choices,'vote')).source,'fallback');
}
let failed=0;
const fail=createGeminiAgent({env,reserve:async()=>true,request:async()=>{failed++;return {ok:false,status:429}}});
assert.equal((await fail(s,s.people[1],choices,'vote')).source,'fallback');
assert.equal((await fail(s,s.people[1],choices,'vote')).source,'local');assert.equal(failed,1);
assert.equal((await createGeminiAgent({env,request:mock})(s,s.people[1],choices,'vote')).source,'quota');
const dir=await mkdtemp(path.join(tmpdir(),'house-quota-'));
try{
 const results=await Promise.all(Array.from({length:30},()=>dailyQuota(dir)('2026-12-28',10)));
 assert.equal(results.filter(Boolean).length,10);assert.equal(await dailyQuota(dir)('2026-12-28',10),false);
 assert.equal(await dailyQuota(dir)('2026-12-29',10),true);
}finally{await rm(dir,{recursive:true,force:true})}
let matches=0,applied=0,modelDecisions=0;
for(const lang of ['en','hi','mix'])for(const size of [4,6,8]){
 const planner=createGeminiAgent({env,request:mock,reserve:async()=>true});
 const observed=[];
 const r=await runPrivateMatch({size,lang,decide:planner,observe:e=>observed.push(e)});
 assert.equal(r.state.phase,'end');assert(active(r.state).some(p=>p.id===r.state.winner));
 assert.equal(r.gemini,10);assert(r.applications>0);
 // Every reported vote in the last jury is actually counted in the rules engine.
 for(const ballot of r.state.jury.filter(x=>x.by>=0)){
  const e=observed.find(x=>x.stage==='jury'&&x.bot===['Veer','Tara','Kabir','Isha','Armaan','Riya','Aman','Kiara'][ballot.by]);
  assert.equal(e.target,['Veer','Tara','Kabir','Isha','Armaan','Riya','Aman','Kiara'][ballot.to]);
 }
 assert(observed.some(e=>e.stage==='discussion'&&e.source==='gemini'&&e.line));
 matches++;applied+=r.applications;modelDecisions+=r.gemini;
}
const publicGame=create(8,0,0,true);publicGame.lang='mix';begin(publicGame,0);
assert(!('brains' in view(publicGame,0)));
action(publicGame,0,{kind:'msg',seq:publicGame.seq,target:1,text:'What is your strategy?'},1000);
assert(view(publicGame,0).msgs.some(x=>x.i===1&&x.dynamic));
assert(!view(publicGame,2).msgs.some(x=>x.j===0&&x.i===1));
console.log('V5: '+matches+' full private simulations, '+modelDecisions+' mock Gemini decisions; '+applied+' applied alliance plans. Public privacy, invalid output, 429 fallback and persistent concurrent quota passed.');
