// Standalone private development runner. No HTTP endpoint. No public player data.
import {createGeminiAgent} from './lib/gemini-v5.mjs';
import {runPrivateMatch} from './lib/private-match.mjs';
import {dailyQuota} from './lib/private-quota.mjs';
import {homedir} from 'node:os';
import path from 'node:path';
const size=Number(process.argv[2]||4),lang=process.argv[3]||'mix';
const decide=createGeminiAgent({reserve:dailyQuota(path.join(homedir(),'.last-house-private-quota'))});
const r=await runPrivateMatch({size,lang,decide,observe:e=>console.log(JSON.stringify(e))});
console.log('Winner:',r.winner,'decisions:',r.decisions,'Gemini:',r.gemini,'applied plans:',r.applications);
