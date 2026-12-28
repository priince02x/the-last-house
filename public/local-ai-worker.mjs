// Loaded only after a player explicitly opts into the model download.
// Pinned public runtime; model files are fetched from the MLC model repository.
// All prompt processing and weights stay on the player's machine.
let engine;
let busy=false;
self.onmessage=async({data})=>{
 if(data.kind==='load'){
  try{
   const {CreateMLCEngine}=await import('https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm');
   engine=await CreateMLCEngine(data.model,{initProgressCallback:r=>self.postMessage({kind:'progress',progress:r.progress,text:r.text})},{context_window_size:2048});
   self.postMessage({kind:'ready'});
  }catch{self.postMessage({kind:'error',message:'Could not load the local model. Standard AI remains available.'})}
 }else if(data.kind==='reply'&&engine&&!busy){
  busy=true;
  try{
   const r=await engine.chat.completions.create({messages:data.messages,max_tokens:90,temperature:.92,top_p:.9,frequency_penalty:.25});
   self.postMessage({kind:'reply',id:data.id,text:r.choices?.[0]?.message?.content||''});
  }catch{self.postMessage({kind:'reply',id:data.id,text:''})}
  finally{busy=false}
 }
};
