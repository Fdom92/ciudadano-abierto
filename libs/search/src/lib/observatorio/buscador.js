// Portado sin cambios de lógica desde la V10 original (historial de git), web/buscador.js (V10). Tipos en buscador.d.ts.
/* eslint-disable */
import {fold,safe,num,link,route,readJson} from './interfaz.js';
import {semanticIntent,expandQuery} from './intenciones.js';

const norm=s=>fold(s).replace(/[^a-z0-9]+/g,' ').trim();
const has=(q,s)=>(' '+q+' ').includes(' '+norm(s)+' ');
const stop=new Set('que quien quienes cual cuales como cuando donde cuanto cuantos cuanta cuantas cuesta cuestan se ha han hay hace haber hecho tengo puedo quiero saber ver realmente verdad antes ahora espana españa el la los las de del a al en por para con un una unos unas y o mi mis su sus es son fue fueron esta este esto mas menos dar da llega llegan sobre desde hasta año anos anos'.split(' '));
const aliases={inmigrantes:'migracion',inmigrante:'migracion',inmigracion:'migracion',migratorio:'migracion',migrantes:'migracion',alquilar:'alquiler',alquilado:'alquiler',alquileres:'alquiler',nomina:'salario',sueldo:'salario',sueldos:'salario',salarios:'salario',desempleo:'paro',desempleados:'paro',parados:'paro',viviendas:'vivienda',pisos:'vivienda',pensionistas:'pensiones',pension:'pensiones',hospitales:'sanidad',sanitario:'sanidad',sanitaria:'sanidad',gasta:'gasto',gastan:'gasto',gastado:'gasto',ayudas:'subvenciones',subvencion:'subvenciones',contrato:'contratos',promete:'propuesta',propuestas:'propuesta',promesas:'compromisos',promesa:'compromisos'};
const terms=s=>[...new Set(norm(s).split(' ').filter(w=>w&&!stop.has(w)).map(w=>aliases[w]||w))];
const partyAliases={PSOE:['psoe','pedro sanchez','sanchez'],PP:['pp','partido popular','feijoo','alberto nunez feijoo'],Vox:['vox','abascal'],'Frente Amplio':['frente amplio','ada colau']};
const governments={Aznar:[],Zapatero:[6],Rajoy:[1,5,10],Sánchez:[0,2,3,4,7,8,9]};
const governmentNames=Object.keys(governments);
const action=(label,attrs)=>({label,attrs});
const internal=(label,page,params={})=>({label,href:route(page,params)});
const doc=(url,label='Fuente original')=>({url,label});
const seriesItem=(s,year)=>{const i=year?s.labels.findLastIndex((l,j)=>String(l).startsWith(year)&&Number.isFinite(s.values[j])):s.values.findLastIndex(Number.isFinite);return {title:s.name,kind:'Indicador',summary:i<0?'No hay un dato disponible para el año solicitado.':num(s.values[i])+' '+s.unit+' · '+s.labels[i],note:s.note,actions:[action('Ver gráfica y datos exactos',{'data-citizen-series':s.id}),internal('Abrir ficha','datos',{id:s.id})],sources:[doc(s.sourceUrl,s.sourceLabel||'Fuente original')]};};
const promiseItem=(r,i)=>({title:r.title,kind:'Compromiso · '+r.status,summary:r.result,note:r.territory+' · '+r.party,actions:[action('Ver pruebas fechadas',{'data-promise':i})]});
const proposalItem=(p,x,i,j)=>({title:x.title,kind:'Propuesta · '+p.party,summary:x.evidence,note:x.topic+' · '+x.reference,actions:[action('Viabilidad y coste',{'data-proposal-party':i,'data-proposal-index':j}),internal('Ver programa','programas',{tema:x.topic,partido:p.party})],sources:[doc(x.source||p.url,'Propuesta original')]});
const result=(title,summary,items=[],note='',actions=[],sources=[])=>({title,summary,items,note,actions,sources});
// Accept one missing, extra or wrong letter in long words. Exact matches outrank typos.
function near(a,b){if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1)return false;let i=0,j=0,errors=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++errors>1)return false;if(a.length>=b.length)i++;if(b.length>=a.length)j++;}return errors+a.length-i+b.length-j<=1;}
const matches=(query,text)=>{const t=new Set(terms(text));return query.reduce((n,w)=>n+(t.has(w)?1:0),0)};
const approximate=(query,text)=>{const t=terms(text);return query.reduce((n,w)=>n+(t.includes(w)?1:t.some(v=>near(w,v))?.65:0),0)};
const latest=(obj,year)=>{const entries=Object.entries(obj||{}).sort(([a],[b])=>a.localeCompare(b));return year?entries.find(([y])=>y===year):entries.at(-1)};
const yearText=(q)=>q.match(/\b(?:19|20)\d{2}\b/)?.[0];
function territoryMatches(q,records=[]){
  const hits=records.filter(r=>r.key!=='ES'&&norm(r.name).length>=3&&has(q,r.name)).sort((a,b)=>norm(b.name).length-norm(a.name).length);
  if(!hits.length)return [];
  const len=norm(hits[0].name).length;let top=hits.filter(r=>norm(r.name).length===len);
  if(/\b(ayuntamiento|municipio|alcalde|municipal)\b/.test(q))top=top.filter(r=>r.key.startsWith('MU-'));
  if(/\bprovincia\b/.test(q))top=top.filter(r=>r.key.startsWith('PR-'));
  return top;
}
export function searchNeeds(query){
  const q=expandQuery(norm(query));
  const local=/\b(municipio|municipal|ayuntamiento|alcalde|deuda|debe|renta|paro|desempleo|habitantes|poblacion|territorio|provincia|ciudad|pueblo)\b/.test(q);
  const money=/\b(gasto|gasta|gastar|dinero|impuestos|presupuesto|cooperacion|ayuda|ayudas|subvenciones|subvencion|contrato|contratos|adjudicacion|adjudicado|marruecos|asesores|altos cargos)\b/.test(q);
  return [...(local?['territorios','deuda-municipal','renta-municipal','paro-municipal']:[]),...(money?['cuentas','detalle-gasto']:[])];
}
export function findAnswer(query,d){
  const original=norm(query),q=expandQuery(original),words=terms(q),years=[...new Set(q.match(/\b(?:19|20)\d{2}\b/g)||[])],year=years.length===1?years[0]:undefined,tokens=words.filter(w=>!years.includes(w));
  if(!q||!tokens.length)return null;
  const parties=d.programas.parties.map((p,i)=>({p,i})).filter(({p})=>(partyAliases[p.party]||[p.party]).some(a=>has(q,a)));
  const gov=governmentNames.find(n=>has(q,n));
  const topic=d.topics.find(t=>has(q,t))||(tokens.includes('migracion')?'Inmigración':tokens.includes('alquiler')?'Vivienda':tokens.includes('sanidad')?'Sanidad':tokens.includes('paro')?'Empleo':null);
  const isProposal=/\b(propon[a-z]*|propuesta[s]?|programa[s]?|promete[n]?|electoral|elecciones)\b/.test(q);
  const isPromise=/\b(cumpl[a-z]*|incumpl[a-z]*|compromiso[s]?|promesa[s]?)\b/.test(q);
  if(isProposal){
    const selected=parties.length?parties:d.programas.parties.map((p,i)=>({p,i}));
    const items=selected.flatMap(({p,i})=>p.proposals.map((x,j)=>({x,j})).filter(({x})=>!topic||x.topic===topic).map(({x,j})=>proposalItem(p,x,i,j)));
    if(!topic){const meaningful=tokens.filter(w=>!selected.some(({p})=>terms(p.party+' '+p.actor).includes(w))&&!['propuesta','programa','programas','electoral','elecciones','proponer','propone'].includes(w));if(meaningful.length){const ranked=items.map(x=>[x,matches(meaningful,x.title+' '+x.summary)]).filter(([,n])=>n).sort((a,b)=>b[1]-a[1]);return result('Propuestas electorales',ranked.length?'Estas son las medidas analizadas que coinciden con tu consulta.':'No hay una medida analizada que coincida con esta consulta.',ranked.slice(0,10).map(([x])=>x),'La colección de medidas es parcial. Consulta los textos completos.',[internal('Buscar en programas completos','programas',parties.length===1?{partido:parties[0].p.party}:{})]);}}
    return result('Propuestas'+(parties.length?' de '+parties.map(({p})=>p.party).join(' y '):' electorales')+(topic?' · '+topic:''),items.length+' medidas analizadas en esta selección.',items.slice(0,12),'Son propuestas, no resultados ni garantías de ejecución.',[internal('Comparar programas','programas',{...(topic?{tema:topic}:{}),...(parties.length===1?{partido:parties[0].p.party}:{})})]);
  }
  if(gov&&(isPromise||/\bgobierno\b/.test(q))){
    const items=governments[gov].map(i=>[d.compromisos.records[i],i]).filter(([r])=>!topic||r.topic===topic).map(([r,i])=>promiseItem(r,i));
    const done=items.filter(x=>x.kind==='Compromiso · Cumplido').length;
    return result('Gestión de '+gov,items.length?done+' compromisos cumplidos de '+items.length+' expedientes documentados en esta selección.':'No hay compromisos auditados en esta selección.',items,'La muestra no representa todas las promesas ni permite calcular una tasa global de cumplimiento.',[internal('Explorar la presidencia','politicas',{gobierno:gov})]);
  }
  const places=territoryMatches(q,d.territorios);
  const localMetric=/\b(deuda|debe|renta|paro|desempleo|habitantes|poblacion|municipio|ayuntamiento|alcalde|municipal)\b/.test(q);
  if(localMetric&&(places.length||/\b(ayuntamiento|municipio|municipal|alcalde)\b/.test(q))){
    if(places.length!==1)return result('Selecciona un territorio',places.length?'Hay varios ámbitos con ese nombre. Elige cuál quieres consultar.':'No he podido identificar el municipio. Busca por el nombre completo o el código INE.',places.map(r=>({title:r.name+' · '+r.level,kind:'Territorio',actions:[internal('Abrir territorio','territorios',{id:r.key})]})),'No sustituimos datos municipales por medias nacionales.',[internal('Buscar territorio','territorios')]);
    const r=places[0],open=internal('Ver evolución y fuentes','territorios',{id:r.key}),items=[];
    const add=(title,entry,format,source,detail)=>items.push({title,kind:'Territorio · '+r.name,summary:entry?format(entry):'No hay datos publicados en esta colección'+(year?' para '+year:'')+'.',note:detail,actions:[open],sources:entry&&source?[doc(source(entry[0]))]:[]});
    if(/\b(deuda|debe)\b/.test(q)){const a=d['deuda-municipal'];add('Deuda viva municipal',latest(a?.values[r.key],year),([y,v])=>num(v/1e6)+' M€ · 31/12/'+y,y=>a.sources[y],'Saldo financiero de los ayuntamientos; no incluye toda la deuda de otras administraciones.');}
    else if(/\b(paro|desempleo|parados)\b/.test(q)){const a=d['paro-municipal'];add('Paro registrado',latest(a?.values[r.key],year),([y,v])=>(v==='<5'?'Menos de 5':num(v,0))+' personas · octubre de '+y,y=>a.sources[y],'SEPE; no equivale a la tasa de paro EPA.');}
    else if(/\b(renta|ingresos)\b/.test(q))add('Renta neta por habitante',latest(d['renta-municipal']?.[r.key.replace(/^MU-/,'')],year),([y,v])=>num(v,0)+' € anuales · '+y,()=> 'https://www.ine.es/experimental/atlas/experimental_atlas.htm/','Media municipal después de impuestos y transferencias.');
    else if(isPromise){d.compromisos.records.forEach((p,i)=>{if(norm(p.territory).startsWith(norm(r.name)))items.push(promiseItem(p,i));});}
    else add('Población residente',latest(r.population,year),([y,v])=>num(v,0)+' personas · 1 de enero de '+y,()=> 'https://www.ine.es/dynt3/inebase/es/index.htm?padre=11555','Censo anual.');
    return result(r.name+' · '+r.level,items[0]?.summary||'No hay compromisos específicos auditados en este territorio.',items,'Consulta los datos y sus límites en la ficha territorial.',[open]);
  }
  const cash=d['detalle-gasto'],accounts=d.cuentas;
  const recipient=cash?.cooperation.rows.find(([n])=>has(q,n));
  if(recipient&&(tokens.includes('dinero')||/\b(cooperacion|ayuda|ayudas|da|envia|recibe)\b/.test(q))){
    return result('Cooperación con '+recipient[0],num(recipient[1],1)+' millones de USD en desembolsos brutos bilaterales aproximados · 2024.',[],'Lectura aproximada de la gráfica OCDE; no representa toda la ayuda, ni la financiación multilateral o todos los pagos al país.',[internal('Consultar cooperación internacional','cuentas',{detalle:'cooperacion'})],[doc(cash.cooperation.source,'OCDE · perfil de España')]);
  }
  if(accounts&&tokens.includes('gasto')){
    const categories=accounts.series.filter(s=>s.id!=='TOTAL').map(s=>[s,matches(tokens.filter(x=>x!=='gasto'),s.name)]).filter(([,n])=>n).sort((a,b)=>b[1]-a[1]);
    const s=categories[0]?.[0]||(!tokens.filter(x=>x!=='gasto'&&x!=='publico'&&x!=='dinero').length?accounts.series.find(s=>s.id==='TOTAL'):null);
    if(s){const i=year?accounts.labels.indexOf(year):s.values.findLastIndex(Number.isFinite);return result('Gasto público · '+s.name,Number.isFinite(s.values[i])?num(s.values[i],0)+' M€ · '+accounts.labels[i]:'No hay dato de gasto disponible para ese año.',[],'Gasto consolidado de las administraciones públicas, millones de euros corrientes. No equivale a los pagos de un ministerio.',[internal('Ver partida y evolución','cuentas',{partida:s.id})],[doc(accounts.sourceUrl,'Eurostat COFOG')]);}
  }
  if(cash){
    const moneyItems=[];
    for(const group of cash.grantGroups||[])for(const [name,purpose,amount] of group.rows){const n=matches(tokens.filter(w=>!['subvenciones','dinero','gasto'].includes(w)),name+' '+purpose);if(n)moneyItems.push({rank:n,title:name,kind:'Subvención regulada',summary:num(amount,0)+' € · '+purpose,note:'Límite autorizado por la norma; no acredita pago efectivo.',sources:[doc(group.source,'Norma BOE')],actions:[internal('Consultar subvenciones','cuentas',{detalle:'subvenciones'})]});}
    for(const [y,organ,company,purpose,amount,url] of cash.contracts.examples||[]){const n=matches(tokens.filter(w=>!['contratos','dinero','gasto'].includes(w)),organ+' '+company+' '+purpose);if(n)moneyItems.push({rank:n,title:purpose,kind:'Contrato · '+company,summary:num(amount,2)+' € · '+y,note:organ+' · expediente de ejemplo',sources:[doc(url,'Expediente')],actions:[internal('Consultar contratos','cuentas',{detalle:'contratos'})]});}
    const explicit=/\b(subvencion[a-z]*|contrato[s]?|adjudic[a-z]*|beneficiario[s]?)\b/.test(q);
    if(explicit&&moneyItems.length)return result('Expedientes de dinero público','Coincidencias documentadas en la colección de ejemplos.',moneyItems.sort((a,b)=>b.rank-a.rank).slice(0,10),'No es un registro exhaustivo. Un importe regulado o adjudicado no equivale a dinero pagado.');
    if(explicit)return result('Dinero público','No hay un expediente concreto que coincida con esta consulta.',[],'La selección publicada no es exhaustiva.',[internal('Consultar detalle del dinero','cuentas')]);
  }
  if(tokens.includes('migracion')){
    const s=d.all.find(s=>s.id==='saldo-migratorio');
    return result('Migración en España','La serie disponible mide el saldo migratorio neto por 1.000 habitantes, no el número total de entradas.',s?[seriesItem(s,year)]:[],'No se puede deducir el número de inmigrantes que llegan a partir del saldo neto. Para entradas brutas hace falta la estadística correspondiente.',[internal('Análisis de inmigración','contraste',{tema:'Inmigración'})]);
  }
  if(has(q,'fijos discontinuos')||has(q,'fijo discontinuo')){
    const items=d.all.filter(s=>['fd-actividad','fd-inactividad'].includes(s.id)).map(s=>seriesItem(s,year));
    return result('Fijos discontinuos', 'Consulta por separado las estimaciones de actividad e inactividad.',items,'Estimaciones con fuentes y definiciones distintas del paro registrado; no deben sumarse automáticamente a la tasa EPA.',[internal('Consultar análisis de empleo','contraste',{tema:'Empleo'})]);
  }
  const specific= tokens.includes('alquiler')&&[['madrid','serpavi-madrid'],['cataluna','serpavi-cataluna'],['extremadura','serpavi-extremadura']].find(([n])=>has(q,n));
  if(specific){const s=d.all.find(s=>s.id===specific[1]);return result(s.name,seriesItem(s,year).summary,[seriesItem(s,year)],'Es el alquiler declarado por m² en la comunidad autónoma, no el precio de anuncios actuales ni una estimación municipal.');}
  const intent=semanticIntent(original);
  if(intent){
    const [title,,ids]=intent;
    const items=ids.map(id=>d.all.find(s=>s.id===id)).filter(Boolean).map(s=>{
      if(years.length<2)return seriesItem(s,year);
      const a=seriesItem(s,years[0]),b=seriesItem(s,years.at(-1));
      return {...a,summary:years[0]+': '+a.summary+' | '+years.at(-1)+': '+b.summary};
    });
    if(items.length)return result(title,'Indicadores oficiales relacionados con tu pregunta.',items,'Seleccionados por el significado de la consulta. Comprueba las definiciones, los periodos y las fuentes; la evolución no demuestra causalidad por sí sola.');
  }
  const candidates=[];
  for(const s of d.all){const n=approximate(tokens,s.name+' '+s.topic);if(n)candidates.push([n*3+approximate(tokens,s.name),seriesItem(s,year)]);}
  d.contrastes.files.forEach((f,i)=>{const n=matches(tokens,f.title+' '+f.topic);if(n)candidates.push([n*3,{title:f.title,kind:'Análisis',summary:f.finding,actions:[action('Ver contexto y fuentes',{'data-analysis':i})]}]);});
  d.compromisos.records.forEach((r,i)=>{const n=matches(tokens,r.title+' '+r.territory+' '+r.topic+' '+r.party);if(n)candidates.push([n*3,promiseItem(r,i)]);});
  d.auditoria.forEach((f,i)=>{const n=matches(tokens,f.claim+' '+f.party+' '+f.topic);if(n)candidates.push([n*3,{title:f.claim,kind:'Verificación · '+f.status,summary:f.detail,actions:[action('Ver contraste y fuentes',{'data-claim':i})]}]);});
  d.programas.parties.forEach((p,i)=>p.proposals.forEach((x,j)=>{const n=matches(tokens,x.title+' '+x.topic+' '+p.party);if(n)candidates.push([n*3,proposalItem(p,x,i,j)]);}));
  candidates.sort((a,b)=>b[0]-a[0]);
  if(!candidates.length)return result('Sin respuesta documentada','No hay coincidencias suficientes en las colecciones del Observatorio.',[],'Prueba con un indicador, una medida concreta o el nombre de un territorio. No inventamos respuestas.');
  const best=candidates[0][0],items=candidates.filter(([n])=>n>=Math.min(best,Math.max(3,best-3))).slice(0,8).map(([,x])=>x);
  return result('Resultados relacionados',items[0].title+(items[0].summary?' · '+items[0].summary:''),items,'Coincidencias con la información disponible; comprueba el periodo, la definición y la fuente.');
}
const buttons=actions=>(actions||[]).map(a=>a.href?'<a class="button secondary" href="'+safe(a.href)+'">'+safe(a.label)+'</a>':'<button class="button secondary" '+Object.entries(a.attrs).map(([k,v])=>k+'="'+safe(v)+'"').join(' ')+'>'+safe(a.label)+'</button>').join('');
const sources=items=>(items||[]).map(s=>link(s.url,s.label)).join(' ');
export function renderAnswer(r){
  if(!r)return '';
  return '<section class="card search-answer"><span class="over">Resultado de búsqueda</span><h2>'+safe(r.title)+'</h2><p class="answer-lead">'+safe(r.summary)+'</p>'+(r.note?'<p class="muted">'+safe(r.note)+'</p>':'')+'<div class="search-actions">'+buttons(r.actions)+sources(r.sources)+'</div>'+r.items.map(x=>'<article class="search-hit"><span class="over">'+safe(x.kind)+'</span><h3>'+safe(x.title)+'</h3>'+(x.summary?'<p>'+safe(x.summary)+'</p>':'')+(x.note?'<p class="muted">'+safe(x.note)+'</p>':'')+'<div class="search-actions">'+buttons(x.actions)+sources(x.sources)+'</div></article>').join('')+'</section>';
}
export function bindSearch(data,input,results){
  let generation=0,timer;const pending=new Map();
  const refresh=async()=>{const id=++generation,q=input.value.trim();if(!q){results.innerHTML='';return;}const missing=searchNeeds(q).filter(k=>!data[k]);if(missing.length){results.innerHTML='<p role="status">Buscando en las colecciones…</p>';await Promise.allSettled(missing.map(k=>{if(!pending.has(k))pending.set(k,readJson(k).then(v=>{data[k]=v}).finally(()=>pending.delete(k)));return pending.get(k);}));}if(id!==generation||q!==input.value.trim())return;results.innerHTML=renderAnswer(findAnswer(q,data));};
  input.oninput=()=>{clearTimeout(timer);generation++;if(!input.value.trim()){results.innerHTML='';return;}timer=setTimeout(refresh,180);};
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();clearTimeout(timer);refresh();}});
}
