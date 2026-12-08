import type { AnalysisDefinition } from '@ca/analysis';
import { calcularNomina, EJERCICIO, parametrosCotizacion, parametrosRetencion, referenciaFuente, ResultadoNomina } from '@ca/calculators';
import { formatEur, formatNumber } from '@ca/utilities';
import { D, nivelPrecios } from './comun';

/** Año con el que se compara: el último con cifras de retención y cotización verificadas en el BOE, además de las vigentes. */
export const ANIO_ANTERIOR = 2019;
/** Salarios brutos anuales de ese año que se comparan. */
export const BRUTOS = [15000, 20000, 25000, 30000, 40000, 50000, 60000];

const persona = { pagas: 14, duracion: 'indefinido', anioNacimiento: 1985, situacionFamiliar: 3 } as const;
const fuentes = [parametrosRetencion(ANIO_ANTERIOR), parametrosCotizacion(ANIO_ANTERIOR), parametrosRetencion(), parametrosCotizacion()]
  .map((p) => referenciaFuente(p.fuente))
  .map((r) => ({ label: r.label, url: r.url ?? '' }));

export interface FilaSalarioReal {
  bruto: number;
  /** El mismo salario en euros del último año con IPCA. */
  equivalente: number;
  antes: ResultadoNomina;
  ahora: ResultadoNomina;
  /** Descuentos (cotizaciones + retención) sobre el bruto, en %. */
  descuentosAntes: number;
  descuentosAhora: number;
  /** Neto de entonces pasado a euros del último año con IPCA. */
  netoAntesReal: number;
}

/** Compara cada salario de `ANIO_ANTERIOR` con el mismo salario real hoy; null si falta la inflación de algún año. */
export function salarioReal(d: D): { hasta: string; factor: number; filas: FilaSalarioReal[] } | null {
  const n = nivelPrecios(d);
  const hasta = [...n.keys()].sort().at(-1);
  const a = n.get(String(ANIO_ANTERIOR));
  if (!hasta || !a || hasta <= String(ANIO_ANTERIOR)) return null;
  const factor = (n.get(hasta) as number) / a;
  const filas = BRUTOS.map((bruto) => {
    const antes = calcularNomina({ ...persona, brutoAnual: bruto }, ANIO_ANTERIOR);
    const equivalente = Math.round(bruto * factor);
    const ahora = calcularNomina({ ...persona, brutoAnual: equivalente });
    const pct = (r: ResultadoNomina) => ((r.cotizacionAnual + r.retencion.importe) / r.brutoAnual) * 100;
    return { bruto, equivalente, antes, ahora, descuentosAntes: pct(antes), descuentosAhora: pct(ahora), netoAntesReal: antes.netoAnual * factor };
  });
  return { hasta, factor, filas };
}

export const irpfSalarioReal: AnalysisDefinition<D> = {
  id: 'irpf-salario-real',
  title: 'IRPF a igual salario real',
  question: '¿Pagamos más impuestos por el mismo salario real?',
  description: `Retención de IRPF y cotizaciones de un mismo salario, descontada la inflación, con las reglas de ${ANIO_ANTERIOR} y con las de hoy.`,
  category: 'Fiscalidad y dinero público',
  datasets: ['historico'],
  keywords: ['irpf', 'progresividad en frio', 'pagamos mas impuestos', 'deflactar irpf', 'presion fiscal salario', 'mismo sueldo real', 'igual salario real'],
  method:
    `Cada salario bruto de ${ANIO_ANTERIOR} se pasa a euros del último año con IPCA anual (Eurostat, tasas medias encadenadas). Al salario de ${ANIO_ANTERIOR} se le aplican ` +
    `la retención de IRPF y las cotizaciones del trabajador de ${ANIO_ANTERIOR}, y al salario equivalente, las vigentes (${EJERCICIO}). Simulación con el algoritmo de retención: ` +
    'persona soltera sin hijos, contrato indefinido, 14 pagas.',
  limitations: [
    `Las cifras vigentes son de ${EJERCICIO}, pero la inflación anual solo llega hasta el último año publicado: si el sueldo de hoy debiera ser algo mayor, pagaría algo más.`,
    'La retención es un pago a cuenta del IRPF y usa la escala estatal y autonómica conjunta del algoritmo; la cuota final de la declaración puede ser distinta y varía por comunidad autónoma.',
    'Solo una situación familiar: con hijos, otros mínimos o discapacidad, el resultado cambia.',
    'Las cotizaciones de 2026 incluyen el mecanismo de equidad intergeneracional, que no existía en 2019 y financia pensiones futuras.',
  ],
  sources: fuentes,
  updated: '2026-12-07',
  status: 'publicado',
  compute: (d) => {
    const r = salarioReal(d);
    if (!r) return null;
    const { hasta, filas } = r;
    const ref = filas.find((f) => f.bruto === 25000) as FilaSalarioReal;
    const dif = ref.descuentosAhora - ref.descuentosAntes;
    const label = (b: number) => formatNumber(b / 1000, 0) + ' mil €';
    const pts = (f: (x: FilaSalarioReal) => number) => filas.map((x) => ({ label: label(x.bruto), value: f(x) }));
    const p1 = (v: number) => formatNumber(v, 1);
    return {
      headline: {
        value: (dif >= 0 ? '+' : '−') + p1(Math.abs(dif)) + ' puntos',
        label: `de descuentos en nómina (IRPF y cotizaciones) para el mismo salario real que ${formatEur(25000, 0)} de ${ANIO_ANTERIOR}`,
        kind: 'simulacion',
      },
      summary:
        `Un salario de ${formatEur(25000, 0)} en ${ANIO_ANTERIOR} equivale a ${formatEur(ref.equivalente, 0)} de ${hasta} descontada la inflación. ` +
        `Con las reglas de ${ANIO_ANTERIOR}, la nómina descontaba el ${p1(ref.descuentosAntes)} % en IRPF y cotizaciones; con las de ${EJERCICIO}, el ${p1(ref.descuentosAhora)} %. ` +
        `El neto pasa de ${formatEur(ref.netoAntesReal, 0)} (en euros de ${hasta}) a ${formatEur(ref.ahora.netoAnual, 0)}.`,
      charts: [
        {
          type: 'lineas',
          title: `Descuentos en nómina del mismo salario real: reglas de ${ANIO_ANTERIOR} y de ${EJERCICIO}`,
          unit: `% del salario bruto, según el bruto de ${ANIO_ANTERIOR} · simulación con parámetros verificados en el BOE`,
          includeZero: true,
          series: [
            { name: `Reglas de ${ANIO_ANTERIOR}`, points: pts((x) => x.descuentosAntes), kind: 'simulacion', unit: '%' },
            { name: `Reglas de ${EJERCICIO}`, points: pts((x) => x.descuentosAhora), kind: 'simulacion', unit: '%' },
          ],
        },
      ],
      contrasts: [
        {
          title: 'Detalle por salario',
          columns: [
            `Bruto ${ANIO_ANTERIOR}`,
            `Equivalente en ${hasta}`,
            `Descuentos ${ANIO_ANTERIOR}`,
            `Descuentos ${EJERCICIO}`,
            `Neto ${ANIO_ANTERIOR} en € de ${hasta}`,
            `Neto ${EJERCICIO}`,
          ],
          rows: filas.map((x) => ({
            label: formatEur(x.bruto, 0),
            values: [
              formatEur(x.equivalente, 0),
              p1(x.descuentosAntes) + ' %',
              p1(x.descuentosAhora) + ' %',
              formatEur(x.netoAntesReal, 0),
              formatEur(x.ahora.netoAnual, 0),
            ],
          })),
          note: 'Simulación (cálculo propio). Descuentos = cotizaciones del trabajador + retención de IRPF, en % del bruto.',
        },
      ],
      notes: [
        'Si los tramos del IRPF no se actualizan con la inflación, un mismo salario real puede pagar un tipo mayor («progresividad en frío»). Esta simulación muestra el resultado conjunto de todos los cambios de reglas, no separa sus causas.',
        'Entre ambos años cambiaron, entre otros, la reducción por rendimientos del trabajo, los límites exentos de retención y las cotizaciones (MEI y solidaridad).',
      ],
      evidence: [],
      period: hasta,
    };
  },
};
