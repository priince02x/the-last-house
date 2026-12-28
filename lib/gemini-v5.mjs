// Developer-only model adapter. Never import from public code or room API.
import {privateContext,brains,planVote,reply,remember} from './strategy.mjs';
export const MODEL='gemini-3.1-flash-lite';
export const MAX_DAILY=10;
const clean=(text)=>typeof text==='string'?text.replace(/[\x00-\x1f<>]/g,' ').trim().slice(0,150):'';
const validLine=(line,lang)=>line.length>3&&(lang!=='hi'||/[\u0900-\u097f]/.test(line));
const schema={type:'OBJECT',properties:{target:{type:'INTEGER'},allies:{type:'ARRAY',items:{type:'INTEGER'},maxItems:2},stance:{type:'STRING',enum:['loyal','pragmatic','betray']},line:{type:'STRING'}},required:['target','allies','stance','line']};
export function createGeminiAgent({env=process.env,request=globalThis.fetch,reserve,clock=Date.now}={}){
 let lastDay='',used=0,disabled=false;
 const allowed=()=>env.PRIVATE_AI_TEST==='1'&&env.ADULT_PRIVATE_TEST==='1'&&env.GEMINI_FREE_TIER_CONFIRMED==='1'&&typeof env.GEMINI_API_KEY==='string'&&env.GEMINI_API_KEY.length>0;
 return async function decide(s,p,choices,stage){
  if(!p||!Array.isArray(choices)||!choices.length)return {target:-1,allies:[],stance:'pragmatic',line:'',source:'local'};
  const fallback=()=>{const id=planVote(s,p,choices,stage==='jury');return {target:id,allies:stage==='discussion'?brains(s)[p.id].allies.filter(i=>choices.some(q=>q.id===i)):[],stance:'pragmatic',line:stage==='discussion'?reply(s,p.id,id,'alliance'):'',source:'local'};};
  if(s.online||s.people.some(q=>q.human)||!['discussion','vote','jury'].includes(stage))return {...fallback(),source:'synthetic-only'};
  if(!allowed()||disabled)return fallback();
  const day=new Date(clock()).toISOString().slice(0,10);if(day!==lastDay){lastDay=day;used=0;}
  if(used>=MAX_DAILY)return {...fallback(),source:'quota'};
  // Local persistent quota fails closed. No retries or quota reset across processes.
  if(!reserve||!(await reserve(day,MAX_DAILY)))return {...fallback(),source:'quota'};
  used++;
  const ctx=privateContext(s,p.id,choices,stage);
  // Whitelist memory categories. Never transmit messages, identifiers or free-form user input.
  const known=new Set(['offer','kept','broken','gift','saved','exposed','heard']);
  ctx.memory=ctx.memory.filter(x=>known.has(x.kind)&&Number.isInteger(x.other)&&Number.isInteger(x.round));
  try{
   const r=await request('https://generativelanguage.googleapis.com/v1beta/models/'+MODEL+':generateContent',{
    method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':env.GEMINI_API_KEY},redirect:'error',signal:AbortSignal.timeout(8000),
    body:JSON.stringify({systemInstruction:{parts:[{text:'You control ONE fictional contestant in a developer-only social strategy simulation. Protect your chance to survive and win. Traits are loyalty, ambition, scheming, sociability (0-1). Choose a legal target and at most two legal allies. Loyalty and deception are limited to fictional in-game promises. Speak one short original conversational line specific to the candidate, witnessed memory or score gap. Vary the social move: playful observation, skeptical question, sincere thanks, strategic challenge, bargaining, reluctant support. No generic “let us play together”, no repeated catchphrases. Reflect distinct personality and emotion; never invent a witnessed betrayal. (no insults, threats, personal data, or invented facts) in the specified language: hi=Devanagari Hindi, mix=Roman Hinglish, en=English. Never reveal private reasoning. No tools. Return the structured object.'}]},contents:[{parts:[{text:JSON.stringify(ctx)}]}],generationConfig:{responseMimeType:'application/json',responseSchema:schema,maxOutputTokens:256,temperature:.65}})
   });
   if(!r.ok){if([401,403,429].includes(r.status))disabled=true;return {...fallback(),source:'fallback'};}
   const data=await r.json(),obj=JSON.parse(data.candidates?.[0]?.content?.parts?.filter(x=>!x.thought).map(x=>x.text||'').join('')||'null');
   const ids=new Set(choices.map(q=>q.id));
   if(!obj||!ids.has(obj.target)||!Array.isArray(obj.allies)||obj.allies.length>2||new Set(obj.allies).size!==obj.allies.length||!obj.allies.every(i=>ids.has(i))||!['loyal','pragmatic','betray'].includes(obj.stance)||!validLine(clean(obj.line),ctx.language))return {...fallback(),source:'fallback'};
   return {target:obj.target,allies:obj.allies,stance:obj.stance,line:clean(obj.line),source:'gemini'};
  }catch{return {...fallback(),source:'fallback'};}
 };
}
export function applyPrivatePlan(s,id,decision,now){
 if(s.online||s.people.some(p=>p.human)||s.phase!=='play'||!s.people[id]||s.people[id].state!=='in')return false;
 const p=s.people[id],q=s.people[decision.target],m=brains(s)[id];
 if(!q||q.id===id||q.state!=='in')return false;
 m.target=q.id;m.allies=decision.allies.filter(i=>i!==id&&s.people[i]?.state==='in').slice(0,2);m.lastPrivateLine=decision.line;
 m.reason=decision.stance;
 // Match rules permit one outbound promise per round. A model cannot manufacture an extra one.
 if(!p.used){p.used=true;s.offers.push({from:id,to:q.id,ok:(s.trust[q.id][id]||0)>-2.6});remember(s,id,'offer',q.id,'proposed');remember(s,q.id,'offer',id,'received');}
 if(decision.line){s.msgs.push({i:id,j:q.id,msg:decision.line,time:now+id,side:'in',dynamic:true});s.msgs=s.msgs.slice(-72);remember(s,q.id,'heard',id,'alliance');}
 return true;
}
