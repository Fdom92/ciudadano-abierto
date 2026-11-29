import {safe,num,link,table,route} from './interfaz.js';
const comparisons={
  'Sanidad':{
    title:'Acceso, recursos y resultados sanitarios',
    date:'OCDE · Panorama de la salud 2025 (último dato comparable de cada indicador)',
    source:'https://www.oecd.org/es/publications/panorama-de-la-salud-2025_5345f1bd-es/espana_5e12bf13-es.html',
    rows:[['Necesidades médicas no atendidas',1.7,3.4,'%'],['Satisfacción con disponibilidad de atención',62,64,'%'],['Médicos en ejercicio',4.4,3.9,'por 1.000 hab.'],['Enfermeros en ejercicio',5.9,9.2,'por 1.000 hab.'],['Camas hospitalarias',2.9,4.2,'por 1.000 hab.'],['Hospitalizaciones evitables',426,473,'por 100.000 hab.'],['Gasto por persona',5346,5967,'USD PPA']],
    note:'Las medias permiten distinguir recursos de resultados. No toda espera o necesidad está reflejada en una encuesta; la gestión de listas de espera corresponde principalmente a las comunidades autónomas.'
  },
  'Educación':{
    title:'Formación que obtiene la población',
    date:'OCDE · Panorama de la educación 2026, datos 2025',
    source:'https://www.oecd.org/es/publications/education-at-a-glance-2026_c0e523a9-en/espana_3d2922bb-es.html',
    rows:[['Personas de 25–34 años sin segunda etapa de secundaria',25,12,'%'],['Titulación superior (25–64 años)',42,43,'%'],['Segunda etapa secundaria o postsecundaria no superior (25–64)',23,39,'%']],
    note:'La primera proporción era del 34 % en España en 2015. Reducir el abandono escolar no equivale a igualar los niveles de cualificación o aprendizaje. Las cohortes y definiciones de estas medidas son distintas.'
  },
  'Fiscalidad':{
    title:'¿Qué parte del coste del trabajo no llega al bolsillo?',
    date:'OCDE · Taxing Wages 2026, ejercicio 2025',
    source:'https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/04/taxing-wages-2026-country-notes_491a0e97/spain_20d4847c/a9a524da-en.pdf',
    rows:[['Cuña fiscal: soltero sin hijos, salario medio',41.4,35.1,'%']],
    note:'La cuña fiscal española era del 41,1 % en 2024. Incluye IRPF y cotizaciones del trabajador y del empresario, descontando prestaciones familiares, respecto al coste laboral total. No equivale al porcentaje retenido de la nómina ni se aplica al SMI o a cada familia.'
  }
};
export function outcomePanel(topic,all){
  const priority={
    Empleo:['paro-trimestral','horas-efectivas','temporalidad-asalariada','mediana-real'],
    Vivienda:['viv-terminadas','precio-vivienda','sobrecarga-alquiler-mercado','atrasos-vivienda'],
    Sanidad:['gasto-sanidad','espera-medica','camas-hospitalarias','esperanza-vida'],
    Educación:['gasto-educacion','abandono-educativo','educacion-superior-joven','sin-empleo-formacion'],
    Economía:['crecimiento-real','pib-real-habitante','inflacion-armonizada','precios-alimentos']
  }[topic]||[];
  const rank=s=>priority.includes(s.id)?priority.indexOf(s.id):priority.length;
  const series=all.filter(s=>s.topic===topic&&s.values.some(Number.isFinite)).sort((a,b)=>rank(a)-rank(b));
  const compare=comparisons[topic];
  const points=series.map(s=>{const v=s.labels.map((period,i)=>({period,value:s.values[i]})).filter(p=>Number.isFinite(p.value));return {s,last:v.at(-1),previous:v.at(-2)}});
  return '<section class="card section"><div class="sectionhead"><h2>Cómo va este ámbito</h2><span class="muted">Indicadores complementarios</span></div><div class="brief-grid">'+points.slice(0,4).map(({s,last,previous})=>'<a class="card compact linkcard" href="'+route('datos',{id:s.id})+'"><span class="muted">'+safe(s.name)+'</span><div class="metric">'+num(last.value)+' <small>'+safe(s.unit)+'</small></div><small>'+safe(last.period)+(previous?' · anterior: '+num(previous.value)+' ('+safe(previous.period)+')':'')+'</small></a>').join('')+'</div><details><summary>Todos los indicadores y su evolución</summary>'+table(['Indicador','Periodo anterior','Último periodo','Unidad'],points.map(({s,last,previous})=>['<a href="'+route('datos',{id:s.id})+'">'+safe(s.name)+'</a>',previous?num(previous.value)+' · '+safe(previous.period):'Sin dato',num(last.value)+' · '+safe(last.period),safe(s.unit)]))+'<p class="muted">Cada serie tiene su frecuencia y periodo de referencia. No sumamos indicadores ni atribuimos automáticamente variaciones a un gobierno.</p></details>'+(compare?'<details class="detail-box"><summary>'+safe(compare.title)+' · comparativa OCDE</summary><p class="muted">'+safe(compare.date)+'</p>'+table(['Indicador','España','Media OCDE','Unidad'],compare.rows.map(([label,es,oecd,unit])=>[safe(label),num(es),num(oecd),safe(unit)]))+'<p>'+safe(compare.note)+'</p>'+link(compare.source,'Ver informe y definiciones de la OCDE')+'</details>':'')+'</section>';
}
