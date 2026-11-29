import {safe,num,govs,table} from './interfaz.js';
import {card} from './ciudadano.js';

// Explicit mapping to the documented state-level records. No party inference.
const recordsByGovernment={Aznar:[],Zapatero:[6],Rajoy:[1,5,10],Sánchez:[0,2,3,4,7,8,9]};
export function governmentPanel(data){
  return '<section class="card government-panel"><h2>Explorar por presidencia</h2><div class="government-chips" role="group" aria-label="Presidencia">'+govs.map(([n])=>'<button class="button secondary" data-government="'+n+'" aria-pressed="false">'+n+'</button>').join('')+'</div><div data-government-content></div></section>';
}
export function bindGovernment(panel,data,params){
  const root=panel.querySelector('.government-panel');if(!root)return;
  let selected=govs.some(g=>g[0]===params.get('gobierno'))?params.get('gobierno'):'Sánchez';
  let topic='Todos',comparable=false;
  const draw=()=>{
    const [name,start,end,first,last]=govs.find(g=>g[0]===selected);
    const cutoff=comparable?Math.min(first+3,last):last;
    root.querySelectorAll('[data-government]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.government===selected)));
    const metrics=data.all.filter(s=>topic==='Todos'||s.topic===topic);
    const rows=metrics.map(s=>{const pts=s.labels.map((label,i)=>({label,value:s.values[i]})).filter(p=>Number.isFinite(p.value)&&+String(p.label).slice(0,4)>=first&&+String(p.label).slice(0,4)<=cutoff);const a=pts[0],b=pts.at(-1);return ['<button class="text-button" data-citizen-series="'+safe(s.id)+'">'+safe(s.name)+'</button>',a?num(a.value)+' · '+safe(a.label):'Sin dato',b?num(b.value)+' · '+safe(b.label):'Sin dato',safe(s.unit)];});
    const records=recordsByGovernment[name].map(i=>[data.compromisos.records[i],i]).filter(([r])=>topic==='Todos'||r.topic===topic);
    root.querySelector('[data-government-content]').innerHTML='<p><strong>'+name+'</strong> · '+start+' — '+end+(name==='Sánchez'?' (corte de la edición)':'')+'</p><label>Ámbito <select data-government-topic><option>Todos</option>'+data.topics.map(t=>'<option '+(t===topic?'selected':'')+'>'+safe(t)+'</option>').join('')+'</select></label><h3>Resultados observados · '+first+'–'+cutoff+'</h3><p class="muted">Ventanas de cuatro ejercicios naturales completos dentro de cada presidencia, excluidos los años de relevo. La disponibilidad de cada serie puede acortar la comparación; no equivale a medir efectos causales.</p><details><summary>Ver indicadores del periodo ('+rows.length+')</summary>'+table(['Indicador','Primer dato','Último dato','Unidad'],rows)+'</details><h3>Medidas y compromisos documentados</h3><div class="brief-grid">'+records.map(([r,i])=>'<button class="card question" data-promise="'+i+'"><small>'+safe(r.topic)+' · '+safe(r.status)+'</small><p>'+safe(r.title)+'</p></button>').join('')+'</div>'+(records.length?'':'<p class="muted">No hay compromisos estatales auditados para esta selección en la colección actual. No significa que no existieran medidas.</p>');
    const topicSelect=root.querySelector('[data-government-topic]');topicSelect.onchange=e=>{topic=e.target.value;draw()};
    const compare=document.createElement('label');compare.className='inline';compare.innerHTML='<input type="checkbox" '+(comparable?'checked':'')+'> Comparar ventanas de cuatro años completos';topicSelect.closest('label').after(compare);
    compare.querySelector('input').onchange=e=>{comparable=e.target.checked;draw()};
    const explanation=root.querySelector('[data-government-content] h3').nextElementSibling;
    explanation.textContent=comparable?'Ventanas de cuatro ejercicios naturales completos dentro de cada presidencia, excluidos los años de relevo. La disponibilidad de cada serie puede acortar la comparación; no equivale a medir efectos causales.':'Ejercicios completos con cobertura histórica (desde 2000), excluidos los años de relevo. Activa la comparación de cuatro años para utilizar ventanas de duración equivalente. No atribuimos automáticamente los resultados al Gobierno.';
  };
  root.querySelectorAll('[data-government]').forEach(b=>b.onclick=()=>{selected=b.dataset.government;draw()});draw();
}
