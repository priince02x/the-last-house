// Never imported by the public browser or the room API.
import { personalities, planVote } from './strategy.mjs';
const LIMIT=10;
export function createPrivatePlanner({env=process.env,request=globalThis.fetch,clock=Date.now}={}){
 let day='',count=0;
 return async function suggest(s,p,choices,jury=false){
   const fallback=planVote(s,p,choices,jury);
   if(env.PRIVATE_AI_TEST!=='1'||env.ADULT_PRIVATE_TEST!=='1'||env.GEMINI_FREE_TIER_CONFIRMED!=='1'||!env.GEMINI_API_KEY)return {id:fallback,source:'local'};
   const today=new Date(clock()).toISOString().slice(0,10);
   if(today!==day){day=today;count=0;}
   // No user text, names, chat history, network identity, or voice.
   if(count>=LIMIT)return {id:fallback,source:'quota'};
   if(s.online||s.people.some(q=>q.human))return {id:fallback,source:'synthetic-only'};
   count++;
   const profile=personalities[p.id].slice(1);
   const allowed=choices.map(q=>({id:q.id,score:q.score,trust:Math.max(-10,Math.min(10,s.trust[p.id][q.id]||0)),pledge:s.offers.some(o=>o.from===p.id&&o.to===q.id&&o.ok)}));
   try{
    const res=await request('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent',{
      method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':env.GEMINI_API_KEY},
      signal:AbortSignal.timeout(6000),
      body:JSON.stringify({contents:[{parts:[{text:'You are a simulated fictional reality contest bot. Pick exactly one candidate ID to support based on your private strategy. Return JSON {"id": integer}. '+JSON.stringify({profile,round:s.round,jury,allowed})}]}],generationConfig:{responseMimeType:'application/json',maxOutputTokens:128,temperature:.7}})
    });
    if(!res.ok)return {id:fallback,source:'fallback'};
    const body=await res.json(),id=JSON.parse(body.candidates[0].content.parts[0].text).id;
    return allowed.some(q=>q.id===id)?{id,source:'gemini'}:{id:fallback,source:'fallback'};
   }catch{return {id:fallback,source:'fallback'};}
 };
}
