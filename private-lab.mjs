// Loopback-only developer dashboard. It never accepts or returns a Gemini key.
// Run with Node 22+, optional secret in process environment.
import {createServer} from 'node:http';
import {randomBytes} from 'node:crypto';
import {homedir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createGeminiAgent,MODEL} from './lib/gemini-v5.mjs';
import {runPrivateMatch} from './lib/private-match.mjs';
import {dailyQuota} from './lib/private-quota.mjs';
export function createLab({env=process.env,agent,port=4782}={}){
 const token=randomBytes(24).toString('hex');
 const enabled=()=>env.PRIVATE_AI_TEST==='1'&&env.ADULT_PRIVATE_TEST==='1'&&env.GEMINI_FREE_TIER_CONFIRMED==='1'&&Boolean(env.GEMINI_API_KEY);
 const origin='http://127.0.0.1:'+port;
 const choose=agent||createGeminiAgent({env,reserve:dailyQuota(path.join(homedir(),'.last-house-private-quota'))});
 let busy=false;
 const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'nonce-"+token+"'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'");
  function send(status,body,type='application/json'){res.writeHead(status,{'Content-Type':type});res.end(type==='application/json'?JSON.stringify(body):body)}
  if(req.headers.host!=='127.0.0.1:'+port)return send(403,{error:'Local access only'});
  if(req.method==='GET'&&new URL(req.url,'http://127.0.0.1').pathname==='/')return send(200,page(token,enabled()),'text/html; charset=utf-8');
  if(req.method!=='POST'||req.url!=='/run')return send(404,{error:'Not found'});
  if(req.headers.origin!==origin||req.headers['x-lab-token']!==token)return send(403,{error:'Unauthorized origin'});
  if(busy)return send(409,{error:'Match already running'});
  let body='';for await(const chunk of req){body+=chunk;if(body.length>256)return send(413,{error:'Too large'})}
  let options;try{options=JSON.parse(body)}catch{return send(400,{error:'Invalid JSON'})}
  if(!options||![4,6,8].includes(options.size)||!['en','hi','mix'].includes(options.lang)||Object.keys(options).some(k=>!['size','lang'].includes(k)))return send(400,{error:'Invalid options'});
  busy=true;
  res.writeHead(200,{'Content-Type':'application/x-ndjson; charset=utf-8','X-Accel-Buffering':'no'});
  try{
   const result=await runPrivateMatch({...options,decide:choose,observe:e=>{if(!res.destroyed)res.write(JSON.stringify(e)+'\n')}});
   if(!res.destroyed)res.end(JSON.stringify({stage:'end',winner:result.winner,gemini:result.gemini,decisions:result.decisions,applications:result.applications})+'\n');
  }catch{if(!res.destroyed)res.end(JSON.stringify({stage:'error',error:'Simulation could not finish'})+'\n')}finally{busy=false}
 });
 return {server,token};
}
function page(token,enabled){
 return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>THE LAST HOUSE | Private AI lab</title><style>
 :root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#130f15;color:#f5e7d6;font:16px system-ui,sans-serif}main{max-width:1000px;margin:auto;padding:34px 24px}h1{font: bold clamp(32px,6vw,66px) Georgia;margin:8px 0;color:#f0cfa3}h2{font: bold 25px Georgia}p{color:#b9aaab;line-height:1.6}header{border-bottom:1px solid #6f4b38;padding-bottom:20px}.status{display:inline-block;border:1px solid #896a49;padding:8px 14px;border-radius:5px;color:#f4d18a}.controls{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:24px 0}select,button{font:inherit;border:1px solid #80604d;background:#231b21;color:#f5e7d6;padding:12px;border-radius:5px}button{background:#8d252b;cursor:pointer;font-weight:bold}button:disabled{opacity:.5;cursor:wait}.event{display:grid;grid-template-columns:100px minmax(0,1fr);gap:12px;border-bottom:1px solid #3b2c30;padding:14px 0}.event span{color:#d9b68f;font-size:14px}.event p{margin:4px 0}.gemini{color:#91e1b2!important}#result{font-size:22px;color:#f4d18a}@media(max-width:520px){.event{grid-template-columns:1fr;gap:4px}}
 </style><main><header><small>DEVELOPER • PRIVATE SIMULATION</small><h1>THE LAST HOUSE</h1><div class="status">${enabled?'Gemini configured — live access not verified':'Local AI — Gemini secret not configured'}</div><p>Watch fictional contestants negotiate, change alliances and vote. Each agent receives only its own private game memory. No public player traffic is sent to Gemini.</p></header><div class="controls"><label>Cast <select id="size"><option>4</option><option>6</option><option>8</option></select></label><label>Language <select id="lang"><option value="mix">Hinglish</option><option value="hi">Hindi</option><option value="en">English</option></select></label><button id="run">Run private episode</button></div><p>Model: ${MODEL} • Max 10 attempted calls/day • Local fallback • No billing setup</p><div id="result" role="status"></div><h2>Private decision feed</h2><div id="feed"></div></main><script nonce="${token}">
 const by=id=>document.getElementById(id);
 function render(e){if(e.stage==='end'){by('result').textContent='Winner: '+e.winner+' | Gemini decisions: '+e.gemini+' / '+e.decisions;return}if(e.error){by('result').textContent=e.error;return}const row=document.createElement('div');row.className='event';const side=document.createElement('span');side.textContent='ROUND '+e.round+' · '+e.stage;const box=document.createElement('div');const title=document.createElement('strong');title.textContent=e.bot+' → '+e.target+' · '+e.source;if(e.source==='gemini')title.className='gemini';box.append(title);if(e.line){const p=document.createElement('p');p.textContent=e.line;box.append(p)}row.append(side,box);by('feed').append(row)}
 by('run').onclick=async()=>{by('run').disabled=true;by('feed').replaceChildren();by('result').textContent='Simulation running…';try{const r=await fetch('/run',{method:'POST',headers:{'Content-Type':'application/json','X-Lab-Token':'${token}'},body:JSON.stringify({size:Number(by('size').value),lang:by('lang').value})});if(!r.ok)throw Error('Unable to start');const reader=r.body.getReader(),decode=new TextDecoder();let pending='';for(;;){const {value,done}=await reader.read();pending+=decode.decode(value||new Uint8Array(),{stream:!done});const lines=pending.split('\\n');pending=lines.pop();for(const line of lines)if(line)render(JSON.parse(line));if(done)break}}catch{by('result').textContent='Could not complete the match.'}finally{by('run').disabled=false}}
 </script></html>`;
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 const port=4782;const {server}=createLab({port});server.listen(port,'127.0.0.1',()=>console.log('Private AI lab: http://127.0.0.1:'+port));
}
