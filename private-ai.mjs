// Developer-only, one synthetic decision per run. No server or public API.
import {create,begin,active} from './lib/house.mjs';
import {createPrivatePlanner} from './lib/gemini-private.mjs';
const s=create(8,0);
s.people.forEach(p=>p.human=false);
begin(s,Date.now());
const p=s.people[1];
const result=await createPrivatePlanner()(s,p,active(s).filter(q=>q.id!==p.id));
console.log('Synthetic bot vote:',result.id,'source:',result.source);
