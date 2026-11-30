import { AnalysisDefinition, indexBase100, signedPct } from '@ca/analysis';
import { D, fila, mapa, n1, pts, serie, ultimo } from './comun';

/** Variación interanual del último mes de una serie mensual («AAAA-MM»). */
function interanual(s: NonNullable<ReturnType<typeof serie>>): { label: string; value: number } | null {
  const m = mapa(pts(s));
  const u = ultimo(s);
  if (!u) return null;
  const antes = m.get(String(Number(u.label.slice(0, 4)) - 1) + u.label.slice(4));
  return antes ? { label: u.label, value: (u.value / antes - 1) * 100 } : null;
}

const mes = (l: string) => {
  const [a, m] = l.split('-');
  return ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.'][Number(m) - 1] + ' ' + a;
};

export const portalesOficiales: AnalysisDefinition<D> = {
  id: 'portales-oficiales',
  title: 'Portales inmobiliarios frente a estadísticas oficiales',
  question: '¿Dicen lo mismo los portales inmobiliarios que las estadísticas oficiales?',
  description: 'Compara cuánto suben en un año los precios de venta y alquiler según los anuncios de Fotocasa y según el INE.',
  category: 'Vivienda',
  featured: true,
  datasets: ['vivienda', 'historico'],
  keywords: ['fotocasa', 'idealista', 'precio de la vivienda', 'portales inmobiliarios', 'precio del alquiler', 'contraste'],
  method:
    'Variación interanual del último mes del precio medio de oferta por m² en Fotocasa (venta y alquiler, todos los anuncios del portal en España), frente al último dato del Índice de Precios de Vivienda del INE (compraventas, interanual del trimestre), del Índice de Precios de Vivienda en Alquiler del INE (contratos, anual) y de los alquileres del IPCA (Eurostat, todos los contratos vigentes). Índice enero de 2020 = 100 para la evolución de Fotocasa (cálculo propio).',
  limitations: [
    'Fotocasa mide el precio pedido en los anuncios; el INE, el precio de las compraventas y de los contratos firmados.',
    'La media de los anuncios cambia si cambia el tipo de vivienda que se anuncia (más grande, mejor situada…).',
    'Los periodos no coinciden: el dato de Fotocasa es mensual y los del INE, trimestrales o anuales con más retraso.',
    'Idealista no permite el acceso automatizado a sus informes; por eso no se incluye.',
  ],
  sources: [],
  updated: '2026-11-30',
  status: 'publicado',
  compute: (d) => {
    const fv = serie(d, 'fotocasa-venta');
    const fa = serie(d, 'fotocasa-alquiler');
    const ipv = ultimo(serie(d, 'ipv-nacional'));
    const ipva = ultimo(serie(d, 'ine-ipva-tasa'));
    const ipca = ultimo(serie(d, 'alquileres-ipca'));
    if (!fv || !fa) return null;
    const v = interanual(fv);
    const a = interanual(fa);
    if (!v || !a) return null;
    const bars = [
      { label: `Venta · Fotocasa, anuncios (${mes(v.label)})`, value: v.value, kind: 'calculo' as const },
      ...(ipv ? [{ label: `Venta · INE, compraventas (${ipv.label})`, value: ipv.value, kind: 'oficial' as const }] : []),
      { label: `Alquiler · Fotocasa, anuncios (${mes(a.label)})`, value: a.value, kind: 'calculo' as const },
      ...(ipva ? [{ label: `Alquiler · INE, contratos (${ipva.label})`, value: ipva.value, kind: 'oficial' as const }] : []),
      ...(ipca ? [{ label: `Alquiler · IPCA, contratos vigentes (${ipca.label})`, value: ipca.value, kind: 'oficial' as const }] : []),
    ];
    const coinciden = ipv ? Math.sign(v.value) === Math.sign(ipv.value) : true;
    const base = fv.labels[0];
    const indice = (s: typeof fv) => indexBase100(pts(s), base);
    return {
      headline: {
        value: signedPct(v.value),
        label: `sube en un año el precio de venta anunciado (Fotocasa, ${mes(v.label)})${ipv ? `; las compraventas, ${signedPct(ipv.value)} (INE, ${ipv.label})` : ''}`,
        kind: 'calculo',
      },
      summary:
        `Según los anuncios de Fotocasa, el precio de venta sube un ${n1(v.value)} % en un año y el del alquiler, un ${n1(a.value)} %. ` +
        (ipv
          ? `Las compraventas registradas por el INE suben un ${n1(ipv.value)} % (${ipv.label}): ${coinciden ? 'las dos fuentes coinciden en la dirección' : 'las fuentes no coinciden en la dirección'}. `
          : '') +
        (ipca ? `Los alquileres en vigor, que mide el IPCA, suben un ${n1(ipca.value)} % (${ipca.label}), menos que los que se anuncian para alquilar.` : ''),
      charts: [
        { type: 'barras', title: 'Subida anual del precio según cada fuente', unit: '% interanual · último dato de cada fuente', bars, suffix: ' %' },
        {
          type: 'indice-base-100',
          title: 'Precio anunciado en Fotocasa',
          unit: `Índice ${mes(base)} = 100 · cálculo propio con Fotocasa`,
          gap: true,
          digits: 0,
          series: [
            { name: 'Venta', points: indice(fv), kind: 'calculo', unit: 'índice' },
            { name: 'Alquiler', points: indice(fa), kind: 'calculo', unit: 'índice' },
          ],
        },
      ],
      contrasts: [
        {
          title: 'Lo que miden otras fuentes',
          columns: ['Indicador', 'España', 'UE-27', 'Unidad'],
          rows: [
            fila('Años de renta para comprar (Banco de España)', serie(d, 'bde-anos-renta')),
            fila('Esfuerzo del primer año de hipoteca (Banco de España)', serie(d, 'bde-esfuerzo')),
            fila('Precio de vivienda, índice (Eurostat)', serie(d, 'precio-vivienda'), 0),
          ],
        },
      ],
      notes: [
        'Que portales y estadísticas oficiales vayan en la misma dirección refuerza la conclusión; que difieran en el ritmo es normal, porque miden cosas distintas.',
      ],
      evidence: [fv, fa].map((x) => ({ name: x.name, points: pts(x), kind: 'oficial' as const, unit: x.unit })),
      period: v.label,
    };
  },
};
