import {create,begin,active,advance,cast} from './house.mjs';
import {applyPrivatePlan} from './gemini-v5.mjs';
export async function runPrivateMatch({size=4,lang='mix',seed=17,decide,observe=()=>{}}={}){
 if(![4,6,8].includes(size)||!['en','hi','mix'].includes(lang)||typeof decide!=='function')throw Error('Invalid private match options');
 const s=create(size,0,0,false);s.seed=seed;s.lang=lang;s.people.forEach(p=>p.human=false);begin(s,0);
 let applications=0,gemini=0,decisions=0;
 for(let step=0;s.phase!=='end'&&step<32;step++){
   if(s.phase==='play'){
     // Collect each independent plan before applying any plan; no agent sees another agent's plan.
     s.offers=[];s.people.forEach(p=>p.used=false);
     const plans=[];
     for(const p of active(s)){
       const d=await decide(s,p,active(s).filter(q=>q.id!==p.id),'discussion');plans.push([p.id,d]);decisions++;if(d.source==='gemini')gemini++;
     }
     for(const [id,d] of plans){if(applyPrivatePlan(s,id,d,s.start+100))applications++;observe({round:s.round,stage:'discussion',bot:cast[id],target:cast[d.target],source:d.source,line:d.line});}
   }
   let votes;
   if(s.phase==='vote'||s.phase==='jury'){
     const jury=s.phase==='jury';votes=new Map();
     for(const p of s.people.filter(p=>p.state===(jury?'out':'in'))){
       const d=await decide(s,p,active(s).filter(q=>q.id!==p.id),jury?'jury':'vote');decisions++;if(d.source==='gemini')gemini++;
       votes.set(p.id,d.target);observe({round:s.round,stage:s.phase,bot:cast[p.id],target:cast[d.target],source:d.source});
     }
   }
   advance(s,s.until+1,votes);
 }
 if(s.phase!=='end')throw Error('Match did not complete');
 return {state:s,winner:cast[s.winner],decisions,gemini,applications};
}
