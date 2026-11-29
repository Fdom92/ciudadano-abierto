export const $=selector=>document.querySelector(selector);
export const safe=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
export const fold=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const num=(value,digits=2)=>Number.isFinite(value)?value.toLocaleString('es-ES',{maximumFractionDigits:digits,useGrouping:'always'}):'Sin dato';
export function link(url,label){
  return /^https?:\/\//.test(url)?'<a class="src" href="'+safe(url)+'" target="_blank" rel="noopener noreferrer">'+safe(label)+'</a>':'';
}
export const sourceLinks=(ids,sources)=>ids.map(id=>sources[id]?link(sources[id][1],sources[id][0]):'').join('');
export const pill=text=>'<span class="pill">'+safe(text)+'</span>';
export const options=(values,selected)=>values.map(value=>'<option '+(value===selected?'selected':'')+'>'+safe(value)+'</option>').join('');
export const route=(page,params={})=>'#'+page+(Object.keys(params).length?'?'+new URLSearchParams(params):'');
export function table(head,rows){
  return '<div class="tablewrap"><table><thead><tr>'+head.map(h=>'<th>'+safe(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
export function download(name,content,type){
  const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),500);
}
export const readJson=async path=>{
  const response=await fetch(new URL('./datos/'+path+'.json',import.meta.url));
  if(!response.ok) throw Error('Falta '+path);
  return response.json();
};
export const titles={'inicio':'Situación de España','cuentas':'Dinero público','politicas':'Gestión de gobiernos','electoral':'Elecciones · 29-N','datos':'Indicadores históricos','contraste':'Resultados por tema','debate':'Especial debate · Verificaciones','programas':'Programas del 29-N','pactos':'Promesas y pactos','territorios':'Territorios','metodo':'Fuentes y cobertura','cuaderno':'Mi cuaderno'};
export const govs=[['Aznar','1996-05-04','2004-04-17',2000,2003],['Zapatero','2004-04-17','2011-12-21',2005,2010],['Rajoy','2011-12-21','2018-06-01',2012,2017],['Sánchez','2018-06-02','2026-11-27',2019,2025]];
export const events=[[2008,'Crisis financiera'],[2020,'Pandemia'],[2022,'Invasión rusa de Ucrania y crisis energética']];
export function graph(points,unit,showEurope=false,markEvents=false){
  if(!points.length)return '<p class="empty">Sin observaciones en este intervalo.</p>';
  const vals=points.flatMap(p=>[p.value,showEurope?p.eu:null]).filter(Number.isFinite);
  if(!vals.length)return '<p>Sin observaciones.</p>';
  let lo=Math.min(0,...vals),hi=Math.max(0,...vals);if(lo===hi)hi=lo+1;
  const t=p=>{const y=Number(String(p.label).slice(0,4));const m=String(p.label).match(/T([1-4])/);return y+(m?(+m[1]-1)/4:0)};
  const first=t(points[0]),last=t(points.at(-1)),x=p=>72+(t(p)-first)/(last-first||1)*612,y=v=>178-(v-lo)/(hi-lo)*145;
  function line(key,color){
    let previous=null,commands=[];
    const quarterly=points.some(p=>String(p.label).includes('T'))&&points.some((p,i)=>i&&t(p)-t(points[i-1])<1);
    const step=quarterly ? 0.25 : 1;
    for (const p of points){
      if(!Number.isFinite(p[key])){previous=null;continue}
      commands.push((!previous||t(p)-t(previous)>step+.01?'M':'L')+x(p)+' '+y(p[key]));previous=p;
    }
    return '<path d="'+commands.join(' ')+'" fill="none" stroke="'+color+'" stroke-width="3"/>'+points.filter(p=>Number.isFinite(p[key])).map(p=>'<circle r="3" fill="'+color+'" cx="'+x(p)+'" cy="'+y(p[key])+'"><title>'+safe(p.label)+' · '+num(p[key])+' '+safe(unit)+'</title></circle>').join('');
  }
  const marks=markEvents?events.filter(([year])=>year>=first&&year<=last).map(([year,label])=>'<line x1="'+x({label:year})+'" x2="'+x({label:year})+'" y1="27" y2="178" stroke="#a89366" stroke-dasharray="4 4"><title>'+safe(label)+'</title></line>').join(''):'';
  const labels=[...new Set([0,Math.floor((points.length-1)/2),points.length-1])];
  return '<figure class="figure"><svg viewBox="0 0 730 214" role="img" aria-label="Evolución en '+safe(unit)+'. Datos exactos en la tabla.">'+[0,1,2,3].map(i=>{const v=lo+i*(hi-lo)/3;return '<line x1="72" x2="685" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#dce4df"/><text x="65" y="'+(y(v)+4)+'" text-anchor="end">'+num(v,1)+'</text>'}).join('')+marks+line('value','#16745a')+(showEurope?line('eu','#5468a2'):'')+labels.map(i=>'<text x="'+x(points[i])+'" y="202" text-anchor="middle">'+safe(points[i].label)+'</text>').join('')+'</svg></figure>';
}
