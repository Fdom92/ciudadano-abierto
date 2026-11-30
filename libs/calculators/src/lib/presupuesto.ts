import { round2 } from '@ca/utilities';

export interface Movimiento {
  tipo: 'ingreso' | 'gasto';
  categoria: string;
  importe: number;
  /** Fecha ISO AAAA-MM-DD. */
  fecha: string;
  /** Movimiento del mes de ejemplo (se puede borrar de una vez). */
  ejemplo?: boolean;
}

export interface BalanceMensual {
  /** AAAA-MM. */
  mes: string;
  ingresos: number;
  gastos: number;
  balance: number;
  /** Porcentaje de los ingresos que queda sin gastar; `null` sin ingresos. */
  tasaAhorro: number | null;
}

/** Balance de cada mes, en orden cronológico. Ignora movimientos con fecha o importe no válidos. */
export function balancePorMes(movs: Movimiento[]): BalanceMensual[] {
  const meses = new Map<string, { ingresos: number; gastos: number }>();
  for (const m of movs) {
    if (!/^\d{4}-\d{2}/.test(m.fecha) || !Number.isFinite(m.importe)) continue;
    const k = m.fecha.slice(0, 7);
    const acc = meses.get(k) ?? { ingresos: 0, gastos: 0 };
    if (m.tipo === 'ingreso') acc.ingresos += Math.abs(m.importe);
    else acc.gastos += Math.abs(m.importe);
    meses.set(k, acc);
  }
  return [...meses.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([mes, { ingresos, gastos }]) => ({
      mes,
      ingresos: round2(ingresos),
      gastos: round2(gastos),
      balance: round2(ingresos - gastos),
      tasaAhorro: ingresos > 0 ? round2(((ingresos - gastos) / ingresos) * 100) : null,
    }));
}

/** Gasto por categoría, de mayor a menor, con su peso sobre el total. */
export function gastosPorCategoria(movs: Movimiento[], mes?: string): { categoria: string; importe: number; porcentaje: number }[] {
  const tot = new Map<string, number>();
  for (const m of movs) {
    if (m.tipo !== 'gasto' || !Number.isFinite(m.importe)) continue;
    if (mes && !m.fecha.startsWith(mes)) continue;
    tot.set(m.categoria, (tot.get(m.categoria) ?? 0) + Math.abs(m.importe));
  }
  const total = [...tot.values()].reduce((a, b) => a + b, 0);
  return [...tot.entries()]
    .map(([categoria, importe]) => ({ categoria, importe: round2(importe), porcentaje: total > 0 ? round2((importe / total) * 100) : 0 }))
    .sort((a, b) => b.importe - a.importe || a.categoria.localeCompare(b.categoria));
}

/** Progreso de un objetivo de ahorro y meses estimados para alcanzarlo al ritmo indicado. */
export function progresoObjetivo(objetivo: number, ahorrado: number, ahorroMensual: number) {
  const porcentaje = objetivo > 0 ? round2(Math.min(100, (Math.max(0, ahorrado) / objetivo) * 100)) : 100;
  const falta = round2(Math.max(0, objetivo - ahorrado));
  const mesesRestantes = falta === 0 ? 0 : ahorroMensual > 0 ? Math.ceil(falta / ahorroMensual) : null;
  return { porcentaje, falta, mesesRestantes };
}
