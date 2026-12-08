/**
 * Casos oficiales de Mi Luz: consulta el simulador de la factura de electricidad de la CNMC y guarda entradas y resultados en
 * docs/fuentes/casos-oficiales/cnmc-factura.json. No lo ejecutan los tests: sirve para rehacer los casos.
 *
 * Se llama a la misma dirección pública que usa la página del simulador (botón «EMPEZAR», contador tradicional) al pulsar
 * «CONTINUAR»: devuelve cada línea de la factura con su importe y su explicación.
 *
 * Uso: node scripts/casos-oficiales/cnmc-factura.mjs
 * (Detrás de un proxy, con Node 22: NODE_USE_ENV_PROXY=1 node scripts/casos-oficiales/cnmc-factura.mjs)
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SALIDA = join(import.meta.dirname, '../../docs/fuentes/casos-oficiales/cnmc-factura.json');
const PAGINA = 'https://comparador.cnmc.gob.es/facturaluz/inicio/';
const API = 'https://comparador.cnmc.gob.es/api/publico/ofertas/pvpc';
const CODIGO_POSTAL = '28001';

/** Consumo de 270 kWh repartido 30/30/40 % entre punta, llano y valle. */
const MEDIO = { punta: 81, llano: 81, valle: 108 };
const CASOS = [
  { id: 'abril', desde: '2026-04-01', hasta: '2026-04-30', potenciaKw: 4.6, ...MEDIO, nota: 'Rebaja del IVA y del impuesto eléctrico' },
  { id: 'julio', desde: '2026-07-01', hasta: '2026-07-31', potenciaKw: 4.6, ...MEDIO, nota: 'Tipos generales' },
  {
    id: 'abril-poco-consumo',
    desde: '2026-04-01',
    hasta: '2026-04-30',
    potenciaKw: 9.9,
    punta: 10,
    llano: 10,
    valle: 10,
    nota: 'Impuesto eléctrico al 0,5 % por encima del mínimo de 1 €/MWh',
  },
  { id: 'abril-12kw', desde: '2026-04-01', hasta: '2026-04-30', potenciaKw: 12, ...MEDIO, nota: 'Más de 10 kW: IVA general, impuesto rebajado' },
  {
    id: 'abril-10kw-antes-del-30',
    desde: '2026-04-01',
    hasta: '2026-04-15',
    potenciaKw: 10,
    ...MEDIO,
    nota: '10 kW exactos antes del 30/04/2026 (el art. 42.a original pedía «inferior a 10 kW»)',
  },
  { id: 'agosto', desde: '2026-08-01', hasta: '2026-08-31', potenciaKw: 4.6, ...MEDIO, nota: 'Mes condicionado al IPC de junio' },
  { id: 'noviembre', desde: '2026-11-01', hasta: '2026-11-30', potenciaKw: 4.6, ...MEDIO, nota: 'Mes condicionado al IPC de septiembre' },
];

const ms = (iso) => Date.parse(`${iso}T00:00:00Z`);
const texto = (html) => (html ?? '').replace(/<br \/>/g, '\n').replace(/<[^>]+>/g, '').trim();

async function consultar(c) {
  const q = new URLSearchParams({
    tipoContador: 'T',
    periodoFacturacion: `${c.desde},${c.hasta}`,
    codigoPostal: CODIGO_POSTAL,
    bonoSocial: 'false',
    tipoConsumidor: '1',
    categoria: '1',
    contador: '1',
    potenciaPrimeraFranja: String(c.potenciaKw),
    potenciaSegundaFranja: String(c.potenciaKw),
    consumo1: String(c.punta),
    consumo2: String(c.llano),
    consumo3: String(c.valle),
    vivienda: 'false',
    tarifa: '4',
    calculoAntiguo: 'false',
    autoconsumo: 'false',
    perfilConsumo: '13',
    fechaInicio: c.desde,
    fechaFin: c.hasta,
    potenciaAutoconsumo: '3.5',
    inicioPFacturacion: String(ms(c.desde)),
    finPFacturacion: String(ms(c.hasta)),
  });
  const r = await fetch(`${API}?${q}`);
  if (!r.ok) throw new Error(`${c.id}: HTTP ${r.status}`);
  const lineas = (await r.json()).resultadoPVPC.map((l) => ({ concepto: texto(l.cabecera), importe: l.valor, explicacion: texto(l.explicacion) }));
  const dias = Number(/(\d+) días/.exec(lineas.find((l) => l.concepto.startsWith('Días facturables'))?.concepto ?? '')?.[1]);
  const importe = (concepto) => lineas.find((l) => l.concepto === concepto)?.importe;
  const tipo = (concepto) => {
    const e = lineas.find((l) => l.concepto === concepto)?.explicacion ?? '';
    const m = /^([\d,]+) ?%/.exec(e);
    return m ? Number(m[1].replace(',', '.')) : null;
  };
  return {
    ...c,
    kwh: c.punta + c.llano + c.valle,
    dias,
    terminoFijo: importe('Término Fijo'),
    terminoVariable: importe('Término variable'),
    financiacionBonoSocial: importe('Financiación del bono social'),
    impuestoElectrico: importe('Impuesto eléctrico'),
    /** Tipo que muestra la explicación; null cuando se aplica el mínimo por kWh. */
    impuestoElectricoPct: tipo('Impuesto eléctrico'),
    equipoMedida: importe('Equipo de medida'),
    iva: importe('IVA o equivalente'),
    ivaPct: tipo('IVA o equivalente'),
    total: importe('TOTAL FACTURA'),
    lineas,
  };
}

const casos = [];
for (const c of CASOS) casos.push(await consultar(c));
writeFileSync(
  SALIDA,
  JSON.stringify(
    {
      fuente: 'CNMC, simulador de la factura de electricidad (PVPC, contador tradicional, sin bono social)',
      url: PAGINA,
      api: API,
      codigoPostal: CODIGO_POSTAL,
      consultado: new Date().toISOString().slice(0, 10),
      casos,
    },
    null,
    2,
  ) + '\n',
);
console.log(`Guardados ${casos.length} casos en ${SALIDA}`);
