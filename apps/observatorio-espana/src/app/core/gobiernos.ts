/**
 * Presidencias y convención de comparación de la V10 (interfaz.js y gobiernos.js):
 * [nombre, inicio, fin, primer ejercicio completo, último ejercicio completo].
 * Se comparan ejercicios naturales completos, excluidos los años de relevo; no mide efectos causales.
 */
export const GOBIERNOS: [string, string, string, number, number][] = [
  ['Aznar', '1996-05-04', '2004-04-17', 2000, 2003],
  ['Zapatero', '2004-04-17', '2011-12-21', 2005, 2010],
  ['Rajoy', '2011-12-21', '2018-06-01', 2012, 2017],
  ['Sánchez', '2018-06-02', '2026-11-27', 2019, 2025],
];

/** Correspondencia explícita con los compromisos estatales documentados (índices de compromisos.records). Sin inferir partidos. */
export const COMPROMISOS_POR_GOBIERNO: Record<string, number[]> = { Aznar: [], Zapatero: [6], Rajoy: [1, 5, 10], Sánchez: [0, 2, 3, 4, 7, 8, 9] };

export interface Ventana {
  primero: { label: string; value: number } | undefined;
  ultimo: { label: string; value: number } | undefined;
}

/** Primer y último dato de una serie dentro de los ejercicios [desde, hasta]. */
export function ventana(labels: string[], values: (number | null)[], desde: number, hasta: number): Ventana {
  const pts = labels
    .map((label, i) => ({ label, value: values[i] }))
    .filter(
      (p): p is { label: string; value: number } =>
        typeof p.value === 'number' && Number.isFinite(p.value) && +p.label.slice(0, 4) >= desde && +p.label.slice(0, 4) <= hasta,
    );
  return { primero: pts[0], ultimo: pts.at(-1) };
}

/** Último ejercicio de la comparación: completo o ventana de cuatro años. */
export function corte(primero: number, ultimo: number, cuatroAnios: boolean): number {
  return cuatroAnios ? Math.min(primero + 3, ultimo) : ultimo;
}
