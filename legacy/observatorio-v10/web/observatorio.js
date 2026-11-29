import {$,safe,num,fold,link,sourceLinks,pill,options,route,table,download,readJson,titles,govs,events,graph} from './interfaz.js';
import { programs,territories,promises,notebook } from './politicas.js';
import { accounts } from './cuentas.js';
import {livePanel,wireLive} from './actual.js';
import {outcomePanel} from './evaluacion.js';
import {dashboard,bindCitizen,salary,bindSalary,suggestions,interpretation} from './ciudadano.js';
import {governmentPanel,bindGovernment} from './gobiernos.js';
import {bindSearch} from './buscador.js';
const names=['historico','vivienda','calidad','contrastes','auditoria','programas','compromisos','localizadores','podcast'];
const data={};
const menu={inicio:['Situación de España','Cómo va el país'],cuentas:['Dinero público','Ingresos y gastos'],politicas:['Gestión de gobiernos','Medidas y resultados'],electoral:['Elecciones','Candidaturas y programas'],territorios:['Territorios','Tu comunidad y municipio']};
const group={inicio:'inicio',datos:'inicio',contraste:'politicas',politicas:'politicas',pactos:'politicas',electoral:'electoral',programas:'electoral',cuentas:'cuentas',territorios:'territorios'};
function subnav(page){
  const items={inicio:page==='datos'?[['inicio','Volver al resumen nacional']]:[],politicas:[['politicas','Resumen'],['contraste','Resultados por tema'],['pactos','Compromisos y pactos']],electoral:[['electoral','Elecciones'],['programas','Programas']]};
  return items[group[page]]?'<div class="section-nav">'+items[group[page]].map(([id,label])=>'<a class="'+(id===page?'current':'')+'" href="#'+id+'">'+label+'</a>').join('')+'</div>':'';
}
function hub(page){
  const electoral=page==='electoral';
  const cards=electoral?[['programas','Comparar programas','4 candidaturas','Compara las propuestas, sus costes y condiciones de ejecución.']]:[['contraste','Resultados de las políticas',data.contrastes.files.length+' análisis','Vivienda, empleo, sanidad, fiscalidad y los demás ámbitos.'],['pactos','Compromisos y pactos',data.compromisos.records.length+' compromisos','Consulta el estado, los plazos y los resultados documentados.']];
  return '<div class="hub-title"><p>'+ (electoral?'Elecciones generales del 29 de noviembre de 2026.':'Consulta qué medidas se adoptan y qué resultados están documentados.')+'</p></div><div class="hub-grid">'+cards.map(([id,title,count,desc])=>'<a class="card linkcard" href="#'+id+'"><div class="hub-count">'+safe(count)+'</div><h3>'+safe(title)+'</h3><p class="muted">'+safe(desc)+'</p></a>').join('')+'</div>'+(!electoral?'<div class="sectionhead"><h2>Políticas por ámbito</h2></div><div class="topic-grid">'+data.topics.map(t=>'<a class="card topic-tile linkcard" href="'+route('contraste',{tema:t})+'"><span class="topic-icon" aria-hidden="true">'+topicIcons[t]+'</span><div class="topic-body"><strong>'+safe(t)+'</strong><small>'+data.contrastes.files.filter(f=>f.topic===t).length+' análisis</small></div></a>').join('')+'</div>':'');
}
const partyNames={PSOE:'Pedro Sánchez',PP:'Alberto Núñez Feijóo',Vox:'Santiago Abascal','Frente Amplio':'Ada Colau'};
const topicIcons={'Empleo':'▥','Fiscalidad':'€','Vivienda':'⌂','Economía':'▤','Deuda y gasto':'%','Pensiones':'◷','Sanidad':'+','Educación':'▱','Inmigración':'◎','Seguridad':'◇','Familia y bienestar':'♡','Energía y clima':'ϟ','Infraestructuras':'═','Instituciones':'▦','Exterior y defensa':'◉'};
function spark(s){
  const values=s.values.filter(Number.isFinite).slice(-12),low=Math.min(...values),high=Math.max(...values),pts=values.map((v,i)=>[3+i*174/Math.max(1,values.length-1),42-(v-low)/(high-low||1)*35]);
  return '<svg class="spark" viewBox="0 0 180 46" preserveAspectRatio="none" aria-hidden="true"><path d="M3 45 L'+pts.map(p=>p.join(' ')).join(' L')+' L177 45 Z" fill="#e1edf8"/><polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#3c77aa" stroke-width="2.5" stroke-linejoin="round"/></svg>';
}
function topicNav(topic,current){
  return '<div class="topic-links">'+[['contraste','Análisis'],['datos','Indicadores'],['debate','Declaraciones'],['programas','Propuestas'],['pactos','Compromisos']].map(([p,n])=>'<a class="'+(p===current?'current':'')+'" href="'+route(p,{tema:topic})+'">'+n+'</a>').join('')+'</div>';
}
function home(){
  const ids=['crecimiento-real','paro-trimestral','sueldo-mediano','viv-terminadas','inflacion-armonizada','deuda-pib'];
  const cards=ids.map(id=>data.all.find(s=>s.id===id)).filter(Boolean);
  return '<div class="dashboard-top"><div><span class="over">Panorama nacional</span><h2>España, en datos</h2><p>'+data.all.length+' indicadores · '+data.topics.length+' áreas · '+data.auditoria.length+' verificaciones</p></div><a class="button" href="#territorios">Explorar territorios</a></div>'+
  '<div class="dashboard-search"><span aria-hidden="true">⌕</span><input id="globalSearch" placeholder="Buscar un indicador, tema o política…" aria-label="Buscar indicador o tema"></div><div id="globalResults"></div>'+
  '<div class="sectionhead"><h2>Situación de España</h2><span class="muted">Último dato disponible por serie</span></div><div class="kpis">'+cards.map(s=>'<a class="card metric-card linkcard" href="'+route('datos',{id:s.id})+'"><span class="muted">'+safe(s.name)+'</span><div class="metric">'+num(s.values.at(-1))+'</div><small>'+safe(s.unit)+'</small>'+spark(s)+'<div class="change">'+safe(s.labels.at(-1))+' · Últimos '+Math.min(12,s.values.length)+' datos</div></a>').join('')+'</div>'+
  '<div class="sectionhead"><h2>Explorar por tema</h2><span class="muted">Elige un área</span></div><div class="topic-grid">'+data.topics.map(t=>'<a class="card topic-tile linkcard" href="'+route('contraste',{tema:t})+'"><span class="topic-icon" aria-hidden="true">'+topicIcons[t]+'</span><div class="topic-body"><strong>'+safe(t)+'</strong><small>'+data.all.filter(s=>s.topic===t).length+' indicadores · '+data.contrastes.files.filter(f=>f.topic===t).length+' análisis</small></div></a>').join('')+'</div>'+
  '<div class="sectionhead"><h2>Política y elecciones</h2><span class="muted">29-N 2026</span></div><div class="action-grid">'+[['debate','Verificaciones',data.auditoria.length+' afirmaciones analizadas'],['programas','Programas','Comparativa de las cuatro candidaturas'],['pactos','Compromisos',data.compromisos.records.length+' expedientes de seguimiento']].map(([p,t,d])=>'<a class="card action-card linkcard" href="#'+p+'"><span class="over">Explorar</span><h3>'+t+'</h3><p class="muted">'+d+'</p></a>').join('')+'</div>';
}
function oldHome(){
  const latest=id=>data.all.find(s=>s.id===id);
  const kpis=[['sueldo-mediano','Salario mediano bruto','€/mes'],['viv-terminadas','Viviendas terminadas','viviendas'],['parcial-invol','Parcialidad involuntaria','% del empleo parcial']];
  return '<section class="hero"><span class="over">Expediente destacado · Empleo</span><h2>¿Qué trabajo hay detrás de la caída del paro?</h2><p>Contrasta personas ocupadas, horas efectivas y meses trabajados. Consulta la evolución del salario mediano y qué cuenta cada fuente durante la inactividad de un fijo discontinuo.</p><a class="button" style="color:white;text-decoration:none" href="#contraste?tema=Empleo">Abrir el análisis de empleo</a> <a href="#contraste?tema=Fiscalidad">Del SMI bruto al neto</a></section>'+
  '<div class="grid three">'+kpis.map(([id,title,unit])=>{const s=latest(id);return '<a class="card kpi linkcard" href="'+route('datos',{id})+'"><span class="muted">'+title+'</span><div class="metric">'+num(s.values.at(-1))+'</div><span>'+unit+'</span><div class="muted">'+safe(s.labels.at(-1))+' · '+safe(s.topic)+'</div></a>'}).join('')+'</div>'+
  '<div class="sectionhead"><h2>Elecciones generales</h2><span class="muted">29 de noviembre de 2026</span></div><div class="grid three">'+[['debate','Auditar el debate',data.auditoria.length+' fichas con el minuto del podcast, el contexto y las fuentes.'],['programas','Comparar programas','Cuatro textos completos, búsqueda por páginas y medidas con análisis de coste.'],['pactos','Seguir un compromiso',data.compromisos.records.length+' fichas con actuaciones fechadas, resultado y próxima comprobación.']].map(([url,t,d])=>'<a class="card linkcard" href="#'+url+'"><h3>'+t+'</h3><p>'+d+'</p></a>').join('')+'</div><h2>Explorar por tema</h2><div class="grid">'+data.topics.map(t=>'<a class="card compact linkcard" href="'+route('contraste',{tema:t})+'"><strong>'+safe(t)+'</strong><div class="muted">'+data.all.filter(s=>s.topic===t).length+' series históricas</div></a>').join('')+'</div>';
}
function topicFilter(topic){
  return '<label>Área de política pública<select id="topic">'+options(data.topics,topic)+'</select></label>';
}
function contrast(params){
  const topic=data.topics.includes(params.get('tema'))?params.get('tema'):'Empleo';
  const files=data.contrastes.files.filter(f=>f.topic===topic);
  return '<div class="filterline">'+topicFilter(topic)+'<a href="'+route('datos',{tema:topic})+'">Ver los indicadores de '+safe(topic)+'</a></div><div class="stack">'+files.map(f=>'<article class="card"><h2>'+safe(f.title)+'</h2><p>'+safe(f.finding)+'</p><h3>Qué cambia al contrastarlo</h3><p>'+safe(f.contrast)+'</p><div class="note"><strong>Qué falta para atribuir el resultado</strong><p>'+safe(f.test)+'</p></div><details open><summary>Procedencia de la evidencia</summary><ul class="source-list">'+f.refs.map(id=>{let [n,u,origin]=data.contrastes.sources[id];return '<li>'+link(u,n)+' <span class="muted">'+safe(origin)+'</span></li>'}).join('')+'</ul></details></article>').join('')+'</div>'+
  (topic==='Fiscalidad'?calculator():'')+'<section class="card" style="margin-top:16px"><h3>Seguir investigando</h3><div class="actions"><a href="'+route('debate',{tema:topic})+'">Declaraciones sobre '+safe(topic)+'</a><a href="'+route('programas',{tema:topic})+'">Propuestas electorales</a><a href="'+route('pactos',{tema:topic})+'">Compromisos documentados</a></div></section>';
}
function calculator(){
  return '<section class="card" style="margin-top:16px"><h2>Comprobar la deducción del IRPF de 2026</h2><p>Ejercicio individual en territorio común. Introduce ingresos laborales computables, otras rentas computables y el límite de cuota atribuible si lo conoces.</p><div class="filterline">'+[['lab','Rendimiento laboral (€)',17094],['otros','Otras rentas (€)',0],['cuota','Límite de cuota (€)','']].map(([k,n,v])=>'<label>'+n+'<input id="'+k+'" type="number" min="0" step="0.01" value="'+v+'"></label>').join('')+'</div><p id="taxresult" class="note" aria-live="polite"></p><p class="muted">Calcula esta deducción concreta. Para obtener el neto anual hacen falta las cotizaciones y la liquidación completa. La retención practicada en nómina se descuenta al liquidar el impuesto.</p></section>';
}
function bindTax(){
  const update=()=>{const val=k=>$('#'+k).valueAsNumber,a=val('lab'),other=val('otros'),cap=val('cuota');
    if(![a,other].every(v=>Number.isFinite(v)&&v>=0)||(!isNaN(cap)&&cap<0)){ $('#taxresult').textContent='Introduce importes válidos.';return; }
    const deduction=other>6500||a>=20048.45?0:Math.max(0,590.89-.2*Math.max(0,a-17094));
    $('#taxresult').textContent=(Number.isFinite(cap)?'Deducción tras el límite de cuota: '+num(Math.min(cap,deduction)):'Deducción antes del límite de cuota: '+num(deduction))+' €.';};
  ['lab','otros','cuota'].forEach(k=>$('#'+k).oninput=update);update();
}
function indicators(params){
  const series=data.all.find(s=>s.id===params.get('id'))??data.all.find(s=>s.topic===(params.get('tema')||'Empleo'))??data.all[0];
  const choices=data.all.filter(s=>s.topic===series.topic);
  const years=[...new Set(series.labels.map(y=>String(y).slice(0,4)))].sort();
  return '<div class="filterline">'+topicFilter(series.topic)+'<label>Indicador<select id="indicator">'+choices.map(s=>'<option value="'+safe(s.id)+'" '+(s.id===series.id?'selected':'')+'>'+safe(s.name)+'</option>').join('')+'</select></label></div><div class="card"><span class="over">'+safe(series.topic)+'</span><h2>'+safe(series.name)+'</h2><p>'+safe(series.note)+'</p><div class="filterline">'+[['from','Desde',years[0]],['to','Hasta',years.at(-1)]].map(([id,text,v])=>'<label>'+text+'<select id="'+id+'">'+options(years,v)+'</select></label>').join('')+'<label>Escala<select id="scale"><option>Unidad original</option><option>Índice inicial = 100</option></select></label>'+(series.euValues?'<label class="inline"><input type="checkbox" id="eu" checked>Comparar UE-27</label>':'')+'<label class="inline"><input type="checkbox" id="event">Hitos históricos</label></div><div id="figure"></div><div class="footnote">'+link(series.sourceUrl,series.sourceLabel)+(series.sources||[]).map(x=>link(x.url,x.label)).join('')+'<p>Fecha de la ficha o publicación de origen: '+safe(series.updated)+(series.checked?' · Fuente consultada el '+safe(series.checked.slice(0,10)):'')+'.</p></div></div><details class="card"><summary>Comparar periodos de gobierno</summary><div id="governments"></div></details><div class="actions"><a href="'+route('contraste',{tema:series.topic})+'">Contrastar titulares de esta área</a></div>';
}
function bindIndicators(params){
  const s=data.all.find(x=>x.id===$('#indicator').value);
  $('#indicator').onchange=e=>location.hash=route('datos',{id:e.target.value});
  const draw=()=>{
    const from=+$('#from').value,to=+$('#to').value,eu=$('#eu')?.checked??false;
    const pts=s.labels.map((label,i)=>({label,value:s.values[i],eu:s.euValues?.[i],flag:s.flags?.[label]??''})).filter(p=>+String(p.label).slice(0,4)>=from&&+String(p.label).slice(0,4)<=to);
    const normalized=$('#scale').selectedIndex===1,base=pts[0],unit=normalized?'índice':s.unit;
    if(!pts.length||normalized&&!(base.value>0)){ $('#figure').innerHTML='<p class="empty">Elige un intervalo con observaciones y una base positiva para el índice.</p>';return; }
    const plot=normalized?pts.map(p=>({...p,value:p.value*100/base.value,eu:base.eu>0&&p.eu!=null?p.eu*100/base.eu:null})):pts;
    const status=['b = ruptura','p = provisional','e = estimación','d = definición diferente'];
    $('#figure').innerHTML='<div class="legend"><span><i style="background:#16745a"></i>España</span>'+(eu?'<span><i style="background:#5468a2"></i>UE-27</span>':'')+'<span>'+safe(unit)+'</span></div>'+graph(plot,unit,eu,$('#event').checked)+($('#event').checked?'<p class="footnote">'+events.filter(([y])=>y>=from&&y<=to).map(e=>e.join(' · ')).join(' &nbsp; ')+'</p>':'')+'<div class="filterline"><button class="button secondary" id="csv">Descargar CSV del intervalo</button><span class="muted">'+pts.length+' observaciones españolas</span></div><details><summary>Valores exactos y marcas de revisión</summary>'+table(['Periodo','España · '+unit,...(eu?['UE-27 · '+unit]:[]),'Marca'],plot.map(p=>[p.label,num(p.value,5),...(eu?[num(p.eu,5)]:[]),safe(p.flag)]))+'<p class="muted">Marcas de Eurostat cuando constan: '+status.join(', ')+'.</p></details>';
    $('#csv').onclick=()=>download(s.id+'.csv','\ufeff'+[['periodo','España','UE27','unidad','marca','fuente'],...plot.map(p=>[p.label,p.value,p.eu??'',unit,p.flag,s.sourceUrl])].map(row=>row.map(c=>'"'+String(c).replaceAll('"','""')+'"').join(';')).join('\r\n'),'text/csv;charset=utf-8');
  };
  for(const id of ['from','to','scale','event','eu'])if($('#'+id))$('#'+id).onchange=draw;
  $('#governments').innerHTML='<p>Se muestran años naturales completos dentro de cada presidencia y disponibles en esta serie. Se excluyen los años de relevo. Primera y última observación describen el periodo; no estiman el efecto de gobernar.</p>'+table(['Presidencia y fechas','Observaciones comparadas','Inicio','Fin'],govs.map(([n,a,b,y1,y2])=>{let ix=s.labels.map((x,i)=>[x,i]).filter(([x])=>+String(x).slice(0,4)>=y1&&+String(x).slice(0,4)<=y2);return [n+'<br><small>'+a+' / '+b+(n==='Sánchez'?' (corte)':'')+'</small>',ix.length?ix[0][0]+' — '+ix.at(-1)[0]:'Sin cobertura',num(s.values[ix[0]?.[1]]),num(s.values[ix.at(-1)?.[1]])]}))+link(data.contrastes.sources.cron[1],'Cronología oficial');
  draw();
}
function debate(params){
  return '<p>'+link(data.contrastes.sources.debate[1],'Ver el debate íntegro')+' · Los minutos corresponden al podcast aportado, que comienza antes de la emisión. Los enunciados son paráfrasis.</p><div class="filterline"><label>Palabra o nombre<input class="search" id="query" placeholder="Ej. alquiler, pensiones, Feijóo"></label><label>Candidatura<select id="actor"><option>Todas</option>'+options(Object.keys(partyNames),params.get('partido'))+'</select></label><label>Área<select id="area"><option>Todas</option>'+options(data.topics,params.get('tema'))+'</select></label><label>Evaluación<select id="verdict"><option>Todas</option>'+options([...new Set(data.auditoria.map(s=>s.status))])+'</select></label></div><div id="claims"></div>';
}
function bindDebate(){
  const coverage=document.createElement('details');
  coverage.className='card section';
  coverage.innerHTML='<summary>Cobertura de la auditoría por candidatura</summary><p>Las cantidades describen las afirmaciones seleccionadas. Una afirmación compuesta puede generar varias fichas. La selección actual no permite comparar la veracidad global de las candidaturas.</p>'+table(['Candidatura','Fichas','Desglose de la muestra'],Object.keys(partyNames).map(p=>{
    const items=data.auditoria.filter(c=>c.party===p),counts={};
    for(const c of items)counts[c.status]=(counts[c.status]||0)+1;
    return [p,String(items.length),Object.entries(counts).map(([s,n])=>safe(s)+' ('+n+')').join(' · ')];
  }));
  $('#claims').before(coverage);
  const locator=document.createElement('details');
  locator.className='card section';
  locator.innerHTML='<summary>Localizar una intervención en toda la transcripción</summary><p>Busca términos en los '+data.podcast.length+' fragmentos temporales del podcast. La retransmisión alterna candidatos, moderación y comentarios. Cada coincidencia sin ficha necesita identificación de la voz y contraste con el vídeo.</p><label>Palabras del fragmento <input id="podq" placeholder="Ej. cotizaciones"></label><p id="podhits" class="muted"></p>';
  $('#claims').before(locator);
  $('#podq').oninput=()=>{
    const q=fold($('#podq').value).trim().split(/\s+/).filter(x=>x.length>1);
    const hits=q.length?data.podcast.filter(([,words])=>q.every(term=>words.some(w=>w.startsWith(term)))):[];
    $('#podhits').textContent=q.length?hits.length+' coincidencias · '+hits.slice(0,100).map(h=>h[0]).join(' · '):'';
  };
  const draw=()=>{let list=data.auditoria.filter(c=>(!$('#actor').selectedIndex||c.party===$('#actor').value)&&(!$('#area').selectedIndex||c.topic===$('#area').value)&&(!$('#verdict').selectedIndex||c.status===$('#verdict').value)&&fold([c.claim,c.detail,c.topic,partyNames[c.party],c.party].join(' ')).includes(fold($('#query').value)));
    $('#claims').innerHTML='<p class="muted">'+list.length+' fichas en la selección</p><div class="brief-grid">'+list.map(c=>'<article class="card"><div class="meta">'+pill(c.party)+' '+safe(c.topic)+' · <time>'+safe(c.minute)+'</time></div><h3>'+safe(c.claim)+'</h3><span class="verdict '+(c.status==='Incorrecta'?'bad':c.status==='Mayormente verdadera'?'good':c.status==='Necesita contexto'?'warn':'')+'">'+safe(c.status)+'</span><details class="detail-box"><summary>Consultar análisis y fuentes</summary><p>'+safe(c.detail)+'</p>'+sourceLinks(c.refs,data.contrastes.sources)+'<div class="muted">'+safe(partyNames[c.party])+' · '+safe(c.id)+' · Revisado '+c.checked+'</div></details></article>').join('')+'</div>'+(list.length?'':'<p class="empty">Sin fichas en esta selección.</p>');};
  ['query','actor','area','verdict'].forEach(id=>$('#'+id).addEventListener(id==='query'?'input':'change',draw));draw();
}
function methodology(){
  const proposals=data.programas.parties.reduce((n,p)=>n+p.proposals.length,0);
  return '<section class="card"><h2>Qué se ha contrastado</h2>'+table(['Colección','Cobertura editorial'],[['Indicadores',data.all.length+' series. Cada serie indica periodo, unidad, fuente y fecha.'],['Contrastes',data.contrastes.files.length+' análisis para '+data.topics.length+' áreas. Comparativas de la OCDE en sanidad, educación y fiscalidad. El acuerdo entre publicaciones puede proceder de una única fuente.'],['Debate',data.auditoria.length+' fichas seleccionadas. Queda pendiente la atribución y verificación frase a frase del resto de la grabación.'],['Programas','420 páginas indexadas de los cuatro textos. '+proposals+' propuestas con lectura de coste y ejecución. El resto se consulta en su página original.'],['Compromisos',data.compromisos.records.length+' expedientes. Cada resultado indica el alcance formal o material y la evidencia disponible.'],['Territorios','Censo, renta, deuda municipal y selección de indicadores autonómicos. La auditoría local es parcial.'],['Dinero público','80 categorías y subcategorías COFOG; prórrogas y ejecución 2025, contratación, subvenciones y retribuciones por puesto. No es un inventario exhaustivo.'],['Actualización','Consulta directa de Eurostat con caché persistente y conservación del dato anterior en caso de incidencia. Las demás fichas tienen fecha de revisión editorial.']])+'<p>La confianza depende del método y del perímetro. Una norma acredita su contenido jurídico; para la ejecución se exige un hecho posterior. Un medio que reproduce al INE cuenta como interpretación de la misma medición. Las series preliminares conservan las marcas del proveedor. Una promesa carece de veredicto de cumplimiento hasta que se pueden examinar plazo, competencias y resultado.</p></section><section class="card"><h2>Archivos y método</h2><div class="actions"><a href="/descarga.zip" download>Proyecto completo (ZIP)</a>'+[...names,'territorios','renta-municipal','deuda-municipal','indicadores-madrid','cuentas','detalle-gasto','paginas'].map(n=>'<a href="/datos/'+n+'.json" download>'+safe(n)+'.json</a>').join('')+'</div><p class="muted">El ZIP contiene el código y la captura publicada. El JSON histórico puede incorporar consultas posteriores validadas; cada serie incluye fecha y fuente.</p></section><h2 style="margin-top:20px">Inventario de lecturas de contraste</h2><div class="grid">'+Object.values(data.contrastes.sources).map(([n,u,t])=>'<div class="card compact">'+link(u,n)+'<div class="muted">'+safe(t)+'</div></div>').join('')+'</div>';
}
let epoch=0;
async function render(){
  const serial=++epoch;const [requested,query]=location.hash.slice(1).split('?'),page=Object.hasOwn(titles,requested)?requested:'inicio',params=new URLSearchParams(query);
  $('#nav').innerHTML=Object.entries(menu).map(([id,[label,description]])=>'<a '+(group[page]===id?'class="active" aria-current="page"':'')+' href="#'+id+'"><span class="nav-label">'+label+'</span><span class="nav-small">'+description+'</span></a>').join('');
  $('#subnav').innerHTML=subnav(page);
  $('#contextQuestions').innerHTML=suggestions(group[page]||page);
  $('#title').textContent=titles[page];document.title=titles[page]+' · Observatorio España';
  const panel=$('#panel');window.scrollTo(0,0);
  const needed=page==='programas'?['paginas','localizadores']:page==='territorios'?['territorios','renta-municipal','deuda-municipal','indicadores-madrid','paro-municipal','mapa-provincias']:page==='debate'?['podcast']:[];
  if(needed.some(key=>!data[key])){
    panel.innerHTML='<p role="status">Cargando colección…</p>';
    await Promise.all(needed.filter(key=>!data[key]).map(async key=>{data[key]=await readJson(key)}));
    if(serial!==epoch)return;
  }
  switch(page){
    case 'inicio':panel.innerHTML=dashboard(data);break;
    case 'politicas':panel.innerHTML=governmentPanel(data)+hub(page);bindGovernment(panel,data,params);break;
    case 'electoral':panel.innerHTML=hub(page);break;
    case 'cuentas':await Promise.all([data.cuentas?null:readJson('cuentas').then(v=>data.cuentas=v),data.detalleGasto?null:readJson('detalle-gasto').then(v=>data.detalleGasto=v)]);if(serial!==epoch)return;accounts(panel,data,params);panel.insertAdjacentHTML('beforeend','<section class="money-section" id="money-pocket"><div class="sectionhead"><h2>Tu bolsillo</h2></div>'+salary()+'</section>');bindSalary(panel,data.all);break;
    case 'contraste':panel.innerHTML=contrast(params);if($('#lab'))bindTax();break;
    case 'datos':panel.innerHTML=indicators(params);bindIndicators(params);break;
    case 'debate':panel.innerHTML=debate(params);bindDebate();break;
    case 'programas':programs(panel,data,params);break;
    case 'territorios':territories(panel,data,params);break;
    case 'pactos':promises(panel,data,params);break;
    case 'cuaderno':notebook(panel);break;
    case 'metodo':panel.innerHTML=methodology();panel.querySelector('.actions').insertAdjacentHTML('beforeend','<a href="/datos/paro-municipal.json" download>paro-municipal.json</a>');break;
  }
  if($('#topic'))$('#topic').onchange=e=>location.hash=route(page,{tema:e.target.value});
  if($('#globalSearch'))bindSearch(data,$('#globalSearch'),$('#globalResults'));
  if(page==='contraste'){
    const topic=$('#topic').value;panel.querySelector('section.card:last-child')?.remove();panel.querySelector('.filterline a')?.remove();
    const stack=$('#panel .stack');stack.classList.add('brief-grid');
    stack.insertAdjacentHTML('beforebegin',outcomePanel(topic,data.all));
    stack.querySelectorAll('article').forEach(card=>{
      const detail=document.createElement('details');detail.className='detail-box';detail.innerHTML='<summary>Ver contraste, límites y fuentes</summary>';
      const heading=card.querySelector('h3');while(heading&&heading.nextSibling){detail.appendChild(heading.nextSibling)}if(heading)detail.insertBefore(heading,detail.children[1]||null);
      card.appendChild(detail);detail.querySelectorAll('details').forEach(x=>x.open=false);
      const summary=card.querySelector('p');if(summary){const full=summary.textContent;const sentences=full.match(/^.{1,230}?[.!?](?:\s|$)/);summary.textContent=sentences?sentences[0].trim():full.length>190?full.slice(0,190)+'…':full;const p=document.createElement('p');p.textContent=full;detail.insertBefore(p,detail.children[1]||null);}
      const button=document.createElement('button');button.className='button secondary';button.textContent='Ver contexto';button.onclick=()=>{const dlg=document.createElement('dialog');dlg.className='context-dialog';const title=document.createElement('h2');title.textContent=card.querySelector('h2').textContent;const close=document.createElement('button');close.className='button secondary';close.textContent='Cerrar';close.onclick=()=>dlg.close();dlg.append(close,title,...Array.from(detail.children).slice(1).map(n=>n.cloneNode(true)));dlg.querySelectorAll('details').forEach(x=>x.open=true);dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal();};detail.hidden=true;card.append(button);
    });
  }
  if(page==='datos'){
    const selected=data.all.find(s=>s.id===$('#indicator').value);
    $('#figure').insertAdjacentHTML('afterend',livePanel(selected));wireLive(panel,data.all);
    $('#panel .filterline').insertAdjacentHTML('afterend',topicNav(selected.topic,'datos')+'<div class="indicator-choices">'+data.all.filter(s=>s.topic===selected.topic).map(s=>'<a class="'+(s.id===selected.id?'selected':'')+'" href="'+route('datos',{id:s.id})+'"><small>'+safe(s.name)+'</small><strong>'+num(s.values.at(-1))+' <small>'+safe(s.unit)+'</small></strong><small>'+safe(s.labels.at(-1))+'</small></a>').join('')+'</div>');
    const card=$('#panel .card');const desc=card.querySelector('p');if(desc){const details=document.createElement('details');details.innerHTML='<summary>Definición y metodología</summary>';desc.before(details);details.append(desc)}
    const choices=$('.indicator-choices');const more=document.createElement('details');more.innerHTML='<summary>Otros indicadores de '+safe(selected.topic)+'</summary>';choices.before(more);more.append(choices);
  }
  if(page==='datos'){panel.querySelector('.topic-links')?.remove();panel.querySelector('.actions:last-child')?.remove();}
}
function fail(err){$('#panel').innerHTML='<p class="empty">No se ha podido cargar esta colección. <a href="">Volver a intentarlo</a></p>';console.error(err);}
try{
  await Promise.all(names.filter(n=>!['podcast','localizadores'].includes(n)).map(async n=>{data[n]=await readJson(n)}));
  data.all=[...data.historico.series,...data.vivienda.series,...data.calidad.series];
  data.topics=[...new Set(data.contrastes.files.map(f=>f.topic))];
  bindCitizen(data);
  window.addEventListener('hashchange',()=>render().catch(fail));await render();
}catch(error){fail(error)}
