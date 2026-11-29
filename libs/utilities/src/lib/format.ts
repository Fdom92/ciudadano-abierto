/** Formato español para cifras, monedas, porcentajes y fechas. */
const formatters = new Map<string, Intl.NumberFormat>();

function formatter(min: number, max: number, style?: 'currency'): Intl.NumberFormat {
  const key = `${min}-${max}-${style ?? ''}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat('es-ES', {
      minimumFractionDigits: min,
      maximumFractionDigits: max,
      // es-ES no agrupa los números de cuatro cifras por defecto (1234). Forzamos 1.234.
      useGrouping: 'always' as unknown as boolean,
      ...(style ? { style, currency: 'EUR' } : {}),
    });
    formatters.set(key, f);
  }
  return f;
}

export const MISSING = 'Sin dato';

export const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Número con hasta `digits` decimales. */
export function formatNumber(value: unknown, digits = 2): string {
  return isNum(value) ? formatter(0, digits).format(value) : MISSING;
}

/** Importe en euros con decimales fijos: 1.234,50 €. */
export function formatEur(value: unknown, digits = 2): string {
  return isNum(value) ? formatter(digits, digits, 'currency').format(value) : MISSING;
}

/** Porcentaje a partir de un valor ya expresado en %, p. ej. 12.3 → «12,3 %». */
export function formatPct(value: unknown, digits = 1): string {
  return isNum(value) ? `${formatter(0, digits).format(value)} %` : MISSING;
}

/** Fecha ISO (AAAA-MM-DD) en formato largo español: «27 de noviembre de 2026». */
export function formatDate(iso: string | undefined | null): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return MISSING;
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

/** Minúsculas sin tildes, para búsquedas tolerantes. */
export const fold = (value: unknown): string =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/** Días completos transcurridos entre una fecha ISO y `now`. */
export function ageInDays(iso: string, now: Date = new Date()): number | null {
  const t = Date.parse(iso.slice(0, 10));
  return Number.isFinite(t) ? Math.floor((now.getTime() - t) / 86_400_000) : null;
}

/** Redondeo a céntimos (0,005 → 0,01), como en la normativa de introducción del euro. */
export const round2 = (v: number): number => Math.round((v + Number.EPSILON) * 100) / 100;
