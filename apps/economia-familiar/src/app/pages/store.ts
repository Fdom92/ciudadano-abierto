import { Movimiento } from '@ca/calculators';
import { readLocal, writeLocal } from '@ca/storage';

export const SCOPE = 'economia-familiar:';
export const KEY_MOVS = SCOPE + 'movimientos';
export const KEY_OBJ = SCOPE + 'objetivo';

export const CATEGORIAS_GASTO = ['Vivienda', 'Suministros', 'Alimentación', 'Transporte', 'Salud', 'Educación', 'Ocio', 'Ropa', 'Deudas', 'Otros'];
export const CATEGORIAS_INGRESO = ['Nómina', 'Pensión', 'Prestación', 'Actividad propia', 'Otros'];

export interface Objetivo {
  nombre: string;
  importe: number;
  ahorrado: number;
  ahorroMensual: number;
}

export const isMovimiento = (v: unknown): v is Movimiento => {
  const m = v as Movimiento;
  return (
    !!m &&
    (m.tipo === 'ingreso' || m.tipo === 'gasto') &&
    typeof m.categoria === 'string' &&
    typeof m.importe === 'number' &&
    Number.isFinite(m.importe) &&
    typeof m.fecha === 'string'
  );
};
export const isMovimientos = (v: unknown): v is Movimiento[] => Array.isArray(v) && v.every(isMovimiento);
export const isObjetivo = (v: unknown): v is Objetivo => {
  const o = v as Objetivo;
  return !!o && typeof o.nombre === 'string' && [o.importe, o.ahorrado, o.ahorroMensual].every((n) => typeof n === 'number' && Number.isFinite(n));
};

export const OBJ_INICIAL: Objetivo = { nombre: 'Fondo para imprevistos', importe: 3000, ahorrado: 0, ahorroMensual: 100 };

export const cargarMovimientos = () => readLocal(KEY_MOVS, isMovimientos, []);
export const guardarMovimientos = (m: Movimiento[]) => writeLocal(KEY_MOVS, m);
export const cargarObjetivo = () => readLocal(KEY_OBJ, isObjetivo, OBJ_INICIAL);
export const guardarObjetivo = (o: Objetivo) => writeLocal(KEY_OBJ, o);

/** Valida cada clave de una copia de seguridad antes de importarla. */
export const validarCopia = (key: string, value: unknown) => (key === KEY_MOVS ? isMovimientos(value) : key === KEY_OBJ ? isObjetivo(value) : false);
