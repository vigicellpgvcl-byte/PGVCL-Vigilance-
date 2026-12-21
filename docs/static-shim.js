// GitHub Pages mode: replaces the server API with static files (no backend needed).
// Data file format (master-data.pgv): 4-byte big-endian length N, N bytes of metadata JSON, then the gzip dataset.
(()=>{
 const base=new URL('./',document.currentScript.src).href,realFetch=window.fetch.bind(window);
 const jsonResponse=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json'}});
 window.PGVCL_STATIC=true;const packs={};
 async function loadPack(name='master-data'){
  if(!packs[name])packs[name]=(async()=>{
   const r=await realFetch(base+'data/'+name+'.pgv?v='+Date.now(),{cache:'no-store'});
   if(!r.ok)throw Error('data/'+name+'.pgv was not found.');
   const bytes=new Uint8Array(await r.arrayBuffer()),n=new DataView(bytes.buffer).getUint32(0);
   const meta=JSON.parse(new TextDecoder().decode(bytes.subarray(4,4+n)));
   return {meta,gzip:bytes.subarray(4+n),revision:meta.sha256||'static'};
  })();
  return packs[name];
 }
 window.fetch=async(input,init)=>{
  if(typeof input!=='string'||!input.startsWith('/'))return realFetch(input,init);
  const path=input.split('?')[0];
  try{
   if(path==='/api/access')return jsonResponse({isAdmin:false});
   if(path==='/api/targets'){const r=await realFetch(base+'data/targets.json',{cache:'no-store'});const config=await r.json();return jsonResponse({revision:'static',config,canEdit:false,updatedAt:null});}
   if(path==='/api/data/meta'){const p=await loadPack();return jsonResponse({revision:p.revision,current:p.meta,previous:null,storageReady:false});}
   if(path==='/api/comparison/meta'){const p=await loadPack('last-year-data');return jsonResponse({revision:p.revision,current:p.meta,previous:null,storageReady:false});}
   if(path==='/api/comparison/file'){const p=await loadPack('last-year-data');return new Response(p.gzip,{headers:{'content-type':'application/gzip','x-dataset-revision':p.revision}});}
   if(path==='/api/data/file'||path==='/records.json.gz'){const p=await loadPack();return new Response(p.gzip,{headers:{'content-type':'application/gzip','x-dataset-revision':p.revision}});}
  }catch(e){return jsonResponse({error:e.message},503);}
  if(path.startsWith('/api/'))return jsonResponse({error:'Not available in the static version.'},404);
  return realFetch(base+input.slice(1),init);
 };
})();
