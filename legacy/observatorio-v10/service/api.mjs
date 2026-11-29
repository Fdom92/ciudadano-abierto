const catalogue = JSON.parse(assets['/datos/historico.json']);
const types = {html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',md:'text/plain'};
const respond = (value, status=200) => Response.json(value,{status,headers:{'cache-control':'no-store'}});
function extract(cube, spec) {
  if (cube.class !== 'dataset' || !cube.id.includes('time') || !cube.id.includes('geo')) throw Error('Formato de la fuente');
  const index = dim => cube.dimension[dim].category.index;
  for (const [i,dim] of cube.id.entries()) if (!['time','geo'].includes(dim) && cube.size[i] !== 1) throw Error('Dimensión ambigua');
  function offset(geo,year) {
    return cube.id.reduce((pos,dim,i)=>pos*cube.size[i]+(dim==='geo'?index(dim)[geo]:dim==='time'?index(dim)[year]:0),0);
  }
  const start=Number(spec.labels[0]);
  const labels=Object.keys(index('time')).filter(y=>/^\d{4}$/.test(y)&&+y>=start&&Number.isFinite(cube.value[offset('ES',y)])).sort();
  if (!labels.length || labels.at(-1)<spec.labels.at(-1)) throw Error('La fuente devuelve un periodo incompleto');
  const result={...spec,labels,values:labels.map(y=>cube.value[offset('ES',y)]),updated:cube.updated.slice(0,10),checked:new Date().toISOString(),flags:{}};
  if ('EU27_2020' in index('geo')) result.euValues=labels.map(y=>cube.value[offset('EU27_2020',y)]??null);
  for(const y of labels) if(cube.status?.[offset('ES',y)]) result.flags[y]=cube.status[offset('ES',y)];
  return result;
}
export default {async fetch(request, env) {
  const url=new URL(request.url), path=url.pathname;
  if(path==='/descarga.zip' && request.method==='GET')return new Response(Uint8Array.from(atob(zip),c=>c.charCodeAt(0)),{headers:{'content-type':'application/zip','content-disposition':'attachment; filename="observatorio-espana.zip"'}});
  if (path==='/api/catalogo') return respond(catalogue.series.map(s=>s.id));
  if (path.startsWith('/api/serie/')) {
    const id=path.slice(11), spec=catalogue.series.find(s=>s.id===id);
    if (!spec) return respond({error:'Serie desconocida'},404);
    const key='eurostat/'+id+'.json';
    if(request.method!=='GET') return respond({error:'Método'},405);
    if(url.searchParams.get('actual')==='1'){
      try{
        // Read-through cache: data always comes directly from a fixed catalogue source.
        // Visitors cannot supply payloads or replace published observations.
        const persisted=await env.BUCKET?.get(key);
        const previous=persisted?await persisted.json():null;
        if(previous?.checked && Date.now()-Date.parse(previous.checked)<86400000)
          return respond({...previous,live:true,persisted:true});
        const endpoint=new URL(spec.sourceUrl);
        if(endpoint.origin!=='https://ec.europa.eu'||!endpoint.pathname.startsWith('/eurostat/api/dissemination/statistics/1.0/data/'))throw Error('Fuente no compatible');
        const cache=typeof caches!=='undefined'&&!env.BUCKET?caches.default:null;
        const cacheKey=new Request(url.origin+'/api/serie/'+id+'?actual=1');
        const hit=await cache?.match(cacheKey);if(hit)return hit;
        const remote=await fetch(endpoint,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(6000)});
        if(!remote.ok)throw Error('Fuente temporalmente no disponible');
        const fresh=extract(await remote.json(),spec);
        let saved=false;
        if(env.BUCKET){await env.BUCKET.put(key,JSON.stringify(fresh));saved=true;}
        const response=Response.json({...fresh,live:true,persisted:saved},{headers:{'cache-control':'public, max-age=86400'}});
        try{await cache?.put(cacheKey,response.clone())}catch{}
        return response;
      }catch{
        try{const last=await env.BUCKET?.get(key);if(last)return respond({...await last.json(),live:false,persisted:true})}catch{}
        return respond({...spec,live:false,persisted:false});
      }
    }
    const cached=await env.BUCKET?.get(key);
    return respond(cached?await cached.json():spec);
  }
  if(path==='/datos/historico.json' && env.BUCKET){
    try {
      const objects=await env.BUCKET.list({prefix:'eurostat/'});
      const records=await Promise.all(objects.objects.map(async o=>(await env.BUCKET.get(o.key))?.json()));
      const byId=new Map(records.filter(Boolean).map(s=>[s.id,s]));
      return respond({...catalogue,series:catalogue.series.map(s=>byId.get(s.id)??s)});
    } catch { return new Response(assets[path],{headers:{'content-type':'application/json'}}); }
  }
  const file=path==='/'?'/index.html':path;
  if(request.method!=='GET'||!Object.hasOwn(assets,file)) return new Response('Recurso no encontrado',{status:404});
  return new Response(assets[file],{headers:{'content-type':(types[file.split('.').at(-1)]??'text/plain')+'; charset=utf-8','x-content-type-options':'nosniff','cache-control':'no-cache'}});
}};
