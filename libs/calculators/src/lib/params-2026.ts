/**
 * Parámetros normativos del ejercicio 2026.
 *
 * Solo cifras recogidas en docs/PARAMETROS-VERIFICADOS.md. Cada bloque indica su fuente y su estado:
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

export const EJERCICIO = 2026;

/** Algoritmo AEAT de retenciones sobre rendimientos del trabajo, vigente desde el 10/09/2026. */
export const IRPF_RETENCIONES_2026 = {
  fuente: {
    titulo: 'AEAT. Algoritmo de cálculo del tipo de retención 2026 (a partir del 10 de septiembre)',
    url: 'https://sede.agenciatributaria.gob.es/Sede/Retenciones.shtml',
    estado: 'fuente-leida',
    consultado: '2026-11-27',
  } satisfies FuenteParametros,
  gastosGenerales: 2000,
  incrementoMovilidad: 2000,
  incrementoDiscapacidad33a65: 3500,
  incrementoDiscapacidad65oMovilidad: 7750,
  /** Reducción por obtención de rendimientos del trabajo (art. 20 LIRPF). */
  reduccionArt20: {
    maxima: 7302,
    umbral1: 14852,
    umbral2: 17673.52,
    umbral3: 19747.5,
    valorEnUmbral2: 2364.34,
    pendiente1: 1.75,
    pendiente2: 1.14,
  },
  reduccionPensionista: 600,
  reduccionMasDeDosDescendientes: 600,
  reduccionDesempleado: 1200,
  minimoPersonal: 5550,
  minimoMayor65: 1150,
  minimoMayor75: 1400,
  minimoDescendientes: [2400, 2700, 4000, 4500] as const,
  minimoDescendienteMenor3: 2800,
  minimoAscendiente65: 1150,
  minimoAscendiente75: 1400,
  minimoDiscapacidad33a65: 3000,
  minimoDiscapacidad65: 9000,
  gastosAsistencia: 3000,
  incrementoMinimoAnualidades: 1980,
  /** Límites excluyentes de retención (art. 81 RIRPF): [0 descendientes, 1, 2 o más]. */
  limitesExentos: {
    situacion1: [null, 17644, 18694],
    situacion2: [17197, 18130, 19262],
    situacion3: [15876, 16342, 16867],
  } as const,
  limiteCuotaPorcentaje: 0.43,
  limiteCuotaRetribucion: 35200,
  /** Escala de retención: [base desde, cuota acumulada, tipo %]. */
  escala: [
    [0, 0, 19],
    [12450, 2365.5, 24],
    [20200, 4225.5, 30],
    [35200, 8725.5, 37],
    [60000, 17901.5, 45],
    [300000, 125901.5, 47],
  ] as const,
  tipoMinimoInferiorAnio: 2,
  tipoMinimoEspecial: 15,
  /** Minoración por pagos de préstamo de vivienda habitual (RD 1975/2008). */
  prestamoVivienda: { limiteRetribucion: 33007.2, porcentaje: 2 },
  /** Ceuta, Melilla y, en 2026, La Palma (D.A. 57.ª LIRPF). */
  ceutaMelillaLaPalma: { factorCuota: 0.4, tipoMinimoEspecial: 6, tipoMinimoInferiorAnio: 0.8 },
} as const;

/** Cotización del trabajador por cuenta ajena 2026 (Orden PJC/297/2026). */
export const COTIZACION_GENERAL_2026 = {
  fuente: {
    titulo: 'Orden PJC/297/2026 (BOE-A-2026-7296), artículos 2, 3, 4, 33 y cotización adicional de solidaridad',
    url: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-7296',
    estado: 'fuente-leida',
    consultado: '2026-11-30',
  } satisfies FuenteParametros,
  /** Tipos a cargo del trabajador, en %. */
  contingenciasComunes: 4.7,
  desempleoIndefinido: 1.55,
  desempleoTemporal: 1.6,
  formacionProfesional: 0.1,
  mei: 0.15,
  baseMaximaMensual: 5101.2,
  /** Cotización de solidaridad a cargo del trabajador: [hasta retribución mensual, tipo %]. */
  solidaridad: [
    [5611.32, 0.19],
    [7651.8, 0.21],
    [Infinity, 0.24],
  ] as const,
  /** Solo las bases mínimas verificadas (euros/mes). */
  baseMinimaGrupo1: 1989.3,
  baseMinimaGrupo7: 1424.4,
} as const;

/** Salario mínimo interprofesional 2026 (BOE-A-2026-3815). */
export const SMI_2026 = {
  fuente: {
    titulo: 'Real Decreto 126/2026 del salario mínimo interprofesional (BOE-A-2026-3815), artículos 1 y 3',
    url: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-3815',
    estado: 'fuente-leida',
    consultado: '2026-11-30',
  } satisfies FuenteParametros,
  mensual14Pagas: 1221,
  anual: 17094,
} as const;

/** RETA 2026: tramos por rendimiento neto mensual y tipos de cotización. */
export const RETA_2026 = {
  fuente: {
    titulo: 'Orden PJC/297/2026 (BOE-A-2026-7296), artículo 18 y tipos de cese de actividad, formación profesional y MEI del RETA',
    url: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-7296',
    estado: 'fuente-leida',
    consultado: '2026-11-30',
  } satisfies FuenteParametros,
  /**
   * [rendimiento neto mensual hasta (incluido), base mínima, base máxima].
   * El tercer tramo es «menos de 1.166,70»; con céntimos, 1.166,69 es su último valor.
   */
  tramos: [
    [670, 653.59, 718.94],
    [900, 718.95, 900],
    [1166.69, 849.67, 1166.7],
    [1300, 950.98, 1300],
    [1500, 960.78, 1500],
    [1700, 960.78, 1700],
    [1850, 1143.79, 1850],
    [2030, 1209.15, 2030],
    [2330, 1274.51, 2330],
    [2760, 1356.21, 2760],
    [3190, 1437.91, 3190],
    [3620, 1519.61, 3620],
    [4050, 1601.31, 4050],
    [6000, 1732.03, 5101.2],
    [Infinity, 1928.1, 5101.2],
  ] as const,
  /** Los tres primeros tramos forman la «tabla reducida»; los doce siguientes, la «tabla general» (cada una numerada desde 1). */
  tramosTablaReducida: 3,
  /** Suma de contingencias comunes 28,30 + profesionales 1,30 + cese 0,90 + FP 0,10 + MEI 0,90. */
  tipoTotal: 31.5,
} as const;

/**
 * Deducción por gastos genéricos al calcular el rendimiento para cotizar en el RETA (LGSS, art. 308.1.c), regla 2.ª):
 * 7 % con carácter general; 3 % para los incluidos por el art. 305.2 b) (administradores o socios con control efectivo de una
 * sociedad de capital) y e) (socios trabajadores de sociedades laborales con al menos el 50 % familiar), con 90 días de alta.
 * Estos últimos, además, no pueden cotizar por debajo de la base mínima del grupo 7 del Régimen General (art. 308.1.a), regla 4.ª).
 */
export const RETA_GASTOS_GENERICOS = {
  fuente: {
    titulo: 'Ley General de la Seguridad Social (BOE-A-2015-11724), artículo 308.1.c), regla 2.ª, y 308.1.a), regla 4.ª',
    url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724',
    estado: 'fuente-leida',
    consultado: '2026-12-01',
  } satisfies FuenteParametros,
  general: 7,
  societario: 3,
} as const;

/**
 * Impuesto Especial sobre la Electricidad (Ley 38/1992, arts. 97 y 99). Tipo general 5,11269632 % sobre la base del IVA (energía y
 * potencia, sin el propio impuesto), con un mínimo de 1 € por MWh en usos no industriales (0,5 € en industriales).
 * En 2026 hubo rebajas temporales al 0,5 % (mismo mínimo): del 22/03 al 31/05 (Real Decreto-ley 7/2026, art. 40; en junio no se aplicó).
 * Agosto (RDL 18/2026, art. 12), noviembre y diciembre (RDL 25/2026, arts. 20 y 21) quedan al 0,5 % solo si el IPC de la electricidad
 * de dos meses antes supera en más de un 15 % el del año anterior; septiembre no tuvo rebaja. Por eso la app usa el tipo general y
 * pide copiar el de la factura si es otro.
 */
export const IMPUESTO_ELECTRICIDAD = {
  fuente: {
    titulo: 'Ley 38/1992 de Impuestos Especiales (BOE-A-1992-28741), arts. 97 y 99; Reales Decretos-leyes 7/2026, 18/2026 y 25/2026',
    url: 'https://www.boe.es/buscar/act.php?id=BOE-A-1992-28741',
    estado: 'fuente-leida',
    consultado: '2026-12-01',
  } satisfies FuenteParametros,
  tipoGeneral: 5.11269632,
  /** Rebaja temporal de 2026 (RDL 7/2026, art. 40), del 22/03 al 31/05; condicionada al IPC en agosto, noviembre y diciembre. */
  tipoReducido2026: 0.5,
  /** Cuota mínima en euros por MWh: usos no industriales (vivienda) e industriales. */
  minimoEurMwh: { otrosUsos: 1, industrial: 0.5 },
} as const;

/** IVA 2026 (AEAT). */
export const IVA_2026 = {
  fuente: {
    titulo: 'AEAT. Tipos impositivos en el IVA 2026 (copia en docs/fuentes/aeat-tipos-iva-2026.txt)',
    estado: 'fuente-leida',
    consultado: '2026-11-27',
  } satisfies FuenteParametros,
  general: 21,
  /** Electricidad con potencia contratada ≤ 10 kW: 10 % solo del 22/03 al 31/05/2026. */
  electricidadReducido: { tipo: 10, desde: '2026-03-22', hasta: '2026-05-31', potenciaMaximaKw: 10 },
} as const;

/** Retención sobre rendimientos de actividades profesionales (AEAT). */
export const RETENCION_PROFESIONAL_2026 = {
  fuente: {
    titulo: 'AEAT. Cuadro de tipos de retención 2026',
    url: 'https://sede.agenciatributaria.gob.es/Sede/Retenciones.shtml',
    estado: 'fuente-leida',
    consultado: '2026-11-27',
  } satisfies FuenteParametros,
  general: 15,
  /** En el año de inicio de la actividad y en los dos siguientes. */
  inicioActividad: 7,
} as const;

/** Recomendación de reserva de agua (Protecció Civil de la Generalitat de Catalunya). */
export const AGUA_EMERGENCIA = {
  fuente: {
    titulo: 'Protecció Civil (Generalitat de Catalunya). Equipo de emergencias',
    url: 'https://interior.gencat.cat/es/arees_dactuacio/proteccio_civil/consells_autoproteccio_emergencia/preparat_per_les_emergencies/equip_emergencies/',
    estado: 'fuente-leida',
    consultado: '2026-11-27',
  } satisfies FuenteParametros,
  litrosPersonaDiaMinimo: 1.5,
  /** Objetivo de autosuficiencia de la UE: 72 horas. */
  diasAutosuficienciaUE: 3,
} as const;

/** Referencia para mostrar una fuente de parámetros, con su estado de verificación en el texto. */
export function referenciaFuente(f: FuenteParametros): { label: string; url?: string } {
  const estado = f.estado === 'pendiente-recomprobar' ? ' (pendiente de recomprobar)' : '';
  return { label: f.titulo + estado, url: f.url };
}
