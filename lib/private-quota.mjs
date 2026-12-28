// A daily reservation is an atomic exclusive file. No secret is stored here.
import { mkdir,open } from 'node:fs/promises';
import path from 'node:path';
export function dailyQuota(directory){
 return async (day,limit)=>{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isInteger(limit)||limit<1||limit>10)return false;
  try{
   await mkdir(directory,{recursive:true,mode:0o700});
   for(let i=0;i<limit;i++){
    try{const f=await open(path.join(directory,day+'-'+i),'wx',0o600);await f.close();return true;}
    catch(e){if(e.code!=='EEXIST')return false;}
   }
  }catch{return false;}
  return false;
 };
}
