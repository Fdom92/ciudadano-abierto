import {$,safe,num,fold,link,pill,options,route,table,graph,download} from './interfaz.js';
const alternate = {
  PSOE:'https://ep01.epimg.net/estaticos/arc/2026/11/elecciones/20261129_01_comparador_programas/documents/programa_psoe_29n.pdf',
  PP:'https://ep01.epimg.net/estaticos/arc/2026/11/elecciones/20261129_01_comparador_programas/documents/programa_pp_29n.pdf'
};
function fiscal(){
  return '<details class="card"><summary>Escenario presupuestario común y simulador a cuatro años</summary><p>Comisión Europea, otoño de 2026. El cierre de 2025 y las previsiones se presentan por separado. Ingresos, gastos y saldo corresponden al conjunto de administraciones.</p>'+
  table(['Indicador','2025 · observado','2026 · previsión','2027 · previsión'],[['Ingresos / PIB','42,9 %','43,4 %','43,3 %'],['Gasto / PIB','45,3 %','46,0 %','45,5 %'],['Saldo / PIB','−2,4 %','−2,6 %','−2,2 %'],['Crecimiento real del PIB','2,6 %','2,6 %','2,1 %'],['Inflación armonizada','2,7 %','3,9 %','3,3 %']])+
  '<p>Introduce supuestos propios, en millones de euros. El coste inicial se aplica una vez. Los otros tres importes se repiten cuatro años. Los extremos representan sensibilidades introducidas por el lector. Para medidas sin memoria, deja el escenario sin estimar.</p><div class="tablewrap"><table><tr><th>Hipótesis</th><th>Inicial</th><th>Gasto anual</th><th>Ingreso adicional anual</th><th>Ahorro anual</th><th>Coste neto 4 años</th></tr>'+['Conservadora','Central','Optimista'].map((label,i)=>'<tr><th>'+label+'</th>'+[0,1,2,3].map((_,j)=>'<td><input class="scenario" type="number" step="any" aria-label="'+label+' '+['inicial','gasto anual','ingreso anual','ahorro anual'][j]+'" data-row="'+i+'" style="width:6rem"></td>').join('')+'<td id="total'+i+'">Sin estimar</td></tr>').join('')+'</table></div><p class="muted">Coste neto = inicial + 4 × (gasto − ingreso − ahorro). Una rebaja fiscal se introduce como ingreso negativo. Es una sensibilidad aritmética a precios constantes; no incorpora intereses, respuesta de los hogares ni cambios del PIB. Un préstamo movilizado y un gasto ejecutado requieren tratamiento distinto.</p>'+link('https://economy-finance.ec.europa.eu/document/download/4ede7294-2ec4-480b-86d6-66929aa55626_en?filename=SWD_2026_1050_1_EN_Fiscal-tables_v1.pdf','Comisión Europea · tablas 9.2 y 9.3')+'</details>';
}
export function programs(panel,d,params){
  const parties=d.programas.parties;
  panel.innerHTML='<div class="grid">'+parties.map(p=>'<div class="card compact"><span class="over">'+safe(p.party)+'</span><h3>'+safe(p.actor)+'</h3>'+link(p.url,'Programa original')+(alternate[p.party]?link(alternate[p.party],'Copia del documento'):'')+'</div>').join('')+'</div><section class="card section"><h2>Comparar propuestas</h2><div class="filterline"><label>Área<select id="ptema"><option>Todas</option>'+options(d.topics,params.get('tema'))+'</select></label>'+parties.map(p=>'<label class="inline"><input type="checkbox" class="partybox" value="'+safe(p.party)+'" checked>'+safe(p.party)+'</label>').join('')+'</div><div id="comparison"></div></section>'+
  '<section class="card section"><h2>Buscar en los cuatro programas completos</h2><p>El buscador localiza páginas que contienen todos los términos. Abre el PDF en la página indicada para leer la propuesta en contexto.</p><input class="search" id="word" placeholder="Ej. vivienda protegida" aria-label="Palabras del programa"><div id="hits"></div></section>'+fiscal();
  if(parties.some(p=>p.party===params.get('partido')))panel.querySelectorAll('.partybox').forEach(box=>box.checked=box.value===params.get('partido'));
  let programLimit=12;
  function draw(){
    const picked=[...document.querySelectorAll('.partybox:checked')].map(x=>x.value),t=$('#ptema').value;
    const filtered=parties.filter(p=>picked.includes(p.party)).map(p=>p.proposals.filter(x=>t==='Todas'||t===x.topic).map(x=>[safe(p.party),'<strong>'+safe(x.title)+'</strong><br>'+safe(x.evidence)+'<div class="muted">'+safe(x.topic)+' · '+safe(x.reference)+'</div>',safe(x.feasibility),safe(x.cost),x.source||p.url]));
    const rows=[];for(let i=0;i<Math.max(0,...filtered.map(p=>p.length));i++)for(const group of filtered)if(group[i])rows.push(group[i]);
    $('#comparison').innerHTML='<p class="muted">'+rows.length+' medidas analizadas · Mostrando '+Math.min(programLimit,rows.length)+' · Selecciona un tema y las candidaturas.</p><div class="brief-grid">'+rows.slice(0,programLimit).map(([party,measure,feasibility,cost,source])=>'<article class="card compact"><span class="pill">'+party+'</span><p>'+measure+'</p><details class="detail-box"><summary>Viabilidad y coste</summary><h3>Condiciones de ejecución</h3><p>'+feasibility+'</p><h3>Coste y financiación</h3><p>'+cost+'</p>'+link(source,'Consultar propuesta original')+'</details></article>').join('')+'</div>'+(rows.length>programLimit?'<button class="button secondary" id="morePrograms">Mostrar 12 más</button>':rows.length?'':'<p class="empty">Sin fichas en esta selección. Consulta los programas completos.</p>');
    if($('#morePrograms'))$('#morePrograms').onclick=()=>{programLimit+=12;draw()};
  }
  const reset=()=>{programLimit=12;draw()};
  $('#ptema').onchange=reset;document.querySelectorAll('.partybox').forEach(x=>x.onchange=reset);draw();
  const references=document.createElement('details');references.className='card section';
  references.innerHTML='<summary>Localizar una medida por su número o apartado</summary><p>Índice de páginas físicas de los documentos. PSOE, PP y Vox numeran medidas; Frente Amplio organiza el texto en apartados. Algunos números reservados del PP remiten a anuncios de campaña.</p><div class="filterline"><label>Documento<select id="docname">'+options(parties.map(p=>p.party))+'</select></label><label>Número o apartado<input id="refnumber" placeholder="Ej. 38 o 1.1"></label></div><p id="refresult"></p>';
  $('#comparison').parentElement.after(references);
  function locate(){
    const party=$('#docname').value,refs=d.localizadores[party],query=$('#refnumber').value.trim().replace(/\.$/,'');
    const doc=parties.find(p=>p.party===party),page=refs[query];
    $('#refresult').innerHTML=query&&Object.hasOwn(refs,query)?link((alternate[party]||doc.url)+'#page='+page,'Abrir '+party+' · página '+page):query?'Referencia sin localizar. Utiliza la búsqueda por palabras.':Object.keys(refs).length+' referencias numeradas en el índice de '+safe(party)+'.';
  }
  $('#docname').onchange=locate;$('#refnumber').oninput=locate;locate();
  $('#word').oninput=()=>{
    const terms=fold($('#word').value).match(/[a-z0-9]{2,}/g)??[];
    if(!terms.length){$('#hits').innerHTML='';return}
    $('#hits').innerHTML=d.paginas.map(doc=>{
      const matches=doc.pages.flatMap((tokens,i)=>terms.every(term=>tokens.some(s=>s===term||s.startsWith(term)))?[i+1]:[]);
      const p=parties.find(p=>p.party===doc.party);
      return '<div><strong>'+safe(doc.party)+'</strong> · '+matches.length+' páginas<div class="pagehits">'+matches.map(i=>link((alternate[p.party]||p.url)+'#page='+i,'p. '+i)).join('')+'</div></div>';
    }).join('');
  };
  document.querySelectorAll('.scenario').forEach(input=>input.oninput=()=>{
    const row=input.dataset.row,values=[...document.querySelectorAll('.scenario[data-row="'+row+'"]')].map(i=>i.valueAsNumber);
    $('#total'+row).textContent=values.every(Number.isFinite)?num(values[0]+4*(values[1]-values[2]-values[3]))+' M€':'Sin estimar';
  });
}
function promiseCard(p){
  return '<article class="card"><div>'+pill(p.status)+' <span class="muted">'+safe(p.territory)+' · '+safe(p.party)+'</span></div><h3 style="margin-top:12px">'+safe(p.title)+'</h3><p>'+safe(p.result)+'</p><details><summary>Objetivo, plazo y pruebas fechadas</summary><p><strong>Origen.</strong> '+safe(p.origin)+'<br><strong>Objetivo.</strong> '+safe(p.target)+'<br><strong>Plazo.</strong> '+safe(p.deadline)+'</p><ol>'+p.milestones.map(m=>'<li><time>'+safe(m.date)+'</time> · '+safe(m.text)+' '+link(m.url,'Documento')+'</li>').join('')+'</ol><p class="note">'+safe(p.nextCheck)+'</p></details></article>';
}
export function promises(panel,d,params){
  const all=d.compromisos.records;
  panel.innerHTML='<div class="status-strip"><button class="card status-choice selected" data-status="Todos"><strong>'+all.length+'</strong><span>Total</span></button>'+[...new Set(all.map(x=>x.status))].map(s=>'<button class="card status-choice" data-status="'+safe(s)+'"><strong>'+all.filter(x=>x.status===s).length+'</strong><span>'+safe(s)+'</span></button>').join('')+'</div><details class="card compact" '+(params.has('lugar')||params.has('tema')?'open':'')+'><summary>Filtrar por ámbito o tema</summary><div class="filterline">'+[['ambito','Ámbito','territory',params.get('lugar')],['area','Área','topic',params.get('tema')],['estado','Estado','status',null]].map(([id,title,key,value])=>'<label>'+title+'<select id="'+id+'"><option>Todos</option>'+options([...new Set(all.map(x=>x[key]))],value)+'</select></label>').join('')+'</div></details><div id="pacts"></div>';
  function draw(){const records=all.filter(p=>[['ambito','territory'],['area','topic'],['estado','status']].every(([id,k])=>!$('#'+id).selectedIndex||$('#'+id).value===p[k]));
    $('#pacts').innerHTML='<p class="muted">'+records.length+' compromisos documentados</p><div class="brief-grid">'+records.map(promiseCard).join('')+'</div>'+(records.length?'':'<p class="empty">Todavía no hay compromisos auditados con estos filtros.</p>');document.querySelectorAll('[data-status]').forEach(b=>b.classList.toggle('selected',b.dataset.status===$('#estado').value));}
  ['ambito','area','estado'].forEach(id=>$('#'+id).onchange=draw);document.querySelectorAll('[data-status]').forEach(b=>b.onclick=()=>{$('#estado').value=b.dataset.status;draw()});draw();
}
const territoryNames={'MU-28148':'Torrejón de Ardoz · Municipio','MU-08019':'Barcelona · Municipio','ES':'España · Estado','PR-28':'Madrid · Provincia','CA-13':'Comunidad de Madrid','CA-07':'Castilla y León'};
function territoryStatistics(item, data) {
  const measures = [];
  const debt = data['deuda-municipal'];
  const values = debt?.values[item.key];
  if (values) {
    const municipality = item.key.startsWith('MU-');
    const entries = Object.entries(values).sort();
    const last = entries.at(-1);
    const debtPerResident = (year, total) => {
      const population = item.population[Number(year) + 1];
      return population > 0 ? total / population : null;
    };
    const title = municipality ? 'Deuda viva del ayuntamiento' : 'Deuda viva de los ayuntamientos del territorio';
    const note = municipality
      ? 'Saldo nominal de deuda financiera municipal a 31 de diciembre.'
      : 'Suma de las deudas financieras municipales a 31 de diciembre. La deuda propia de las diputaciones y de los gobiernos autonómicos se contabiliza por separado.';
    const sourceNote = item.key === 'ES' ? ' El total nacional incorpora las diferencias de conciliación publicadas por Hacienda.' : '';
    const points = entries.map(([label, total]) => ({label, value: total / 1e6}));
    const seriesTable = table(['Cierre del ejercicio', 'Deuda viva', 'Por residente'], entries.map(([year,total]) => [
      year, num(total, 0) + ' €', debtPerResident(year,total) === null ? 'Sin dato' : num(debtPerResident(year,total)) + ' €'
    ]));
    measures.push('<section class="card"><div class="sectionhead"><h2>'+title+'</h2><span class="muted">31/12/'+last[0]+'</span></div>'+
      '<div class="metric">'+num(last[1]/1e6)+' M€</div><p>'+num(debtPerResident(...last))+' € por residente</p><p class="muted">'+note+sourceNote+'</p>'+
      '<details><summary>Evolución, denominador y fuentes</summary>'+graph(points,'millones de €')+seriesTable+
      '<p>Para el cálculo por habitante se divide el saldo del 31 de diciembre entre la población censada al 1 de enero siguiente. Los importes son nominales.</p>'+
      Object.entries(debt.sources).map(([year,url])=>link(url,'Hacienda · '+year)).join(' ')+'</details></section>');
  }
  const workforce = data['paro-municipal'];
  if (workforce?.values[item.key]) {
    const entries = Object.entries(workforce.values[item.key]).sort();
    const [year, count] = entries.at(-1);
    const display = value => value === '<5' ? 'Menos de 5' : num(value, 0);
    const points = entries.map(([label, value])=>({label,value:Number.isFinite(value)?value:null}));
    measures.push('<section class="card"><div class="sectionhead"><h2>Personas inscritas en el paro</h2><span class="muted">Octubre de '+year+'</span></div>'+
      '<div class="metric">'+display(count)+'</div><p>Paro registrado al cierre del mes, según el SEPE.</p><details><summary>Comparar los meses de octubre</summary>'+
      (points.some(p=>p.value!==null)?graph(points,'personas'):'')+
      table(['Mes','Personas en paro registrado'],entries.map(([key,value])=>['Octubre '+key,display(value)]))+
      '<p>Comparación interanual del mismo mes. El SEPE agrupa algunos recuentos pequeños bajo «menos de 5». La gráfica solo muestra cantidades exactas.</p>'+
      Object.entries(workforce.sources).map(([key,url])=>link(url,'SEPE · '+key)).join(' ')+'</details></section>');
  }
  for (const measure of data['indicadores-madrid'] || []) {
    const series = measure.values[item.key];
    if (!series) continue;
    const entries = Object.entries(series).sort(), last = entries.at(-1);
    const regional = measure.values['CA-13'], compare = item.key.startsWith('MU-');
    const points = entries.map(([label,value])=>({label,value,eu:regional[label]}));
    const headers = compare ? ['Año',item.name,'Comunidad de Madrid'] : ['Año',item.name];
    const rows = entries.map(([year,value])=>compare?[year,num(value),num(regional[year])]:[year,num(value)]);
    measures.push('<section class="card"><div class="sectionhead"><h2>'+safe(measure.name)+'</h2><span class="muted">'+last[0]+'</span></div>'+
      '<div class="metric">'+num(last[1])+'</div><p>'+safe(measure.unit)+'</p>'+
      (compare ? '<p>Comunidad de Madrid, mismo año: <strong>'+num(regional[last[0]])+'</strong></p>' : '')+
      '<details><summary>Serie histórica y fuente</summary><p>'+safe(measure.note)+'</p>'+
      (compare?'<p class="muted">Verde: municipio. Azul: comunidad autónoma.</p>':'')+graph(points,measure.unit,compare)+table(headers,rows)+
      link(measure.source,'Instituto de Estadística de la Comunidad de Madrid')+'</details></section>');
  }
  return measures.join('');
}
export function territories(panel,d,params){
  const records=d.territorios,byId=new Map(records.map(x=>[x.key,x])),id=params.get('id')||'ES',item=byId.get(id)||byId.get('ES');
  const hierarchy=[];for(let x=item;x;x=byId.get(x.parent))hierarchy.unshift(x);
  const siblingText=r=>r.name+' · '+r.level+' · '+r.key;
  panel.innerHTML='<div class="card section"><h2>Buscar un territorio</h2><div class="filterline"><label>Municipio, provincia, comunidad o código INE<input class="search" id="place" placeholder="Ej. Torrejón, Barcelona o 28148"></label></div><div id="places"></div></div><section class="card"><p class="muted">'+hierarchy.map(h=>'<a href="'+route('territorios',{id:h.key})+'">'+safe(h.name)+'</a>').join(' / ')+'</p><h2>'+safe(item.name)+'</h2><div class="over">'+safe(item.level)+' · '+safe(item.key)+'</div><div class="metric">'+num(item.population['2026'])+'</div><p>Residentes a 1 de enero de 2026</p>'+graph(Object.entries(item.population).sort().map(([label,value])=>({label,value})),'personas')+table(['Año','Población'],Object.entries(item.population).sort().map(([y,v])=>[y,num(v)]))+link('https://www.ine.es/dynt3/inebase/es/index.htm?padre=11555','INE · Censo anual por territorio')+'<p class="muted">Faltan observaciones para algunos municipios de creación reciente. Las fronteras administrativas y las competencias de gobierno requieren comprobación por separado.</p></section><h2 style="margin-top:20px">Políticas documentadas en este ámbito</h2><div class="stack">'+(d.compromisos.records.filter(r=>r.territory===territoryNames[item.key]).map(promiseCard).join('')||'<p class="empty">Hay cobertura censal. Todavía no se han auditado políticas específicas de este territorio.</p>')+'</div>';
  function draw(){const s=fold($('#place').value).trim();
    const found=s?records.filter(x=>fold(siblingText(x)).includes(s)):['ES','CA-13','PR-28','MU-28148'].map(k=>byId.get(k));
    $('#places').innerHTML=(s?'<p class="muted">'+found.length+' coincidencias. Se muestran hasta 30.</p>':'')+'<div class="actions">'+found.slice(0,30).map(x=>'<a href="'+route('territorios',{id:x.key})+'">'+safe(siblingText(x))+'</a>').join('')+'</div>';}
  $('#place').oninput=draw;draw();
  const ca=hierarchy.find(x=>x.key.startsWith('CA-')),province=hierarchy.find(x=>x.key.startsWith('PR-'));
  const communities=records.filter(x=>x.key.startsWith('CA-')),provinces=records.filter(x=>x.key.startsWith('PR-'));
  const selector=(list,selected,placeholder)=>'<option value="">'+placeholder+'</option>'+list.map(r=>'<option value="'+safe(r.key)+'" '+(r.key===selected?'selected':'')+'>'+safe(r.name)+'</option>').join('');
  const map=document.createElement('section');map.className='card territory-selector';
  const shapes=Object.entries(d['mapa-provincias']).map(([code,f])=>{const key='PR-'+code,region=byId.get(key);if(!region)return '';const active=key===province?.key||region.parent===ca?.key;return '<a href="'+route('territorios',{id:key})+'" aria-label="'+safe(region.name)+'"><path class="province-shape '+(active?'selected':'')+'" d="'+safe(f.path)+'" fill-rule="evenodd"><title>'+safe(region.name)+'</title></path></a>';}).join('');
  map.innerHTML='<h2>Selecciona tu territorio</h2><p class="muted">Pulsa una provincia o elige comunidad, provincia y municipio. Canarias, Ceuta y Melilla aparecen desplazadas.</p><div class="map-layout"><svg viewBox="0 0 650 540" class="spain-map" role="group" aria-label="Mapa interactivo de provincias españolas">'+shapes+'<text x="18" y="525">Canarias</text><text x="268" y="525">Ceuta y Melilla</text></svg><div class="map-filters"><label>Comunidad autónoma<select id="region-choice">'+selector(communities,ca?.key,'Toda España')+'</select></label><label>Provincia<select id="province-choice">'+selector(ca?provinces.filter(r=>r.parent===ca.key):provinces,province?.key,'Seleccionar provincia')+'</select></label><label>Municipio<select id="town-choice">'+selector(province?records.filter(r=>r.parent===province.key&&r.key.startsWith('MU-')):[],item.key,'Seleccionar municipio')+'</select></label><p class="muted">También puedes buscar directamente por nombre o código INE.</p><a href="#territorios?id=ES">Ver toda España</a></div></div><small>'+link('https://mapas.fomento.gob.es/arcgis/rest/services/SIU/ENTIDADES_TERRITORIALES_EGRN/MapServer/2','Fuente cartográfica · EGRN / SIU')+'</small>';
  const scopeCard=panel.querySelector('section.card');
  panel.prepend(map);
  for(const [key,fallback] of [['region-choice','ES'],['province-choice',ca?.key||'ES'],['town-choice',province?.key||'ES']]){const el=map.querySelector('#'+key);el.onchange=()=>location.hash=route('territorios',{id:el.value||fallback});}
  const populationFigure=scopeCard?.querySelector('figure');
  if(populationFigure){
    const details=document.createElement('details');
    details.innerHTML='<summary>Ver evolución de la población y fuente</summary>';
    populationFigure.before(details);
    while(details.nextSibling)details.append(details.nextSibling);
  }
  const localMetrics=document.createElement('div');
  localMetrics.className='brief-grid local-metrics';localMetrics.style.marginTop='16px';
  localMetrics.innerHTML=territoryStatistics(item,d);
  for(const card of localMetrics.querySelectorAll('section')){const title=card.querySelector('h2')?.textContent.toLowerCase()||'';if(title.includes('deuda'))card.dataset.territoryMetric='deuda';else if(title.includes('paro')||title.includes('desempleo'))card.dataset.territoryMetric='paro';}
  scopeCard?.after(localMetrics);
  const income=d['renta-municipal']?.[item.key.replace(/^MU-/,'')];
  if(income){
    const values=Object.entries(income).sort(),last=values.at(-1);
    const card=document.createElement('section');card.className='card';
    card.innerHTML='<div class="sectionhead"><h2>Renta neta por habitante</h2><span class="muted">'+safe(last[0])+'</span></div><div class="metric">'+num(last[1],0)+' €</div><p class="muted">Media anual municipal, después de impuestos y transferencias según el Atlas del INE.</p><details><summary>Ver evolución y fuente</summary>'+graph(values.map(([label,value])=>({label,value})),'€')+table(['Año','Renta neta media'],values.map(([y,v])=>[safe(y),num(v,2)+' €']))+link('https://www.ine.es/experimental/atlas/experimental_atlas.htm/','INE · Atlas de distribución de renta')+'</details>';
    card.dataset.territoryMetric='renta';localMetrics.prepend(card);
  }
  panel.querySelector('.stack').dataset.territoryMetric='compromisos';
  document.querySelectorAll('[data-territory-question]').forEach(b=>b.onclick=()=>{
    const target=panel.querySelector('[data-territory-metric="'+b.dataset.territoryQuestion+'"]');
    if(target){target.querySelector('details')?.setAttribute('open','');target.scrollIntoView({behavior:'smooth',block:'center'});}
    else {$('#place').focus();const existing=panel.querySelector('.territory-question-note');existing?.remove();const note=document.createElement('p');note.className='note territory-question-note';note.textContent='No hay datos de este indicador para '+item.name+'. Selecciona otro territorio para consultar la cobertura disponible.';panel.querySelector('#places').after(note);}
  });
}
export function notebook(panel){
  let local;
  try {local=JSON.parse(localStorage.getItem('oe-records')||'{"claims":[],"promises":[]}');if(!Array.isArray(local.claims)||!Array.isArray(local.promises))throw Error();}
  catch{panel.innerHTML='<p class="empty">No se puede leer el cuaderno guardado en este navegador.</p>';return;}
  const statuses=['Pendiente de verificar','No iniciado','En curso','Cumplido','Incumplido'];
  panel.innerHTML='<section class="card"><h2>Registrar una pista</h2><p>Guarda una afirmación o un compromiso que quieras investigar. El cuaderno es personal y se conserva en este navegador. Exporta una copia para conservarla.</p><form id="draft"><div class="filterline"><label>Tipo<select name="type"><option>Afirmación</option><option>Compromiso</option></select></label><label>Autor o administración<input required name="actor"></label><label>Partido o ámbito<input name="party"></label></div><label>Enunciado<textarea name="text" required></textarea></label><label>Fuente, fecha y plazo<input name="origin" required></label><button class="button" style="margin-top:12px">Guardar</button></form><div role="status" id="notice"></div></section><section class="card"><h2>Registros personales</h2><div id="notes"></div><button id="downloadNotes" class="button secondary">Exportar cuaderno JSON</button></section>';
  const persist=()=>{try{localStorage.setItem('oe-records',JSON.stringify(local));return true}catch{$('#notice').textContent='El navegador no permite guardar. Exporta el cuaderno antes de salir.';return false}};
  function draw(){
    $('#notes').innerHTML=table(['Registro','Fuente','Estado'],[...local.claims.map(c=>[safe(c.claim)+'<div class="muted">'+safe(c.actor)+'</div>',safe(c.origin),safe(c.status)]),...local.promises.map((p,i)=>[safe(p.text)+'<div class="muted">'+safe(p.party)+'</div>',safe(p.origin),'<select aria-label="Estado del compromiso" data-note="'+i+'">'+options(statuses,p.status)+'</select>'])]);
    document.querySelectorAll('[data-note]').forEach(s=>s.onchange=()=>{local.promises[+s.dataset.note].status=s.value;persist()});
  }
  $('#draft').onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target));if(v.type==='Compromiso')local.promises.push({...v,party:v.party||v.actor,status:'Pendiente de verificar'});else local.claims.push({...v,claim:v.text,status:'Pendiente'});if(persist())$('#notice').textContent='Registro guardado.';draw();e.target.reset()};
  $('#downloadNotes').onclick=()=>download('cuaderno-observatorio.json',JSON.stringify(local,null,2),'application/json');draw();
}
