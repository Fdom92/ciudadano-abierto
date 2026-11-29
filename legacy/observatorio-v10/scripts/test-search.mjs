import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {findAnswer,searchNeeds,renderAnswer} from '../web/buscador.js';
const d={};
for(const n of ['historico','vivienda','calidad','contrastes','compromisos','auditoria','programas','territorios','deuda-municipal','paro-municipal','renta-municipal','cuentas','detalle-gasto'])d[n]=JSON.parse(readFileSync(new URL('../web/datos/'+n+'.json',import.meta.url)));
d.all=['historico','vivienda','calidad'].flatMap(n=>d[n].series);d.topics=[...new Set(d.contrastes.files.map(f=>f.topic))];
const cases=[
 ['¿Cuánto cuesta alquilar en Madrid?',r=>r.title.includes('Alquiler declarado')&&r.note.includes('comunidad autónoma')],
 ['¿Cuánto debe mi ayuntamiento de Torrejón de Ardoz?',r=>r.title.includes('Torrejón')&&r.items[0].title==='Deuda viva municipal'],
 ['¿Cuánto se gasta en sanidad?',r=>r.title==='Gasto público · Sanidad'&&r.sources.length===1],
 ['¿Qué ha cumplido Sánchez?',r=>r.title==='Gestión de Sánchez'&&r.items.every(x=>x.kind.startsWith('Compromiso'))],
 ['Fijos discontinuos',r=>r.items.length===2&&r.items.some(x=>x.title.includes('inactividad'))],
 ['¿Cuánto dinero se da a Marruecos?',r=>r.title==='Cooperación con Marruecos'&&r.summary.includes('USD')],
 ['¿Cuántos inmigrantes llegan a España?',r=>r.summary.includes('no el número total de entradas')],
 ['¿Qué propone el PP sobre vivienda?',r=>r.items.length>0&&r.items.every(x=>x.kind==='Propuesta · PP')],
 ['¿Cuánto paro hay en Torrejón de Ardoz?',r=>r.items[0].title==='Paro registrado'],
 ['¿Cuánto debe mi ayuntamiento de Madrid?',r=>r.title.includes('Municipio')],
 ['¿Cuánto debe mi ayuntamiento de Torrejón de Ardoz en 1990?',r=>r.items[0].summary.includes('No hay datos')],
 ['xyzzy',r=>r.title==='Sin respuesta documentada'&&r.items.length===0],
 ['¿Qué ha cumplido Aznar?',r=>r.items.length===0&&r.summary.includes('No hay compromisos')],
 ['contrato de AIG Europe',r=>r.items.some(x=>x.kind.includes('AIG Europe'))],
 ['subvenciones CONFOCOS',r=>r.items.some(x=>x.title==='CONFOCOS')],
 ['¿Mi sueldo cunde menos que antes?',r=>r.title==='Poder adquisitivo'&&r.items[0].title.includes('euros de 2025')],
 ['¿Por qué la cesta de la compra es tan cara?',r=>r.title==='Coste de la vida'&&r.items.some(x=>x.title.includes('alimentos'))],
 ['¿Cuántos años necesito para comprar una casa?',r=>r.title==='Acceso a la vivienda'&&r.items[0].title.includes('años de renta')],
 ['¿Cuántos pisos se han construido?',r=>r.title==='Construcción de vivienda'&&r.items[0].title==='Viviendas terminadas'],
 ['¿Cuánto se tarda en conseguir cita médica?',r=>r.title==='Acceso a la sanidad'&&r.items[0].title.includes('lista de espera')],
 ['¿Cuánta gente está sin trabajo?',r=>r.title==='Empleo y desempleo'&&r.items[0].title.includes('paro')],
 ['¿Se pueden pagar las pensiones con las cotizaciones?',r=>r.title==='Pensiones y cotizaciones'&&r.items[0].title.includes('Cotizaciones')],
 ['¿Cuánto debemos como país?',r=>r.title==='Finanzas públicas'&&r.items[0].title.includes('euros')],
 ['¿Cuánto dinero manda España a Marruecos?',r=>r.title==='Cooperación con Marruecos'],
 ['¿Qué deuda tiene el consistorio de Torrejón de Ardoz?',r=>r.items[0].title==='Deuda viva municipal'],
 ['¿Cómo ha cambiado la cesta de la compra entre 2015 y 2025?',r=>r.items[0].summary.includes('2015:')&&r.items[0].summary.includes('2025:')],
 ['¿Cuántos niños nacen?',r=>r.title==='Natalidad'&&r.items[0].title.includes('fecundidad')]
];
for(const [query,check] of cases){const answer=findAnswer(query,d);assert.ok(check(answer),query);assert.ok(renderAnswer(answer).includes('Resultado de búsqueda'));console.log('OK',query);}
assert.ok(searchNeeds('Cuánto debe Torrejón de Ardoz').includes('deuda-municipal'));
assert.ok(searchNeeds('Cuánto dinero se da a Marruecos').includes('detalle-gasto'));
console.log(cases.length+' consultas verificadas');
