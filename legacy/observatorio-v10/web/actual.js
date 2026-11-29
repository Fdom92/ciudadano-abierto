import {safe,num,graph,link,table} from './interfaz.js';
export function livePanel(series){
  return '';
}
export function wireLive(root,all){
  for(const button of root.querySelectorAll('[data-live-series]')){
    if(button.dataset.bound)continue;
    button.dataset.bound='1';
    button.addEventListener('click',async()=>{
      const series=all.find(s=>s.id===button.dataset.liveSeries);
      if(!series)return;
      const target=button.nextElementSibling;button.disabled=true;target.textContent='Consultando Eurostat…';
      try{
        const r=await fetch('/api/serie/'+encodeURIComponent(series.id)+'?actual=1');
        if(!r.ok)throw Error();
        const data=await r.json();
        if(!data.live){target.textContent='No hay respuesta actualizada disponible. Se mantiene la edición publicada.';return;}
        target.innerHTML='<h3>'+safe(data.name)+' · '+safe(data.labels.at(-1))+'</h3><div class="metric">'+num(data.values.at(-1))+' <small>'+safe(data.unit)+'</small></div>'+graph(data.labels.map((label,i)=>({label,value:data.values[i],eu:data.euValues?.[i]})),data.unit,Boolean(data.euValues))+'<p class="muted">Consulta '+safe(data.checked?.slice(0,10))+' · Fecha de la fuente '+safe(data.updated)+'</p><details><summary>Valores y marcas de revisión</summary>'+table(['Periodo','España','Marca'],data.labels.map((y,i)=>[safe(y),num(data.values[i]),safe(data.flags?.[y]||'')]))+link(data.sourceUrl,'Consulta original')+'</details>';
      }catch{target.textContent='No se ha podido consultar la fuente. Se conserva el dato publicado.';}
      finally{button.disabled=false;}
    });
  }
}
