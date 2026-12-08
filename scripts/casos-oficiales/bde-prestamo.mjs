/**
 * Casos oficiales de Mi Hipoteca: consulta los simuladores del Portal del Cliente Bancario del Banco de España y guarda
 * entradas y resultados en docs/fuentes/casos-oficiales/bde-prestamo.json. No lo ejecutan los tests: sirve para rehacer los casos.
 *
 * Uso: node scripts/casos-oficiales/bde-prestamo.mjs
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const SALIDA = join(import.meta.dirname, '../../docs/fuentes/casos-oficiales/bde-prestamo.json');
const CUOTA = 'https://app.bde.es/asb_spa/#/es/cuota/form';
const AMORTIZACION = 'https://app.bde.es/asb_spa/#/es/amortizacion/form';

/** Casos de cuota: capital, tipo (%), años y, si es mixta, tipo posterior y año del cambio. */
const CASOS_CUOTA = [
  { id: 'A', capital: 150000, tipo: 3, anios: 30 },
  { id: 'B', capital: 200000, tipo: 2.5, anios: 25 },
  // C0: el tramo fijo de C sin cambio de tipo (el simulador redondea cada fila al céntimo solo sin tipo posterior).
  { id: 'C0', capital: 180000, tipo: 2, anios: 30 },
  { id: 'C', capital: 180000, tipo: 2, anios: 30, tipoPosterior: 3.5, anioCambio: 5 },
];
const MES_ANTICIPADA = 24;
const IMPORTE_ANTICIPADA = 10000;
const FILAS = [1, 12, 24, 48, 49, 60, 61];

const hoy = new Date().toISOString().slice(0, 10);

async function abrir(b, url) {
  const p = await b.newPage({ viewport: { width: 1300, height: 1600 } });
  await p.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
  await p.getByText('Rechazar', { exact: true }).first().click().catch(() => {});
  await p.waitForTimeout(500);
  return p;
}

/** Los campos numéricos son p-inputnumber: hay que escribir con el teclado para que el formulario los recoja. */
async function escribir(el, valor) {
  await el.click();
  await el.press('Control+A');
  await el.press('Backspace');
  // Formato del navegador sin configuración regional: punto decimal.
  await el.type(String(valor), { delay: 20 });
  await el.press('Tab');
}

async function calcular(p) {
  const respuesta = p.waitForResponse((r) => r.url().includes('.action') && r.request().method() === 'POST', { timeout: 60000 });
  await p.getByText('Calcular', { exact: true }).first().click();
  const r = await respuesta;
  return { peticion: JSON.parse(r.request().postData() ?? '{}'), respuesta: await r.json() };
}

const resumen = (detalle) => {
  const ultima = detalle.at(-1);
  return Object.fromEntries([...FILAS.filter((m) => m <= detalle.length), ultima.numMes].map((m) => [m, detalle[m - 1]]));
};

// Si el Playwright del proyecto no encuentra su navegador, se usa el Chromium del sistema (variable CHROMIUM o /opt/pw-browsers/chromium).
const b = await chromium.launch().catch(() => chromium.launch({ executablePath: process.env.CHROMIUM ?? '/opt/pw-browsers/chromium' }));
const casos = [];
for (const c of CASOS_CUOTA) {
  const p = await abrir(b, CUOTA);
  const campos = await p.$$('input.p-inputnumber-input');
  await escribir(campos[0], c.capital);
  await escribir(campos[1], c.tipo);
  await escribir(campos[2], c.anios);
  if (c.tipoPosterior !== undefined) {
    await p.locator('.p-checkbox').first().click();
    await p.waitForTimeout(300);
    const todos = await p.$$('input.p-inputnumber-input');
    await escribir(todos[3], c.tipoPosterior);
    await escribir(todos[4], c.anioCambio);
  }
  const { peticion, respuesta: r } = await calcular(p);
  casos.push({
    id: c.id,
    simulador: CUOTA,
    entrada: peticion,
    cuota: r.importeCuota,
    cuotaPosterior: r.importeCuotaPosterior,
    intereses: r.intereses,
    interesesPosterior: r.interesesPosterior,
    total: r.total,
    meses: r.detalle.length,
    filas: resumen(r.detalle),
  });
  await p.close();
}

// Amortización anticipada sobre el caso A, tras la cuota del mes MES_ANTICIPADA.
const a = casos.find((c) => c.id === 'A');
const pendiente = Math.round(a.filas[MES_ANTICIPADA].capitalPendiente * 100) / 100;
const p = await abrir(b, AMORTIZACION);
const campos = await p.$$('input.p-inputnumber-input');
await escribir(campos[0], pendiente);
await escribir(campos[1], 3);
await escribir(campos[2], 30 - MES_ANTICIPADA / 12);
await escribir(campos[3], IMPORTE_ANTICIPADA);
const { peticion, respuesta } = await calcular(p);
casos.push({ id: 'D-E', simulador: AMORTIZACION, sobre: 'A', mes: MES_ANTICIPADA, entrada: peticion, respuesta });
await b.close();

writeFileSync(
  SALIDA,
  JSON.stringify(
    {
      fuente: 'Banco de España, Portal del Cliente Bancario: simuladores «Cuota a pagar en un préstamo» y «Amortización parcial anticipada»',
      url: 'https://clientebancario.bde.es/pcb/es/menu-horizontal/podemosayudarte/simuladores/',
      consultado: hoy,
      casos,
    },
    null,
    2,
  ) + '\n',
);
console.log(`Guardado ${SALIDA}: ${casos.length} casos.`);
