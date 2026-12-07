import { poderAdquisitivo } from '@ca/calculators';
import { Historico, HistoricoSerie, serieComoMapa } from '@ca/data-access';

/** Cestas del IPCA (Eurostat) para calcular: toda la cesta y sus grupos de gasto. Son series de `historico.json` en % anual. */
export const CESTAS: { id: string; nombre: string }[] = [
  { id: 'inflacion-armonizada', nombre: 'Toda la cesta' },
  { id: 'precios-alimentos', nombre: 'Alimentos y bebidas sin alcohol' },
  { id: 'ipca-bebidas-tabaco', nombre: 'Bebidas alcohólicas y tabaco' },
  { id: 'ipca-vestido', nombre: 'Vestido y calzado' },
  { id: 'ipca-vivienda', nombre: 'Vivienda, agua, electricidad y gas' },
  { id: 'alquileres-ipca', nombre: '· Alquileres' },
  { id: 'precios-energia', nombre: '· Electricidad, gas y otros combustibles' },
  { id: 'ipca-hogar', nombre: 'Muebles y artículos del hogar' },
  { id: 'ipca-sanidad', nombre: 'Sanidad' },
  { id: 'ipca-transporte', nombre: 'Transporte' },
  { id: 'ipca-comunicaciones', nombre: 'Comunicaciones' },
  { id: 'ipca-ocio', nombre: 'Ocio y cultura' },
  { id: 'ipca-ensenanza', nombre: 'Enseñanza' },
  { id: 'ipca-restaurantes', nombre: 'Restaurantes y hoteles' },
  { id: 'ipca-otros', nombre: 'Otros bienes y servicios' },
  { id: 'ipca-energia', nombre: 'Energía (incluidos carburantes)' },
  { id: 'inflacion-subyacente', nombre: 'Sin energía ni alimentos (subyacente)' },
];

export interface ResultadoCesta {
  id: string;
  nombre: string;
  serie: HistoricoSerie | undefined;
  /** Inflación acumulada en %, o null si falta algún año del intervalo. */
  inflacionAcumulada: number | null;
  /** Importe equivalente en el año `hasta`, o null. */
  equivalente: number | null;
}

/** El mismo cálculo de poder adquisitivo con cada cesta. */
export function porCesta(datos: Historico | undefined, importe: number, desde: number, hasta: number): ResultadoCesta[] {
  return CESTAS.map((c) => {
    const serie = datos?.series.find((s) => s.id === c.id);
    const r = serie ? poderAdquisitivo(serieComoMapa(serie), importe, desde, hasta) : null;
    return { ...c, serie, inflacionAcumulada: r?.inflacionAcumulada ?? null, equivalente: r?.equivalente ?? null };
  });
}
