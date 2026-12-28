import assert from 'node:assert/strict';
import {createLab} from './private-lab.mjs';
const port=4783,base='http://127.0.0.1:'+port;
const {server,token}=createLab({port,env:{}});
await new Promise(r=>server.listen(port,'127.0.0.1',r));
try{
 const page=await fetch(base+'/?utm_source=test');assert.equal(page.status,200);assert.match(await page.text(),/Local AI/);
 const request=(body,headers={})=>fetch(base+'/run',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
 assert.equal((await request({size:4,lang:'en'})).status,403);
 const headers={'Origin':base,'X-Lab-Token':token};
 assert.equal((await request({size:4,lang:'en',key:'not-allowed'},headers)).status,400);
 const result=await request({size:4,lang:'hi'},headers);assert.equal(result.status,200);
 const lines=(await result.text()).trim().split('\n').map(JSON.parse);
 assert(lines.some(e=>e.stage==='discussion'&&/[\u0900-\u097f]/.test(e.line)));
 assert.equal(lines.at(-1).stage,'end');assert.equal(lines.at(-1).gemini,0);
 console.log('Private dashboard: loopback-only, origin/token guard, rejects arbitrary input, Hindi streaming match and local fallback passed.');
}finally{await new Promise(r=>server.close(r))}
