/**
 * Cifras de la ley que usan los cálculos y las herramientas, leídas de la capa de datos (`data/normativa/`). Es el único punto
 * del código que lee esos ficheros: las apps importan estas constantes, nunca el JSON.
 *
 * Cada fichero de `data/normativa/` es un tema (IRPF, cotización, IVA…) con una lista de periodos; cada periodo trae su ejercicio,
 * su vigencia si la fuente la indica, la fuente con su estado y fecha de consulta, y los valores. Aquí solo se elige el periodo vigente
 * (el último de la lista) y se adaptan los tipos: los cálculos nunca llevan cifras legales escritas a mano.
 *
 * Para actualizar una cifra o añadir un año nuevo se edita el JSON (ver `data/README.md`), no este fichero.
 */
import agua from '@ca/datos/normativa/agua-emergencia.json';
import cotizacion from '@ca/datos/normativa/cotizacion-general.json';
import electricidad from '@ca/datos/normativa/impuesto-electricidad.json';
import hipotecaVariable from '@ca/datos/normativa/hipoteca-tipo-variable.json';
import iprem from '@ca/datos/normativa/iprem.json';
import imv from '@ca/datos/normativa/ingreso-minimo-vital.json';
import irpf from '@ca/datos/normativa/irpf-retenciones.json';
import iva from '@ca/datos/normativa/iva.json';
import nacimiento from '@ca/datos/normativa/nacimiento-cuidado-menor.json';
import nacimientoAndalucia from '@ca/datos/normativa/deduccion-nacimiento-andalucia.json';
import nacimientoCataluna from '@ca/datos/normativa/deduccion-nacimiento-cataluna.json';
import nacimientoValenciana from '@ca/datos/normativa/deduccion-nacimiento-valenciana.json';
import natalidadMadrid from '@ca/datos/normativa/natalidad-comunidad-madrid.json';
import deduccionMaternidad from '@ca/datos/normativa/deduccion-maternidad.json';
import desempleo from '@ca/datos/normativa/prestacion-desempleo.json';
import subsidio from '@ca/datos/normativa/subsidio-desempleo.json';
import pnc from '@ca/datos/normativa/pension-no-contributiva.json';
import bonoSocial from '@ca/datos/normativa/bono-social-electrico.json';
import gastosGenericos from '@ca/datos/normativa/reta-gastos-genericos.json';
import reta from '@ca/datos/normativa/reta.json';
import retribucionFlexible from '@ca/datos/normativa/retribucion-flexible.json';
import retencionProfesional from '@ca/datos/normativa/retencion-profesional.json';
import smi from '@ca/datos/normativa/smi.json';
import tarifaPlana from '@ca/datos/normativa/tarifa-plana-autonomos.json';
import { type CifraNormativa, periodoEnVigor } from './caducidad';

/**
 * Estado de verificación de una fuente:
 * - `fuente-leida`: leído directamente en la fuente oficial.
 * - `pendiente-recomprobar`: transcrito literalmente por un agente; hay que recomprobarlo antes de publicar.
 */
export type EstadoVerificacion = 'fuente-leida' | 'pendiente-recomprobar';

export interface FuenteParametros {
  titulo: string;
  /** Solo si la dirección está verificada; si no, basta la referencia del título. */
  url?: string;
  estado: EstadoVerificacion;
  /** Fecha (ISO) de la consulta. */
  consultado: string;
}

/** Forma de un fichero de `data/normativa/`. */
export interface FicheroNormativa<V> {
  id: string;
  titulo: string;
  descripcion: string;
  /** Qué significa cada valor, cuando no es evidente por su nombre. */
  campos?: Record<string, string>;
  periodos: {
    ejercicio?: number;
    vigencia?: { desde?: string; hasta?: string };
    fuente: { titulo: string; url?: string; estado: string; consultado: string };
    nota?: string;
    valores: V;
  }[];
}

/** Valores del periodo vigente, con su fuente y su ejercicio. */
export type Vigente<V> = V & { fuente: FuenteParametros; ejercicio?: number; vigencia?: { desde?: string; hasta?: string } };

/**
 * Periodo vigente de un fichero: el último de la lista que ya ha empezado (`periodoEnVigor`). Falla si el fichero no tiene periodos o su
 * fuente no es válida.
 */
export function vigente<V>(f: FicheroNormativa<V>, hoy = new Date()): Vigente<V> {
  const p = periodoEnVigor(f.periodos, hoy);
  if (!p) throw new Error(`data/normativa/${f.id}.json no tiene periodos`);
  if (p.fuente.estado !== 'fuente-leida' && p.fuente.estado !== 'pendiente-recomprobar') {
    throw new Error(`data/normativa/${f.id}.json: estado de la fuente no válido («${p.fuente.estado}»)`);
  }
  return { ...p.valores, fuente: p.fuente as FuenteParametros, ejercicio: p.ejercicio, vigencia: p.vigencia };
}

/** En JSON no existe «infinito»: `null` en el límite de un tramo significa «sin límite». */
const sinLimite = (v: number | null): number => (v === null ? Infinity : v);

/**
 * Periodo de un ejercicio concreto (el último con ese `ejercicio`), para comparar con años anteriores. Falla si no hay cifras
 * verificadas de ese año: nunca se usan las de otro.
 */
export function deEjercicio<V>(f: FicheroNormativa<V>, ejercicio: number): Vigente<V> {
  const p = [...f.periodos].reverse().find((x) => x.ejercicio === ejercicio);
  if (!p) throw new Error(`data/normativa/${f.id}.json no tiene cifras verificadas de ${ejercicio}`);
  return { ...p.valores, fuente: p.fuente as FuenteParametros, ejercicio: p.ejercicio, vigencia: p.vigencia };
}

/** Años con cifras de retención y de cotización verificadas, del más antiguo al más reciente. */
export function ejerciciosVerificados(): number[] {
  const de = (f: { periodos: { ejercicio?: number }[] }) => f.periodos.map((p) => p.ejercicio).filter((e): e is number => e !== undefined);
  const cot = de(cotizacion);
  return [...new Set(de(irpfF))].filter((e) => cot.includes(e)).sort((a, b) => a - b);
}

/** Valores de cualquier periodo de retención: los de 2019 no tienen tercer tramo de la reducción del art. 20 ni Ceuta y Melilla. */
type ValoresRetencion = (typeof irpf)['periodos'][number]['valores'];
const irpfF: FicheroNormativa<ValoresRetencion> = irpf;
/** Retenciones del IRPF sobre el trabajo (algoritmo de la AEAT). */
export const IRPF_RETENCIONES = vigente(irpfF);
export type ParametrosRetencion = Vigente<ValoresRetencion>;
/** Parámetros de retención de un ejercicio; sin argumento, los vigentes. */
export const parametrosRetencion = (ejercicio?: number): ParametrosRetencion => (ejercicio === undefined ? IRPF_RETENCIONES : deEjercicio(irpfF, ejercicio));

/** Ejercicio de las cifras de retención vigentes; sirve para calcular edades y años de los descendientes. */
export const EJERCICIO = IRPF_RETENCIONES.ejercicio ?? new Date().getFullYear();

const conSolidaridad = <T extends { solidaridad: (number | null)[][] }>(c: T) => ({
  ...c,
  solidaridad: c.solidaridad.map(([hasta, tipo]) => [sinLimite(hasta), tipo as number] as const),
});
/** Cotización del trabajador por cuenta ajena: tipos, bases y solidaridad. */
export const COTIZACION_GENERAL = conSolidaridad(vigente(cotizacion));
export type ParametrosCotizacion = typeof COTIZACION_GENERAL;
/** Parámetros de cotización de un ejercicio; sin argumento, los vigentes. */
export const parametrosCotizacion = (ejercicio?: number): ParametrosCotizacion =>
  ejercicio === undefined ? COTIZACION_GENERAL : conSolidaridad(deEjercicio(cotizacion, ejercicio));

/** Salario mínimo interprofesional. */
export const SMI = vigente(smi);

/** IPREM: diario, mensual y anual (12 y 14 pagas). */
export const IPREM = vigente(iprem);

const r = vigente(reta);
/** Cotización de autónomos: tramos por rendimiento neto mensual y tipo total. */
export const RETA = { ...r, tramos: r.tramos.map(([hasta, min, max]) => [sinLimite(hasta), min as number, max as number] as const) };

/** Deducción por gastos genéricos para elegir el tramo del RETA (general y societarios). */
export const RETA_GASTOS_GENERICOS = vigente(gastosGenericos);

/**
 * Rebaja temporal de un impuesto de la electricidad (IVA o impuesto eléctrico), por fechas de la factura.
 * - `potenciaMaximaKw`: solo con potencia contratada hasta ese valor (`potenciaMaximaExcluida`: estrictamente por debajo).
 * - `vulnerableSevero`: también para quien cobra el bono social como vulnerable severo, con cualquier potencia.
 * - `condicion`: el mes solo tiene rebaja si se cumple; `cumplida: null` mientras no se sepa.
 */
export interface RebajaElectricidad {
  tipo: number;
  desde: string;
  hasta: string;
  norma: string;
  potenciaMaximaKw?: number;
  potenciaMaximaExcluida?: boolean;
  vulnerableSevero?: boolean;
  condicion?: { texto: string; cumplida: boolean | null; fuente?: { titulo: string; url: string; consultado: string } };
}

const ie = vigente(electricidad);
/** Impuesto Especial sobre la Electricidad: tipo general, cuota mínima por MWh y rebajas por fechas. */
export const IMPUESTO_ELECTRICIDAD = { ...ie, rebajas: ie.rebajas as RebajaElectricidad[] };

const iv = vigente(iva);
/** IVA: tipo general y tipos reducidos temporales de la electricidad, por fechas. */
export const IVA = { ...iv, electricidadReducida: iv.electricidadReducida as RebajaElectricidad[] };

/** Retención sobre actividades profesionales. */
export const RETENCION_PROFESIONAL = vigente(retencionProfesional);

/** Reserva de agua de emergencia. */
export const AGUA_EMERGENCIA = vigente(agua);

/** Cuota reducida de inicio de los autónomos: duración y cuantía (`cuantiaMensual` null si no está publicada). */
export const TARIFA_PLANA_AUTONOMOS = vigente(tarifaPlana);

/** Hipotecas a tipo variable: interés mínimo (no puede ser negativo) y prohibición de cláusula suelo. */
export const HIPOTECA_TIPO_VARIABLE = vigente(hipotecaVariable);

/** Retribución flexible: límites exentos de IRPF, qué cotiza y tope del salario en especie. */
export const RETRIBUCION_FLEXIBLE = vigente(retribucionFlexible);

/** Ingreso Mínimo Vital, con el Complemento de Ayuda para la Infancia (`complementoInfancia`). */
export const INGRESO_MINIMO_VITAL = vigente(imv);

/** Prestación por nacimiento y cuidado de menor: cotización mínima según la edad y semanas de permiso. */
export const NACIMIENTO_CUIDADO_MENOR = vigente(nacimiento);

/** Prestación contributiva por desempleo. */
export const PRESTACION_DESEMPLEO = vigente(desempleo);

/** Subsidio por desempleo: acceso con 90 días cotizados o tras agotar la prestación, límite de rentas y cuantía en % del IPREM. */
export const SUBSIDIO_DESEMPLEO = vigente(subsidio);

/** Pensión no contributiva de jubilación: edad, residencia, límites de ingresos y cuantía anual. */
export const PENSION_NO_CONTRIBUTIVA = vigente(pnc);

/** Bono social eléctrico: umbrales de renta en veces el IPREM de 14 pagas y descuentos sobre el PVPC. */
export const BONO_SOCIAL_ELECTRICO = vigente(bonoSocial);

/** Ayuda económica a la natalidad de la Comunidad de Madrid (500 € al mes hasta los 24 meses del bebé). */
export const NATALIDAD_COMUNIDAD_MADRID = vigente(natalidadMadrid);

/** Deducción autonómica del IRPF por nacimiento o adopción en Andalucía (200 € por hijo; 400 € en municipios con despoblación). */
export const DEDUCCION_NACIMIENTO_ANDALUCIA = vigente(nacimientoAndalucia);

/** Deducción autonómica del IRPF por nacimiento o adopción en la Comunitat Valenciana (600, 750 o 900 € según el orden del hijo). */
export const DEDUCCION_NACIMIENTO_VALENCIANA = vigente(nacimientoValenciana);

/** Deducción autonómica del IRPF por nacimiento o adopción en Cataluña (150 € por progenitor; 300 € en conjunta o familia monoparental). */
export const DEDUCCION_NACIMIENTO_CATALUNA = vigente(nacimientoCataluna);

/** Deducción por maternidad del IRPF (100 € al mes por hijo menor de 3 años). */
export const DEDUCCION_MATERNIDAD = vigente(deduccionMaternidad);

/** Referencia para mostrar una fuente de parámetros, con su estado de verificación en el texto. */
export function referenciaFuente(f: FuenteParametros): { label: string; url?: string } {
  const estado = f.estado === 'pendiente-recomprobar' ? ' (pendiente de recomprobar)' : '';
  return { label: f.titulo + estado, url: f.url };
}

const cifra = (f: FicheroNormativa<unknown>): CifraNormativa => {
  const p = periodoEnVigor(f.periodos, new Date());
  if (!p) throw new Error(`data/normativa/${f.id}.json no tiene periodos`);
  return { id: f.id, titulo: f.titulo, periodo: p };
};

/** Todas las cifras de la ley, con su periodo vigente, para vigilar su caducidad («Estado de los datos»). */
export const CIFRAS_NORMATIVA: CifraNormativa[] = [
  irpf, cotizacion, smi, iprem, reta, gastosGenericos, electricidad, iva, retencionProfesional, agua, tarifaPlana, hipotecaVariable,
  retribucionFlexible, imv, nacimiento, desempleo, subsidio, pnc, bonoSocial, natalidadMadrid, nacimientoAndalucia, nacimientoValenciana,
  nacimientoCataluna,
  deduccionMaternidad,
].map((f) => cifra(f as FicheroNormativa<unknown>));
