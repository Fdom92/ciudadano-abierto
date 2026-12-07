import { AnalysisDefinition, change, commonLabels, Point, signedPct } from '@ca/analysis';
import type { Serie } from '../serie';
import { D, deflactarCon, nivelPrecios, pts, serie } from './comun';

/** Medidas de lo que cobran pensionistas y trabajadores, todas en euros corrientes (catálogo de series). */
export const MEDIDAS: { id: string; nombre: string }[] = [
  { id: 'pension-media-1dic', nombre: 'Pensión media (todas las clases)' },
  { id: 'pension-media-jubilacion-1dic', nombre: 'Pensión media de jubilación' },
  { id: 'salario-medio-anual', nombre: 'Salario medio' },
  { id: 'salario-mediano-anual', nombre: 'Salario mediano' },
  { id: 'renta-mediana-65', nombre: 'Renta mediana de 65 años o más' },
  { id: 'renta-mediana-18-64', nombre: 'Renta mediana de 18 a 64 años' },
];
/** Deflactores: toda la cesta y los grupos del IPCA que más pesan en el gasto de los hogares de más edad. */
export const DEFLACTORES: { id: string; nombre: string }[] = [
  { id: 'inflacion-armonizada', nombre: 'IPCA general' },
  { id: 'precios-alimentos', nombre: 'Precios de alimentos' },
  { id: 'ipca-vivienda', nombre: 'Precios de vivienda y energía' },
];
/** Primer año: después de la ruptura de serie de la encuesta de condiciones de vida y primer año de la Encuesta Anual de Estructura Salarial. */
export const DESDE = '2008';

export interface Celda {
  /** Variación real en %, o null si falta algún dato. */
  valor: number | null;
  hasta: string | null;
}

/** Variación real de una medida entre `DESDE` y su último año con dato y con precios de la cesta (como mucho, `tope`). */
export function variacionReal(d: D, s: Serie | undefined, cesta: string, tope?: string): Celda {
  if (!s) return { valor: null, hasta: null };
  const p: Point[] = pts(s);
  const precios = [...nivelPrecios(d, cesta).keys()].map((label) => ({ label, value: 1 }));
  const comunes = commonLabels(p, precios).filter((y) => y >= DESDE && (!tope || y <= tope));
  const hasta = comunes.at(-1);
  if (!hasta || comunes[0] !== DESDE) return { valor: null, hasta: null };
  return { valor: change(deflactarCon(d, p, cesta, hasta), DESDE, hasta), hasta };
}

export const poderAdquisitivoMedidas: AnalysisDefinition<D> = {
  id: 'poder-adquisitivo-medidas',
  title: 'Poder adquisitivo: depende de la medida',
  question: '¿Han ganado poder adquisitivo pensionistas y trabajadores?',
  description:
    'La misma pregunta con seis medidas oficiales de lo que se cobra y tres índices de precios. La respuesta cambia según cuál se use.',
  category: 'Economía y poder adquisitivo',
  featured: true,
  datasets: ['calidad', 'historico'],
  keywords: [
    'poder adquisitivo pensionistas',
    'pensionistas y trabajadores',
    'han ganado poder adquisitivo',
    'depende del indice',
    'salario real',
    'pension real',
    'renta de los mayores',
  ],
  method:
    `Variación entre ${DESDE} y el último año que tienen todas las medidas, descontada la inflación con cada índice: valor del último año / valor de ${DESDE} / ` +
    'subida de precios del periodo − 1 (cálculo propio). La subida de precios se obtiene encadenando las tasas medias anuales del IPCA de Eurostat. ' +
    'Pensiones a 1 de diciembre (Seguridad Social), ganancia anual por trabajador (INE, Encuesta Anual de Estructura Salarial) y renta disponible equivalente (Eurostat, EU-SILC).',
  limitations: [
    'Todas las medidas se comparan hasta el último año común: la Encuesta de Estructura Salarial llega dos años por detrás de las pensiones.',
    'Las pensiones y los salarios son brutos; la renta equivalente es neta de impuestos y cotizaciones y reparte la renta de todo el hogar.',
    'La renta de la encuesta de condiciones de vida de cada año corresponde al año anterior.',
    'Las medias cambian también por quién entra y sale: nuevas pensiones más altas, más empleo a tiempo parcial. No miden lo que le pasa a una misma persona.',
    'Un grupo del IPCA no es la inflación de ningún hogar concreto.',
  ],
  sources: [],
  updated: '2026-12-07',
  status: 'publicado',
  compute: (d) => {
    // Un mismo periodo para todas las celdas: hasta el último año que tienen todas las medidas con todos los índices.
    const ultimos = MEDIDAS.flatMap((m) => DEFLACTORES.map((c) => variacionReal(d, serie(d, m.id), c.id).hasta));
    if (ultimos.some((h) => !h)) return null;
    const hasta = (ultimos as string[]).sort()[0];
    const filas = MEDIDAS.map((m) => ({ ...m, s: serie(d, m.id), celdas: DEFLACTORES.map((c) => variacionReal(d, serie(d, m.id), c.id, hasta)) }));
    const valores = filas.flatMap((f) => f.celdas.map((c) => c.valor)).filter((v): v is number => v !== null);
    const general = filas.filter((f) => f.celdas[0].valor !== null);
    if (valores.length < 4 || !general.length) return null;
    const min = Math.min(...valores);
    const max = Math.max(...valores);
    return {
      headline: {
        value: `${signedPct(min)} a ${signedPct(max)}`,
        label: `de variación real entre ${DESDE} y ${hasta}, según qué medida y qué índice de precios se usen`,
        kind: 'calculo',
      },
      summary:
        `Con el IPCA general, entre ${DESDE} y ${hasta}: ` +
        general.map((f) => `${f.nombre.toLowerCase()}, ${signedPct(f.celdas[0].valor as number)}`).join('; ') +
        `. Con los precios de alimentos o de vivienda y energía, que suben a otro ritmo, las cifras cambian: van de ${signedPct(min)} a ${signedPct(max)} en el conjunto de la tabla.`,
      charts: [
        {
          type: 'barras-signo',
          title: `Variación real entre ${DESDE} y ${hasta} con el IPCA general`,
          unit: '% · cálculo propio con Seguridad Social, INE y Eurostat',
          bars: general.map((f) => ({ label: f.nombre, value: f.celdas[0].valor as number, kind: 'calculo' as const })),
          suffix: ' %',
        },
      ],
      contrasts: [
        {
          title: 'La misma pregunta con otros índices de precios',
          columns: ['Medida', ...DEFLACTORES.map((c) => c.nombre)],
          rows: filas.map((f) => ({
            label: f.nombre,
            values: f.celdas.map((c) => (c.valor === null ? 'Sin dato' : signedPct(c.valor))),
            source: f.s ? { label: f.s.sourceLabel, url: f.s.sourceUrl } : undefined,
          })),
          note: `Variación real en % entre ${DESDE} y ${hasta} (cálculo propio): el último año que tienen todas las medidas.`,
        },
      ],
      notes: [
        'Los mismos datos oficiales llevan a lecturas distintas según la medida (media, mediana, pensión o renta del hogar) y los precios elegidos. Ninguna es la única correcta: responden a preguntas algo distintas.',
        'La media de las pensiones sube también porque las nuevas pensiones son más altas que las que se dan de baja; no equivale a la subida de la pensión de una persona.',
      ],
      evidence: [
        ...filas.filter((f) => f.s).map((f) => ({ name: (f.s as Serie).name, points: pts(f.s), kind: 'oficial' as const, unit: (f.s as Serie).unit })),
        ...DEFLACTORES.map((c) => serie(d, c.id))
          .filter((s): s is Serie => !!s)
          .map((s) => ({ name: s.name, points: pts(s), kind: 'oficial' as const, unit: s.unit })),
      ],
      period: hasta,
    };
  },
};
