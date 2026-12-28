import {compose,extraIntent} from './story-dialogue.mjs';
import {lines as drama,dramaLine,moodOf,voices} from './drama.mjs';
// Private match state. Each bot remembers only events it witnessed.
export const personalities = [
 ['Veer',.93,.66,.24,.35],['Tara',.24,.91,.88,.19],['Kabir',.43,.98,.65,.25],['Isha',.88,.38,.26,.75],
 ['Armaan',.17,.87,.92,.16],['Riya',.78,.61,.24,.89],['Aman',.58,.83,.61,.38],['Kiara',.62,.74,.45,.62]
];
const clamp=x=>Math.max(-10,Math.min(10,x));
export function brains(s){
 return s.brains ??= s.people.map(p=>({id:p.id,mem:[],usedLines:[],allies:[],target:-1,reason:'',round:0}));
}
export function remember(s,id,kind,other,detail=''){
 const b=brains(s)[id]; if(!b)return;
 b.mem.push({kind,other,detail,round:s.round});
 if(b.mem.length>40)b.mem.shift();
}
function noise(s,i,j,k=0){let v=Math.sin(s.seed*.173+i*337.1+j*67.13+s.round*11.2+k*8.1)*43127.1;return v-Math.floor(v)}
function score(s,i,q,jury=false,contract=false){
 const [,loyal,ambition,scheming,social]=personalities[i], b=brains(s)[i];
 const trust=clamp(s.trust[i][q.id]||0);
 const debt=b.mem.filter(e=>e.other===q.id&&e.kind==='kept').length-b.mem.filter(e=>e.other===q.id&&e.kind==='broken').length;
 const publicThreat=(q.state==='in'?q.score+(q.bonus||0):0)/4;
 // Reciprocal support is estimated only from remembered gifts and commitments, never secret vote intent.
 const reciprocal=b.mem.filter(e=>e.other===q.id&&['gift','saved','offer'].includes(e.kind)).length;
 return trust*(.7+loyal*.8)+Math.max(-3,Math.min(3,debt))*loyal+
  reciprocal*social*.38 + (jury?publicThreat*.8:-(ambition*.9+scheming*.6)*publicThreat) +
  (b.allies.includes(q.id)?loyal*2:0)+ (contract?(loyal*9-ambition*2+trust*.3):0)
  + noise(s,i,q.id,31)*(1.2+scheming*1.2);
}
export function planRound(s){
 const b=brains(s), players=s.people.filter(p=>p.state==='in');
 for(const p of players.filter(x=>!x.human)){
  const id=p.id,m=b[id],c=players.filter(q=>q.id!==id).sort((a,b)=>score(s,id,b)-score(s,id,a));
  m.round=s.round;m.target=c[0]?.id??-1;
  m.allies=c.filter(q=>s.trust[id][q.id]>-.8).slice(0,personalities[id][4]>.7?2:1).map(q=>q.id);
  m.reason=m.mem.some(e=>e.kind==='broken')?'remember deals':'build support';
 }
}
export function planVote(s,p,choices,jury=false){
 const m=brains(s)[p.id];
 const promise=s.offers.find(o=>o.from===p.id&&o.ok);
 const ranked=choices.map(q=>({id:q.id,value:score(s,p.id,q,jury,!jury&&promise?.to===q.id)})).sort((a,b)=>b.value-a.value||a.id-b.id);
 // Opportunists will sometimes abandon their deal when a stronger relationship or threat changes.
 const candidate=ranked[0]?.id??-1;
 m.target=candidate;
 m.reason=promise&&candidate!==promise.to?'changed allegiance':candidate===promise?.to?'kept commitment':'strategic vote';
 return candidate;
}
export function negotiate(s,offer){
 const q=s.people[offer.to];if(!q||q.human)return;
 const [,loyal,ambition,scheming]=personalities[q.id];
 const trust=s.trust[q.id][offer.from]||0;
 offer.ok=trust>-2.6 || (scheming>.7&&trust>-6);
 remember(s,q.id,'offer',offer.from,offer.ok?'accepted':'declined');
 if(offer.ok&&!q.used&&q.state==='in'&&s.offers.length<s.n*2){
  // Private counter-promise. Its ballot is still chosen later.
  const best=brains(s)[q.id].target;
  if(best===offer.from||loyal>.72||scheming>.8){
   q.used=true;s.offers.push({from:q.id,to:offer.from,ok:!s.people[offer.from].human});
  }
 }
}
export function botOffers(s){
 const house=s.people.filter(q=>q.state==='in');
 for(const p of house.filter(q=>!q.human&&!q.used)){
  const m=brains(s)[p.id], q=house.find(q=>q.id===m.target);
  if(!q||p.id===q.id||noise(s,p.id,q.id,51)>.82)continue;
  p.used=true;
  const o={from:p.id,to:q.id,ok:false};s.offers.push(o);
  remember(s,p.id,'offer',q.id,'proposed');
  negotiate(s,o);
 }
}
const tables={
 en:{
  broken:['Last time you broke our promise. Give me a real reason to reconsider.','I remember the promise you made. Words alone won’t fix that.','Your actions will decide my vote this time.'],
  ally:['You backed me before. I’m listening.','We have history. Let’s see who else is with us.','I trust you more after what you did for me.'],
  vote:['I need a vote as much as you do. What are you offering?','A safe alliance matters more than a speech.','Let’s talk before I make my decision.'],
  proof:['If you have real evidence, put it on the screen.','I only believe what I can verify.','Show me the clip before I take sides.'],
  neutral:['I’m working out who benefits from this round.','I have my own plan for the final. Tell me yours.','I want to hear everyone before making a promise.']
 },
 mix:{
  broken:['Pichli deal tumne todi thi. Ab koi solid wajah do.','Tumhara vaada yaad hai. Sirf baat se kaam nahi chalega.','Iss baar tumhare actions dekh kar vote dunga.'],
  ally:['Pehle tumne mera saath diya tha. Bolo, sun raha hoon.','Humara hisaab hai. Dekhte hain aur kaun saath hai.','Tumne jo kiya usse bharosa badha hai.'],
  vote:['Mujhe bhi vote chahiye. Tum kya offer karoge?','Sirf speech se nahi, alliance se bachega apna game.','Vote decide karne se pehle baat karte hain.'],
  proof:['Proof hai toh screen par dikhao.','Jo khud verify kar sakun, wahi maanunga.','Clip dikhao, phir side decide karunga.'],
  neutral:['Iss round mein kiska faayda hai, soch raha hoon.','Final ka mera bhi plan hai. Apna batao.','Vaade se pehle sabki baat sunna chahta hoon.']
 },
 hi:{
  broken:['पिछली बार तुमने वादा तोड़ा था। अब कोई ठोस वजह बताओ।','तुम्हारा वादा याद है। सिर्फ बातों से काम नहीं चलेगा।','इस बार तुम्हारे काम देखकर वोट दूँगा।'],
  ally:['पहले तुमने मेरा साथ दिया था। बोलो, सुन रहा हूँ।','हम साथ रहे हैं। देखते हैं और कौन साथ है।','तुम्हारे काम से भरोसा बढ़ा है।'],
  vote:['मुझे भी वोट चाहिए। तुम क्या दोगे?','सिर्फ बातों से नहीं, गठबंधन से बचेंगे।','वोट तय करने से पहले बात करते हैं।'],
  proof:['सबूत है तो स्क्रीन पर दिखाओ।','मैं वही मानूँगा जिसे परख सकूँ।','पहले वीडियो दिखाओ, फिर फैसला करूँगा।'],
  neutral:['सोच रहा हूँ इस दौर में किसका फायदा है।','फाइनल के लिए मेरा भी प्लान है। अपना बताओ।','वादा करने से पहले सबकी बात सुनना चाहता हूँ।']
 }
};
// Each agent sees its own relationships rather than other contestants' hidden plans.
export function privateContext(s,id,choices,stage='discussion'){
 const b=brains(s)[id];
 return {
  id, personality:personalities[id].slice(1), round:s.round, stage,
  language:['en','hi','mix'].includes(s.lang)?s.lang:'mix',
  own:{score:s.people[id].score,bonus:s.people[id].bonus||0,state:s.people[id].state},
  candidates:choices.map(q=>({id:q.id,score:q.score,bonus:q.bonus||0,trust:clamp(s.trust[id][q.id]||0),pledge:s.offers.some(o=>o.from===id&&o.to===q.id&&o.ok),ally:b.allies.includes(q.id)})),
  emotion:choices.map(q=>{const m=moodOf(s,id,q.id,b);return {id:q.id,tone:m.tone,broken:m.broken,support:m.support,gap:Math.max(-100,Math.min(100,m.gap))}}),
  memory:b.mem.slice(-16).map(e=>({kind:e.kind,other:e.other,round:e.round})),
 };
}
function localIntent(s,id,from,message){
 const m=String(message).toLowerCase(), b=brains(s)[id], rel=s.trust[id][from]||0;
 const [,loyal,ambition,scheming,social]=personalities[id];
 if(/(?:hello|\bhi\b|\bhey\b|namaste|नमस्ते|हेलो|कैसे हो|kaise ho|how are you)/i.test(m))return 'greet';
 if(/joke|funny|mazak|mazaak|haha|lol|मज़ाक|चुटकुल/i.test(m))return 'humor';
 if(/chai|tea|coffee|food|snack|khana|khaana|चाय|खाना|भूख/i.test(m))return 'food';
 if(/thank|shukriya|dhanyavaad|धन्यवाद|शुक्रिया/i.test(m))return 'thanks';
 if(/shut up|hate|idiot|chup|stupid|बेवकूफ|चुप/i.test(m))return 'calm';
 const prior=b.mem.filter(e=>e.other===from&&e.kind==='heard').at(-1)?.detail;
 if(/sorry|maaf|माफ|apolog/i.test(m)) return 'repair';
 if(/why|kyun|kyu|क्यों|reason|plan|strategy|योजना/i.test(m))return 'plan';
 const topic=extraIntent(m);if(topic)return topic;
 if(/proof|expose|lie|dhok|सबूत|धोख/i.test(m))return 'proof';
 if(/vote|save|deal|promise|pakka|bharosa|बचा|वोट|वादा|भरोसा/i.test(m))return 'vote';
 if(/friend|ally|alliance|team|dost|saath|दोस्त|साथ|गठबंधन/i.test(m))return 'alliance';
 if(/yes|haan|ha|हाँ|ठीक|ok|okay/i.test(m)&&prior==='vote')return 'alliance';
 if(b.mem.some(e=>e.other===from&&e.kind==='broken')&&rel<1)return 'broken';
 return rel>1.5?'ally':'neutral';
}
const adaptive={
 en:{repair:['I will judge your next move, not your apology.','There is still time to rebuild trust.','A promise is not a clean slate.'],plan:['I need to stay above the elimination line. I am weighing the votes.','A strong opponent might be useful this round, but not in the final.','My plan depends on who actually keeps their word.'],alliance:['Let us make a deal in private. Use Pakka if you mean it.','One ally is not enough. We need to prove we can work together.','I will consider an alliance, but my final vote is mine.']},
 mix:{repair:['Sorry se zyada agla action matter karega.','Bharosa wapas aa sakta hai, par time lagega.','Vaada karna aur nibhana alag baat hai.'],plan:['Mujhe elimination line se upar rehna hai. Votes ka hisaab laga raha hoon.','Strong player abhi kaam aa sakta hai, finale mein nahi.','Mera plan us par depend karta hai jo vaada nibhaye.'],alliance:['Private deal karte hain. Serious ho toh Pakka bhejo.','Ek ally kaafi nahi. Saath nibha ke dikhana padega.','Alliance soch sakta hoon, lekin final vote mera hoga.']},
 hi:{repair:['अगला कदम देखकर भरोसा करूँगा, माफ़ी सुनकर नहीं।','भरोसा फिर बन सकता है, लेकिन समय लगेगा।','वादा करना और निभाना अलग बात है।'],plan:['मुझे बाहर होने से बचना है। वोटों का हिसाब लगा रहा हूँ।','मजबूत खिलाड़ी अभी काम आ सकता है, फाइनल में नहीं।','मेरी योजना उस पर निर्भर है जो वादा निभाए।'],alliance:['अकेले में समझौता करते हैं। पक्का है तो प्रस्ताव भेजो।','एक साथी काफी नहीं। साथ निभाकर दिखाना होगा।','गठबंधन पर सोच सकता हूँ, लेकिन अंतिम वोट मेरा होगा।']}
};
export function reply(s,id,from,message){
 const b=brains(s)[id],language=['en','hi','mix'].includes(s.lang)?s.lang:'mix',lang=tables[language];
 const mood=moodOf(s,id,from,b),intent=localIntent(s,id,from,message);
 const profile=personalities[id];
 let kind=intent;
 if(['vote','alliance','neutral','ally','plan'].includes(intent)){
  if(mood.broken&&mood.trust<2)kind='broken';
  else if(mood.trust<-1.5)kind='skeptical';
  else if(mood.gap>20&&profile[2]>.7)kind='rival';
  else if(mood.support||mood.trust>2)kind='ally';
  else if(intent==='alliance'&&profile[3]>.7)kind='skeptical';
  else if(intent==='alliance'&&mood.gap>10)kind='vulnerable';
 }
 remember(s,id,'heard',from,intent);
 b.tone=kind==='humor'||kind==='food'?'playful':kind==='broken'?'hurt':kind==='rival'?'competitive':mood.tone;
 const name=personalities[from]?.[0]||'friend';
 const base=lang[kind]||adaptive[language]?.[kind]||[];
 const extras=drama[kind]||[];
 const contextual=extras.map((_,i)=>dramaLine(kind,language,name,i));
 const nonce=Math.floor(noise(s,id,from,Math.max(0,b.mem.length)+73)*10000);
 const generated=Array.from({length:12},(_,i)=>compose(s,id,from,kind,language,b,mood,nonce+i)).filter(Boolean);
 const pool=[...new Set([...generated,...contextual,...base])];
 if(!pool.length)pool.push(...drama.neutral.map((_,i)=>dramaLine('neutral',language,name,i)));
 const offset=Math.floor(noise(s,id,from,b.mem.length)*pool.length);
 const ordered=pool.map((_,i)=>pool[(i+offset)%pool.length]);
 const globalUsed=brains(s).flatMap(m=>m.usedLines?.slice(-8)||[]);
 const fresh=ordered.find(l=>!b.usedLines.includes(l)&&!globalUsed.includes(l))||ordered.find(l=>!b.usedLines.includes(l));
 const signature=voices[id][language];
 let line=fresh;
 if(!line){
  const extended=ordered.map(l=>l+' '+signature).filter(l=>l.length<=150);
  line=extended.find(l=>!b.usedLines.includes(l))||ordered[0];
 }
 b.usedLines.push(line);b.usedLines=b.usedLines.slice(-36);
 return line;
}



export function converseBots(s,now){
 const alive=s.people.filter(p=>p.state==='in'&&!p.human);
 const b=brains(s);
 for(const p of alive){
  const q=alive.find(x=>x.id===b[p.id].target);
  if(!q||q.id===p.id)continue;
  const line=reply(s,p.id,q.id,'alliance');
  b[p.id].lastPrivateLine=line;
  if(!s.online&&s.people.every(x=>!x.human))s.msgs.push({i:p.id,j:q.id,msg:line,time:now+p.id+1,side:'in',dynamic:true});
  remember(s,q.id,'heard',p.id,'alliance');
 }
 s.msgs=s.msgs.slice(-72);
}
