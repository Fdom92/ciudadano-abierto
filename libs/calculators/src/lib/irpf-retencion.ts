import { IRPF_RETENCIONES_2026 as P, EJERCICIO } from './params-2026';
import { round2 } from '@ca/utilities';

/**
 * Tipo de retención a cuenta del IRPF sobre rendimientos del trabajo, según el algoritmo de la AEAT
 * para 2026 (desde el 10/09/2026). Es la retención, no la cuota final del impuesto.
 *
 * No se modelan: regularizaciones, rendimientos irregulares, pensión compensatoria ni anualidades por alimentos.
 */

/**
 * Situación familiar del modelo 145:
 * - `1`: monoparental (sin cónyuge) con al menos un descendiente que da derecho a la reducción por tributación conjunta.
 * - `2`: con cónyuge a cargo cuyas rentas no superan el límite legal.
 * - `3`: cualquier otra situación.
 */
export type SituacionFamiliar = 1 | 2 | 3;
export type Discapacidad = 'ninguna' | '33a65' | 'desde65';
export type SituacionLaboral = 'activo' | 'pensionista' | 'desempleado' | 'otra';
/** `inferiorAnio`: contrato de duración inferior al año; `especial`: relación laboral especial de carácter dependiente. */
export type TipoContratoIrpf = 'general' | 'inferiorAnio' | 'especial';

export interface Descendiente {
  anioNacimiento: number;
  anioAdopcion?: number;
  /** `false` si se comparte con el otro progenitor (cómputo por mitad). */
  porEntero: boolean;
  discapacidad?: Discapacidad;
  movilidadReducida?: boolean;
}

export interface Ascendiente {
  anioNacimiento: number;
  /** Número de descendientes con los que convive y entre los que se reparte el mínimo (≥ 1). */
  convivencia: number;
  discapacidad?: Discapacidad;
  movilidadReducida?: boolean;
}

export interface EntradaRetencion {
  /** Retribución íntegra anual (dineraria y en especie). */
  retribucion: number;
  /** Cotizaciones a la Seguridad Social del trabajador, anuales. */
  cotizaciones: number;
  anioNacimiento: number;
  situacionFamiliar: SituacionFamiliar;
  situacionLaboral?: SituacionLaboral;
  contrato?: TipoContratoIrpf;
  discapacidad?: Discapacidad;
  movilidadReducida?: boolean;
  movilidadGeografica?: boolean;
  descendientes?: Descendiente[];
  ascendientes?: Ascendiente[];
  /** Residencia y rendimientos en Ceuta, Melilla o La Palma. */
  ceutaMelillaLaPalma?: boolean;
  /** Pagos por préstamo de vivienda habitual con derecho a deducción (comunicado en el modelo 145). */
  prestamoVivienda?: boolean;
  ejercicio?: number;
}

export interface ResultadoRetencion {
  exento: boolean;
  otrosGastos: number;
  rendimientoNeto: number;
  reduccionTrabajo: number;
  rendimientoNetoReducido: number;
  reducciones: number;
  base: number;
  minimoPersonalFamiliar: number;
  cuota: number;
  /** Tipo de retención en %, truncado a dos decimales. */
  tipo: number;
  /** Retención anual en euros. */
  importe: number;
}

/** Trunca en el segundo decimal (función TRUNCAR del algoritmo). */
export const truncar2 = (v: number): number => Math.trunc(v * 100 + (v >= 0 ? 1e-9 : -1e-9)) / 100;

/** Aplica la escala de retención (tabla 2) a una base. */
export function escalaRetencion(base: number): number {
  if (base <= 0) return 0;
  let tramo: readonly number[] = P.escala[0];
  for (const t of P.escala) if (base > t[0]) tramo = t;
  const [desde, cuota, tipo] = tramo;
  return cuota + (base - desde) * (tipo / 100);
}

/** Reducción por obtención de rendimientos del trabajo (art. 20 LIRPF), redondeada a céntimos. */
export function reduccionArt20(rnt: number): number {
  const r = P.reduccionArt20;
  let red = 0;
  if (rnt <= r.umbral1) red = r.maxima;
  else if (rnt <= r.umbral2) red = r.maxima - r.pendiente1 * (rnt - r.umbral1);
  else if (rnt < r.umbral3) red = r.valorEnUmbral2 - r.pendiente2 * (rnt - r.umbral2);
  return round2(Math.max(0, red));
}

const peso = (d: Descendiente): number => (d.porEntero ? 1 : 0.5);

function descendientesComputables(lista: Descendiente[], ejercicio: number): Descendiente[] {
  return lista
    .filter((d) => {
      const edad = ejercicio - d.anioNacimiento;
      return edad >= 0 && (edad < 25 || (d.discapacidad ?? 'ninguna') !== 'ninguna');
    })
    .sort((a, b) => a.anioNacimiento - b.anioNacimiento);
}

function ascendientesComputables(lista: Ascendiente[], ejercicio: number): Ascendiente[] {
  return lista.filter((a) => ejercicio - a.anioNacimiento > 64 || (a.discapacidad ?? 'ninguna') !== 'ninguna');
}

/** Mínimo personal y familiar a efectos de retención. */
export function minimoPersonalFamiliar(e: EntradaRetencion): number {
  const ej = e.ejercicio ?? EJERCICIO;
  const edad = ej - e.anioNacimiento;
  let total = P.minimoPersonal + (edad > 64 ? P.minimoMayor65 : 0) + (edad > 74 ? P.minimoMayor75 : 0);

  const des = descendientesComputables(e.descendientes ?? [], ej);
  des.forEach((d, i) => {
    total += P.minimoDescendientes[Math.min(i, 3)] * peso(d);
    const menor3 = d.anioNacimiento > ej - 3 || (d.anioAdopcion !== undefined && d.anioAdopcion >= d.anioNacimiento && d.anioAdopcion > ej - 3);
    if (menor3) total += P.minimoDescendienteMenor3 * peso(d);
    total += discapacidadFamiliar(d.discapacidad, d.movilidadReducida) * peso(d);
  });

  for (const a of ascendientesComputables(e.ascendientes ?? [], ej)) {
    const conv = Math.max(1, Math.round(a.convivencia));
    const edadA = ej - a.anioNacimiento;
    if (edadA > 64 || (a.discapacidad ?? 'ninguna') !== 'ninguna') total += P.minimoAscendiente65 / conv;
    if (edadA > 74) total += P.minimoAscendiente75 / conv;
    total += discapacidadFamiliar(a.discapacidad, a.movilidadReducida) / conv;
  }

  const disc = e.discapacidad ?? 'ninguna';
  if (disc === 'desde65') total += P.minimoDiscapacidad65 + P.gastosAsistencia;
  else if (disc === '33a65') total += P.minimoDiscapacidad33a65 + (e.movilidadReducida ? P.gastosAsistencia : 0);
  return round2(total);
}

function discapacidadFamiliar(d: Discapacidad | undefined, movilidad: boolean | undefined): number {
  if (d === 'desde65') return P.minimoDiscapacidad65 + P.gastosAsistencia;
  if (d === '33a65') return P.minimoDiscapacidad33a65 + (movilidad ? P.gastosAsistencia : 0);
  return 0;
}

/** Límite excluyente de retención (art. 81 RIRPF) sin incrementos; `null` si la combinación no es válida. */
export function limiteExento(situacion: SituacionFamiliar, numDescendientes: number): number | null {
  const fila = P.limitesExentos[`situacion${situacion}`];
  return fila[Math.min(numDescendientes, 2)];
}

/** Calcula el tipo y el importe anual de la retención. */
export function calcularRetencion(e: EntradaRetencion): ResultadoRetencion {
  const ej = e.ejercicio ?? EJERCICIO;
  const retrib = Math.max(0, e.retribucion);
  const cotiz = Math.max(0, e.cotizaciones);
  const laboral = e.situacionLaboral ?? 'activo';
  const contrato = e.contrato ?? 'general';
  const disc = e.discapacidad ?? 'ninguna';
  const numDes = descendientesComputables(e.descendientes ?? [], ej).length;
  if (e.situacionFamiliar === 1 && numDes === 0) {
    throw new Error('La situación familiar 1 exige al menos un descendiente.');
  }

  let otrosGastos =
    P.gastosGenerales +
    (e.movilidadGeografica ? P.incrementoMovilidad : 0) +
    (laboral === 'activo'
      ? disc === 'desde65' || (disc === '33a65' && e.movilidadReducida)
        ? P.incrementoDiscapacidad65oMovilidad
        : disc === '33a65'
          ? P.incrementoDiscapacidad33a65
          : 0
      : 0);
  otrosGastos = Math.max(0, Math.min(otrosGastos, retrib - cotiz));

  const rendimientoNeto = Math.max(0, retrib - cotiz);
  const reduccionTrabajo = reduccionArt20(rendimientoNeto);
  const rendimientoNetoReducido = Math.max(0, rendimientoNeto - otrosGastos - reduccionTrabajo);

  const pension = laboral === 'pensionista' ? P.reduccionPensionista : 0;
  const desem = laboral === 'desempleado' ? P.reduccionDesempleado : 0;
  const hijos = numDes > 2 ? P.reduccionMasDeDosDescendientes : 0;
  const reducciones = pension + hijos + desem;
  const base = Math.max(0, rendimientoNetoReducido - reducciones);
  const minimo = minimoPersonalFamiliar(e);

  const base0 = { otrosGastos, rendimientoNeto, reduccionTrabajo, rendimientoNetoReducido, reducciones, base, minimoPersonalFamiliar: minimo };

  const limite = limiteExento(e.situacionFamiliar, numDes);
  const umbral = limite === null ? null : limite + pension + desem;
  if (umbral !== null && retrib <= umbral) {
    return { ...base0, exento: true, cuota: 0, tipo: 0, importe: 0 };
  }

  let cuota = Math.max(0, escalaRetencion(base) - escalaRetencion(minimo));
  if (retrib <= P.limiteCuotaRetribucion && umbral !== null) {
    cuota = Math.min(cuota, (retrib - umbral) * P.limiteCuotaPorcentaje);
  }

  const minoracion =
    e.prestamoVivienda && retrib < P.prestamoVivienda.limiteRetribucion ? truncar2((P.prestamoVivienda.porcentaje / 100) * retrib) : 0;
  const diferencia = Math.max(0, (e.ceutaMelillaLaPalma ? cuota * P.ceutaMelillaLaPalma.factorCuota : cuota) - minoracion);
  let tipo = retrib > 0 ? truncar2((diferencia / retrib) * 100) : 0;
  const [minEspecial, minInferior] = e.ceutaMelillaLaPalma
    ? [P.ceutaMelillaLaPalma.tipoMinimoEspecial, P.ceutaMelillaLaPalma.tipoMinimoInferiorAnio]
    : [P.tipoMinimoEspecial, P.tipoMinimoInferiorAnio];
  if (contrato === 'especial') tipo = Math.max(tipo, minEspecial);
  if (contrato === 'inferiorAnio') tipo = Math.max(tipo, minInferior);

  return { ...base0, exento: false, cuota: round2(cuota), tipo, importe: round2((retrib * tipo) / 100) };
}
