import {
  BONO_SOCIAL_ELECTRICO as BONO_SOCIAL,
  DEDUCCION_MATERNIDAD as MATERNIDAD,
  DEDUCCION_NACIMIENTO_ANDALUCIA as NACIMIENTO_ANDALUCIA,
  DEDUCCION_NACIMIENTO_CATALUNA as NACIMIENTO_CATALUNA,
  DEDUCCION_NACIMIENTO_VALENCIANA as NACIMIENTO_VALENCIANA,
  INGRESO_MINIMO_VITAL as IMV,
  IPREM,
  NACIMIENTO_CUIDADO_MENOR as NACIMIENTO,
  NATALIDAD_COMUNIDAD_MADRID as NATALIDAD_MADRID,
  PENSION_NO_CONTRIBUTIVA as PNC,
  PRESTACION_DESEMPLEO as PARO,
  SMI,
  SUBSIDIO_DESEMPLEO as SUBSIDIO,
} from '@ca/calculators';
import { formatEur } from '@ca/utilities';

/**
 * Evaluación orientativa de ayudas estatales: indica si una ayuda *podría* corresponder y por qué; nunca garantiza la concesión.
 * Las cuantías y requisitos salen de la capa de datos (`data/normativa/`), cada uno con su fuente oficial; aquí solo está la lógica.
 */

/** Complemento de Ayuda para la Infancia: cuantías por menor y límites respecto al IMV. */
const CAPI = IMV.complementoInfancia;

const enlace = (f: { titulo: string; url?: string }) => ({ label: f.titulo, url: f.url ?? '' });
export {
  IMV,
  IPREM,
  NACIMIENTO,
  PARO,
  SUBSIDIO,
  PNC,
  SMI,
  BONO_SOCIAL,
  CAPI,
  MATERNIDAD,
  NATALIDAD_MADRID,
  NACIMIENTO_ANDALUCIA,
  NACIMIENTO_VALENCIANA,
  NACIMIENTO_CATALUNA,
};
export const FUENTES = {
  imv: enlace(IMV.fuente),
  nacimiento: enlace(NACIMIENTO.fuente),
  paro: enlace(PARO.fuente),
  subsidio: enlace(SUBSIDIO.fuente),
  iprem: enlace(IPREM.fuente),
  pnc: enlace(PNC.fuente),
  bonoSocial: enlace(BONO_SOCIAL.fuente),
  maternidad: enlace(MATERNIDAD.fuente),
  natalidadMadrid: enlace(NATALIDAD_MADRID.fuente),
  nacimientoAndalucia: enlace(NACIMIENTO_ANDALUCIA.fuente),
  nacimientoValenciana: enlace(NACIMIENTO_VALENCIANA.fuente),
  nacimientoCataluna: enlace(NACIMIENTO_CATALUNA.fuente),
};

/** Comunidades y ciudades autónomas. Las ayudas autonómicas se muestran solo a quien vive en la suya. */
export const COMUNIDADES = [
  { value: '', label: 'Prefiero no decirlo' },
  { value: 'andalucia', label: 'Andalucía' },
  { value: 'aragon', label: 'Aragón' },
  { value: 'asturias', label: 'Asturias' },
  { value: 'baleares', label: 'Illes Balears' },
  { value: 'canarias', label: 'Canarias' },
  { value: 'cantabria', label: 'Cantabria' },
  { value: 'castilla-leon', label: 'Castilla y León' },
  { value: 'castilla-la-mancha', label: 'Castilla-La Mancha' },
  { value: 'cataluna', label: 'Cataluña' },
  { value: 'valenciana', label: 'Comunitat Valenciana' },
  { value: 'extremadura', label: 'Extremadura' },
  { value: 'galicia', label: 'Galicia' },
  { value: 'madrid', label: 'Comunidad de Madrid' },
  { value: 'murcia', label: 'Región de Murcia' },
  { value: 'navarra', label: 'Navarra' },
  { value: 'pais-vasco', label: 'País Vasco' },
  { value: 'rioja', label: 'La Rioja' },
  { value: 'ceuta', label: 'Ceuta' },
  { value: 'melilla', label: 'Melilla' },
];
/** Comunidades cuyas ayudas ya están revisadas en la fuente oficial. */
export const COMUNIDADES_REVISADAS = [NATALIDAD_MADRID.ambito, NACIMIENTO_ANDALUCIA.ambito, NACIMIENTO_VALENCIANA.ambito, NACIMIENTO_CATALUNA.ambito];
export const SOLICITUD = { imv: IMV.solicitud, paro: PARO.solicitud, subsidio: SUBSIDIO.solicitud };

export interface Situacion {
  edad: number;
  adultos: number;
  /** Menores por edad cumplida a 1 de enero. */
  menores0a2: number;
  menores3a5: number;
  menores6a17: number;
  /** Un solo adulto con los menores a su cargo exclusivo. */
  monoparental: boolean;
  /** Ingresos medios mensuales del hogar el año pasado (incluidas pensiones y prestaciones). */
  ingresosMes: number;
  /** Patrimonio neto del hogar sin contar la vivienda habitual. */
  patrimonio: number;
  /** Residencia legal y efectiva en España al menos el último año. */
  residenciaUnAnio: boolean;
  /** Va a tener o acaba de tener un hijo (o adopción o acogimiento) y trabaja de alta. */
  nacimiento: boolean;
  diasCotizados7: number;
  diasCotizadosVida: number;
  /** Ha perdido el empleo (despido, fin de contrato…). */
  sinEmpleo: boolean;
  diasCotizadosParo6: number;
  /** Comunidad autónoma donde vive ('' si no lo dice). */
  comunidad: string;
  /** Es la madre (para las ayudas a la maternidad). */
  madre: boolean;
  /** Está embarazada (desde la semana 21), tiene un bebé de menos de 2 años o ha adoptado. */
  bebe: boolean;
  /** Ha vivido en la Comunidad de Madrid al menos 5 de los últimos 10 años. */
  residenciaMadrid5de10: boolean;
  /** Trabaja de alta (o trabajó al menos 30 días tras el nacimiento) o cobraba el paro cuando nació el hijo. */
  altaOParo: boolean;
}

export type Estado = 'podria' | 'no' | 'revisar';
export interface Resultado {
  id:
    | 'imv'
    | 'capi'
    | 'nacimiento'
    | 'paro'
    | 'subsidio'
    | 'pnc'
    | 'bono-social'
    | 'maternidad'
    | 'natalidad-madrid'
    | 'nacimiento-andalucia'
    | 'nacimiento-valenciana'
    | 'nacimiento-cataluna';
  nombre: string;
  /** «Estatal» o el nombre de la comunidad autónoma. */
  ambito: string;
  organismo: string;
  estado: Estado;
  /** Una frase con la estimación o la cuantía de referencia. */
  cuantia: string;
  motivos: string[];
  fuente: { label: string; url: string };
  solicitud?: string;
}

/** Importe en euros, sin «,00» cuando es redondo («115 €», «80,50 €»). */
const eur = (v: number) => formatEur(v, Number.isInteger(v) ? 0 : 2);
/** Un múltiplo (3 = 300 %) escrito como porcentaje. */
const pct = (m: number) => `${Math.round(m * 100)} %`;
export const menores = (s: Situacion) => s.menores0a2 + s.menores3a5 + s.menores6a17;
const miembros = (s: Situacion) => Math.max(1, s.adultos) + menores(s);

/** Renta garantizada mensual del IMV según el hogar. */
export function rentaGarantizada(s: Situacion): number {
  const factor = Math.min(IMV.maximo, 1 + IMV.incrementoMiembro * (miembros(s) - 1));
  const mono = s.monoparental && s.adultos <= 1 && menores(s) > 0 ? IMV.monoparental * IMV.individual : 0;
  return Math.round((IMV.individual * factor + mono) * 100) / 100;
}

/** Límite de patrimonio del IMV según el hogar. */
export function limitePatrimonio(s: Situacion): number {
  const escala = Math.min(IMV.escalaMaxima, 1 + IMV.escalaPatrimonio * (miembros(s) - 1));
  return Math.round(IMV.patrimonioIndividual * escala * 100) / 100;
}

function imv(s: Situacion): Resultado {
  const r = rentaGarantizada(s);
  const motivos: string[] = [];
  let estado: Estado = 'podria';
  if (!s.residenciaUnAnio) {
    estado = 'no';
    motivos.push('Hace falta residencia legal y efectiva en España durante al menos el año anterior (con excepciones para menores y víctimas).');
  }
  if (s.edad < IMV.edadMinimaTitular) {
    estado = estado === 'no' ? 'no' : 'revisar';
    motivos.push('La persona titular debe tener al menos 23 años, salvo excepciones (por ejemplo, con hijos a cargo).');
  }
  if (s.ingresosMes > r - IMV.margen) {
    estado = 'no';
    motivos.push(`Los ingresos del hogar (${eur(s.ingresosMes)} al mes) no quedan por debajo de la renta garantizada para tu hogar (${eur(r)}).`);
  }
  if (s.patrimonio >= limitePatrimonio(s)) {
    estado = 'no';
    motivos.push(`El patrimonio sin la vivienda habitual supera el límite para tu hogar (${eur(limitePatrimonio(s))}).`);
  }
  if (estado === 'podria') motivos.push('Cumples, según tus respuestas, los requisitos de residencia, ingresos y patrimonio.');
  const importe = r - s.ingresosMes;
  return {
    id: 'imv',
    nombre: 'Ingreso Mínimo Vital',
    ambito: 'Estatal',
    organismo: 'Seguridad Social',
    estado,
    cuantia:
      estado === 'no'
        ? `Renta garantizada para tu hogar: ${eur(r)} al mes.`
        : `Unos ${eur(Math.max(0, importe))} al mes (renta garantizada de ${eur(r)} menos los ingresos del hogar).`,
    motivos,
    fuente: FUENTES.imv,
    solicitud: SOLICITUD.imv,
  };
}

function capi(s: Situacion): Resultado {
  const n = menores(s);
  const importe = s.menores0a2 * CAPI.menor3 + s.menores3a5 * CAPI.de3a6 + s.menores6a17 * CAPI.de6a18;
  const limIngresos = rentaGarantizada(s) * CAPI.ingresos;
  const limPatrimonio = limitePatrimonio(s) * CAPI.patrimonio;
  const motivos: string[] = [];
  let estado: Estado = 'podria';
  if (n === 0) {
    estado = 'no';
    motivos.push('Es para hogares con menores de edad.');
  } else {
    if (!s.residenciaUnAnio) {
      estado = 'no';
      motivos.push('Hace falta residencia legal y efectiva en España durante al menos el año anterior.');
    }
    if (s.ingresosMes >= limIngresos) {
      estado = 'no';
      motivos.push(`Los ingresos deben ser inferiores al ${pct(CAPI.ingresos)} de la renta garantizada del IMV para tu hogar (${eur(limIngresos)} al mes).`);
    }
    if (s.patrimonio >= limPatrimonio) {
      estado = 'no';
      motivos.push(`El patrimonio debe ser inferior al ${pct(CAPI.patrimonio)} del límite del IMV para tu hogar (${eur(limPatrimonio)}).`);
    }
    if (estado === 'podria') motivos.push('Con menores en casa y, según tus respuestas, ingresos y patrimonio por debajo de los límites.');
  }
  return {
    id: 'capi',
    nombre: 'Complemento de Ayuda para la Infancia',
    ambito: 'Estatal',
    organismo: 'Seguridad Social',
    estado,
    cuantia: n
      ? `${eur(importe)} al mes por ${n === 1 ? 'tu menor' : `tus ${n} menores`}.`
      : `${eur(CAPI.menor3)} al mes por menor de 3 años, ${eur(CAPI.de3a6)} de 3 a 5 años y ${eur(CAPI.de6a18)} de 6 a 17 años.`,
    motivos,
    fuente: FUENTES.imv,
    solicitud: SOLICITUD.imv,
  };
}

function nacimiento(s: Situacion): Resultado {
  const motivos: string[] = [];
  let estado: Estado = 'podria';
  if (!s.nacimiento) {
    estado = 'no';
    motivos.push('Es para personas trabajadoras que tienen un hijo, adoptan o acogen.');
  } else if (s.edad < NACIMIENTO.sinCotizacionHasta) {
    motivos.push('Con menos de 21 años no se exige un periodo mínimo de cotización. Debes estar de alta en la Seguridad Social.');
  } else {
    const t = s.edad < NACIMIENTO.tramo2.hasta ? NACIMIENTO.tramo2 : NACIMIENTO.tramo3;
    if (s.diasCotizados7 >= t.dias7 || s.diasCotizadosVida >= t.diasVida) {
      motivos.push(`Tienes la cotización mínima para tu edad: ${t.dias7} días en los últimos 7 años o ${t.diasVida} en toda tu vida laboral.`);
    } else {
      estado = 'no';
      motivos.push(`Para tu edad hacen falta ${t.dias7} días cotizados en los últimos 7 años o ${t.diasVida} en toda tu vida laboral.`);
    }
  }
  const semanas = s.monoparental ? NACIMIENTO.semanasMonoparental : NACIMIENTO.semanas;
  return {
    id: 'nacimiento',
    nombre: 'Prestación por nacimiento y cuidado de menor',
    ambito: 'Estatal',
    organismo: 'Seguridad Social',
    estado,
    cuantia: `El ${NACIMIENTO.porcentajeBaseReguladora} % de tu base reguladora (tu base de cotización) durante el permiso: ${semanas} semanas${s.monoparental ? ' en familias monoparentales' : ''}.`,
    motivos,
    fuente: FUENTES.nacimiento,
  };
}

function paro(s: Situacion): Resultado {
  const motivos: string[] = [];
  let estado: Estado = 'podria';
  if (!s.sinEmpleo) {
    estado = 'no';
    motivos.push('Es para quien ha perdido su empleo (o ve reducida su jornada) y está en situación legal de desempleo.');
  } else if (s.diasCotizadosParo6 < PARO.diasCotizados6) {
    estado = 'no';
    motivos.push(
      `Hacen falta al menos ${PARO.diasCotizados6} días cotizados por desempleo en los 6 años anteriores. Con menos, mira el subsidio por desempleo.`,
    );
  } else {
    motivos.push(`Tienes, según tus respuestas, al menos ${PARO.diasCotizados6} días cotizados por desempleo en los últimos 6 años.`);
    motivos.push(`Debes inscribirte como demandante de empleo y pedirla en los ${PARO.plazoDiasHabiles} días hábiles siguientes al último día trabajado.`);
  }
  return {
    id: 'paro',
    nombre: 'Prestación contributiva por desempleo (paro)',
    ambito: 'Estatal',
    organismo: 'SEPE',
    estado,
    cuantia: `El ${PARO.porcentajePrimeros} % de tu base reguladora los primeros ${PARO.diasPrimerTramo} días y el ${PARO.porcentajeResto} % después, con un mínimo y un máximo legales. La duración depende de lo cotizado.`,
    motivos,
    fuente: FUENTES.paro,
    solicitud: SOLICITUD.paro,
  };
}

/** Límite mensual de rentas del subsidio: un % del SMI sin la parte de las pagas extra. */
export const limiteRentasSubsidio = () => Math.round(SMI.mensual14Pagas * SUBSIDIO.rentasPctSmi) / 100;

/** Cuantía mensual del subsidio para un % del IPREM mensual. */
export const subsidioMes = (pct: number) => Math.round(IPREM.mensual * pct) / 100;

function subsidio(s: Situacion): Resultado {
  const motivos: string[] = [];
  let estado: Estado = 'podria';
  const limite = limiteRentasSubsidio();
  const [p1, p2, p3] = SUBSIDIO.porcentajesIprem;
  const familia = s.adultos > 1 || menores(s) > 0;
  if (!s.sinEmpleo) {
    estado = 'no';
    motivos.push('Es para quien está en paro e inscrito como demandante de empleo.');
  } else if (s.diasCotizadosParo6 >= PARO.diasCotizados6) {
    estado = 'no';
    motivos.push('Con tu cotización te corresponde primero la prestación contributiva. Si la agotas, podrías pasar al subsidio.');
  } else if (s.diasCotizadosParo6 < SUBSIDIO.diasCotizadosMinimos) {
    estado = 'no';
    motivos.push(`Sin haber cobrado la prestación, hacen falta al menos ${SUBSIDIO.diasCotizadosMinimos} días cotizados.`);
  } else {
    const tramo = [...SUBSIDIO.duracionPorCotizacion].reverse().find((t) => s.diasCotizadosParo6 >= t.dias);
    if (tramo) {
      const meses =
        familia && tramo.mesesConFamilia !== tramo.meses
          ? `${tramo.meses} meses, o ${tramo.mesesConFamilia} con responsabilidades familiares`
          : `${tramo.meses} meses`;
      motivos.push(`Con ${tramo.dias} días cotizados o más, dura hasta ${meses}.`);
    }
    if (s.ingresosMes / miembros(s) > limite) {
      estado = 'revisar';
      motivos.push(
        `Tus rentas del mes anterior a pedirlo no pueden pasar de ${eur(limite)} (el ${SUBSIDIO.rentasPctSmi} % del salario mínimo sin pagas extra); con familia, cuenta la media por miembro. Con los ingresos que has indicado, no llegaría.`,
      );
    } else if (miembros(s) > 1 && s.ingresosMes > limite) {
      estado = 'revisar';
      motivos.push(
        `La media por miembro del hogar no pasa de ${eur(limite)} al mes, pero eso solo cuenta con responsabilidades familiares (cónyuge o pareja e hijos que conviven contigo, no compañeros de piso). Si no, cuentan tus propias rentas, que tampoco pueden pasar de ${eur(limite)}.`,
      );
    } else {
      motivos.push(
        `Tus rentas, según tus respuestas, no pasan de ${eur(limite)} al mes por persona (el ${SUBSIDIO.rentasPctSmi} % del salario mínimo sin pagas extra).`,
      );
    }
    motivos.push(
      `Debes inscribirte como demandante de empleo, firmar el acuerdo de actividad y pedirlo en los ${SUBSIDIO.plazoDiasHabiles} días hábiles siguientes.`,
    );
  }
  return {
    id: 'subsidio',
    nombre: 'Subsidio por desempleo',
    ambito: 'Estatal',
    organismo: 'SEPE',
    estado,
    cuantia: `${eur(subsidioMes(p1))} al mes los primeros 180 días, ${eur(subsidioMes(p2))} hasta el día 360 y ${eur(subsidioMes(p3))} después (el ${p1}, ${p2} y ${p3} % del IPREM).`,
    motivos,
    fuente: FUENTES.subsidio,
    solicitud: SOLICITUD.subsidio,
  };
}

/** Límite anual de ingresos de la PNC para quien vive con otras personas (sin el aumento por convivir con hijos o padres). */
export function limiteIngresosPnc(convivientes: number): number {
  return Math.round(PNC.importeAnual * (1 + (PNC.porcentajeConviviente / 100) * (Math.max(1, convivientes) - 1)) * 100) / 100;
}

function pnc(s: Situacion): Resultado {
  const motivos: string[] = [];
  let estado: Estado = 'podria';
  const anual = s.ingresosMes * 12;
  const n = miembros(s);
  const limite = limiteIngresosPnc(n);
  if (s.edad < PNC.edadMinima) {
    estado = 'no';
    motivos.push(`Es para personas de ${PNC.edadMinima} años o más.`);
  } else if (anual >= limite * (n > 1 ? PNC.multiplicadorFamiliaDirecta : 1)) {
    estado = 'no';
    motivos.push(
      n > 1
        ? `Los ingresos de quienes conviven contigo superan el límite (${eur(limite)} al año, o ${eur(limite * PNC.multiplicadorFamiliaDirecta)} si convives con tus hijos o tus padres).`
        : `Tus ingresos deben ser inferiores a ${eur(PNC.importeAnual)} al año.`,
    );
  } else if (anual >= limite) {
    estado = 'revisar';
    motivos.push(
      `Los ingresos del hogar pasan de ${eur(limite)} al año: solo podría corresponderte si convives con tus hijos o tus padres (entonces el límite es ${eur(limite * PNC.multiplicadorFamiliaDirecta)}).`,
    );
  } else if (n > 1 && anual >= PNC.importeAnual) {
    estado = 'revisar';
    motivos.push(
      `Los ingresos del hogar quedan por debajo del límite, pero tus propios ingresos también tienen que ser inferiores a ${eur(PNC.importeAnual)} al año.`,
    );
  } else {
    motivos.push('Tienes la edad y, según tus respuestas, los ingresos del hogar quedan por debajo del límite.');
  }
  if (estado !== 'no') {
    motivos.push(
      `Hace falta haber vivido legalmente en España ${PNC.aniosResidencia} años desde los 16, los ${PNC.aniosResidenciaInmediatos} últimos seguidos. La gestiona el IMSERSO o, donde tiene transferidos sus servicios, tu comunidad autónoma.`,
    );
  }
  return {
    id: 'pnc',
    nombre: 'Pensión no contributiva de jubilación',
    ambito: 'Estatal',
    organismo: 'IMSERSO o tu comunidad autónoma',
    estado,
    cuantia: `Hasta ${eur(PNC.importeAnual)} al año. Se descuenta lo que tus ingresos propios pasen del ${PNC.ingresosCompatiblesPct} % de esa cifra; como mínimo, el ${PNC.minimoPct} %.`,
    motivos,
    fuente: FUENTES.pnc,
  };
}

/** Renta máxima del hogar para el bono social, en veces el IPREM anual de 14 pagas (sin circunstancias especiales). */
export function multiploBonoSocial(s: Situacion): number {
  const adultos = Math.max(1, s.adultos);
  const m = BONO_SOCIAL.multiplicadorBase + BONO_SOCIAL.porAdulto * (adultos - 1) + BONO_SOCIAL.porMenor * menores(s);
  const mono = s.monoparental && s.adultos <= 1 && menores(s) > 0 ? BONO_SOCIAL.circunstanciaEspecial : 0;
  return Math.round((m + mono) * 10) / 10;
}

/** Renta anual máxima del hogar para el bono social, en euros (veces el IPREM de 14 pagas). */
export const umbralBonoSocial = (s: Situacion) => Math.round(multiploBonoSocial(s) * IPREM.anual14 * 100) / 100;

function bonoSocial(s: Situacion): Resultado {
  const B = BONO_SOCIAL;
  const veces = (v: number) => v.toLocaleString('es-ES', { maximumFractionDigits: 1 });
  const m = multiploBonoSocial(s);
  const umbral = umbralBonoSocial(s);
  const anual = s.ingresosMes * 12;
  const severo = anual <= (umbral * B.severoPct) / 100;
  const motivos: string[] = [];
  let estado: Estado = 'podria';
  if (anual <= umbral) {
    motivos.push(
      `Los ingresos del hogar (${eur(anual)} al año) no pasan de ${eur(umbral)} (${veces(m)} veces el IPREM de 14 pagas para tu hogar)${severo ? `; al no llegar a la mitad, serías vulnerable severo (${B.descuentoSevero} %)` : ''}.`,
    );
  } else {
    estado = 'revisar';
    motivos.push(
      `Los ingresos del hogar (${eur(anual)} al año) pasan de ${eur(umbral)} (${veces(m)} veces el IPREM de 14 pagas). Aun así podrías tenerlo si se da una circunstancia especial, que sube el límite en ${B.circunstanciaEspecial} vez el IPREM (${eur(IPREM.anual14 * B.circunstanciaEspecial)}), o por otra vía (abajo).`,
    );
  }
  motivos.push('Tienes que tener contratada la tarifa regulada (PVPC) con una comercializadora de referencia, a tu nombre y en tu vivienda habitual.');
  motivos.push(
    `Circunstancias especiales: discapacidad igual o superior al 33 %, ser víctima de violencia de género o terrorismo, dependencia de grado II o III o electrodependencia${s.monoparental ? '' : ', o familia monoparental'}.`,
  );
  motivos.push(
    `También puedes tenerlo, sin mirar la renta, con título de familia numerosa, si alguien del hogar cobra el Ingreso Mínimo Vital o si todos los que tienen ingresos cobran la pensión mínima de jubilación o incapacidad permanente y no tienen más de ${eur(B.otrosIngresosPensionistas)} al año de otros ingresos.`,
  );
  return {
    id: 'bono-social',
    nombre: 'Bono social eléctrico',
    ambito: 'Estatal',
    organismo: 'Comercializadora de referencia',
    estado,
    cuantia: `Un ${estado === 'podria' && severo ? B.descuentoSevero : B.descuento} % de descuento en la factura de la luz${estado === 'podria' && severo ? '' : ` (${B.descuentoSevero} % si eres vulnerable severo)`}, con un límite de consumo.`,
    motivos,
    fuente: FUENTES.bonoSocial,
  };
}

function maternidad(s: Situacion): Resultado {
  const motivos: string[] = [];
  let estado: Estado = 'podria';
  if (!s.madre) {
    estado = 'no';
    motivos.push('Es para la madre (o, si ella falta o el padre tiene la custodia exclusiva, para el padre o tutor).');
  } else if (s.menores0a2 === 0) {
    estado = 'no';
    motivos.push(`Hace falta un hijo menor de ${MATERNIDAD.edadHijoMaxima} años (o adoptado o acogido en los últimos ${MATERNIDAD.edadHijoMaxima}).`);
  } else if (!s.altaOParo) {
    estado = 'no';
    motivos.push(
      `Tienes que trabajar de alta (con al menos ${MATERNIDAD.diasCotizados} días cotizados) o haber cobrado el paro (prestación o subsidio) cuando nació tu hijo.`,
    );
  } else {
    motivos.push('Tienes, según tus respuestas, un hijo menor de 3 años y trabajas de alta o cobrabas el paro al nacer.');
    motivos.push(`Hasta ${eur(MATERNIDAD.guarderiaAnual)} más al año si pagas guardería o un centro de educación infantil autorizado.`);
    motivos.push('Los meses en que se cobre el Complemento de Ayuda para la Infancia por ese hijo no cuentan.');
    motivos.push('Puedes pedir a la Agencia Tributaria cobrarla por adelantado cada mes, o aplicarla en la declaración de la renta.');
  }
  return {
    id: 'maternidad',
    nombre: 'Deducción por maternidad',
    ambito: 'Estatal',
    organismo: 'Agencia Tributaria',
    estado,
    cuantia: `${eur(MATERNIDAD.importeMensual * Math.max(1, s.menores0a2))} al mes (${eur(MATERNIDAD.importeAnual)} al año por cada hijo menor de 3 años).`,
    motivos,
    fuente: FUENTES.maternidad,
  };
}

function natalidadMadrid(s: Situacion): Resultado {
  const N = NATALIDAD_MADRID;
  const motivos: string[] = [];
  let estado: Estado = 'podria';
  const rentaAnual = s.ingresosMes * 12;
  if (!s.madre || !s.bebe) {
    estado = 'no';
    motivos.push(`Es para madres embarazadas (desde la semana ${N.semanaEmbarazoDesde}), con un bebé de menos de ${N.mesesHasta} meses o que han adoptado.`);
  } else if (s.edad > N.edadMaxima) {
    estado = 'no';
    motivos.push(`Hay que tener ${N.edadMaxima} años o menos al pedirla.`);
  } else if (!s.residenciaMadrid5de10) {
    estado = 'no';
    motivos.push(`Hay que haber vivido en la Comunidad de Madrid al menos ${N.aniosResidencia} de los últimos ${N.aniosVentana} años y estar empadronada.`);
  } else if (rentaAnual >= N.rentaConjunta || (s.adultos <= 1 && rentaAnual >= N.rentaIndividual)) {
    estado = 'no';
    motivos.push(`Los ingresos deben ser inferiores a ${eur(N.rentaIndividual)} (declaración individual) o ${eur(N.rentaConjunta)} (conjunta).`);
  } else if (rentaAnual >= N.rentaIndividual) {
    estado = 'revisar';
    motivos.push(
      `Con declaración conjunta el límite es ${eur(N.rentaConjunta)}; con declaración individual, ${eur(N.rentaIndividual)} y cuentan solo tus ingresos.`,
    );
  } else {
    motivos.push('Cumples, según tus respuestas, la edad, la residencia y el límite de ingresos.');
  }
  if (estado !== 'no') {
    motivos.push(
      'Necesitas certificado (no volante) de empadronamiento, DNI o NIE, la declaración de la renta (o autorizar su consulta) y, si estás embarazada, un informe médico.',
    );
    motivos.push('Se cobra desde el mes en que la pides: cuanto antes, más meses.');
  }
  return {
    id: 'natalidad-madrid',
    nombre: 'Ayuda a la natalidad',
    ambito: 'Comunidad de Madrid',
    organismo: 'Comunidad de Madrid',
    estado,
    cuantia: `${eur(N.importeMensual)} al mes por hijo, desde que la pides hasta que cumple ${N.mesesHasta} meses.`,
    motivos,
    fuente: FUENTES.natalidadMadrid,
    solicitud: N.solicitud,
  };
}

/**
 * Hijo para las deducciones por nacimiento: `si` si va a nacer o acaba de nacer (o de adoptarse); `quizas` si solo sabemos que hay un menor
 * de 0 a 2 años (puede haber nacido antes del año que cuenta); `no` si no hay ninguno.
 */
const hijoReciente = (s: Situacion): 'si' | 'quizas' | 'no' => (s.nacimiento || s.bebe ? 'si' : s.menores0a2 > 0 ? 'quizas' : 'no');

function nacimientoAndalucia(s: Situacion): Resultado {
  const A = NACIMIENTO_ANDALUCIA;
  const motivos: string[] = [];
  let estado: Estado = 'podria';
  const hijo = hijoReciente(s);
  if (hijo === 'no') {
    estado = 'no';
    motivos.push('Es para quien tiene un hijo, lo adopta o acoge a un menor.');
  } else {
    if (hijo === 'quizas') estado = 'revisar';
    motivos.push(
      `Se aplica en la declaración de la renta del año en que nace, se adopta o se acoge al menor, por cada hijo${hijo === 'quizas' ? ': si tu hijo nació otro año, ya no' : ''}.`,
    );
    motivos.push(
      `Si vives en un municipio con problemas de despoblación, son ${eur(A.importeDespoblacion)}; en partos o adopciones múltiples, ${eur(A.incrementoMultiple)} más por hijo.`,
    );
    motivos.push(
      'Si los dos progenitores tienen derecho, se reparte a partes iguales. No se suma a las deducciones por adopción internacional ni por familia numerosa.',
    );
  }
  return {
    id: 'nacimiento-andalucia',
    nombre: 'Deducción por nacimiento o adopción',
    ambito: 'Andalucía',
    organismo: 'Junta de Andalucía',
    estado,
    cuantia: `${eur(A.importe)} por hijo en el IRPF (${eur(A.importeDespoblacion)} en municipios con problemas de despoblación).`,
    motivos,
    fuente: FUENTES.nacimientoAndalucia,
  };
}

function nacimientoValenciana(s: Situacion): Resultado {
  const V = NACIMIENTO_VALENCIANA;
  const motivos: string[] = [];
  let estado: Estado = 'podria';
  const orden = Math.min(3, Math.max(1, menores(s)));
  const importe = V.importes[orden - 1];
  const conjunta = s.adultos > 1;
  const [completa, limite] = conjunta ? [V.completaConjunta, V.limiteConjunta] : [V.completaIndividual, V.limiteIndividual];
  const anual = s.ingresosMes * 12;
  const hijo = hijoReciente(s);
  if (hijo === 'no') {
    estado = 'no';
    motivos.push(`Es para quien tiene o adopta un hijo; se aplica el año del nacimiento y los ${V.aniosSiguientes} siguientes.`);
  } else {
    if (hijo === 'quizas') {
      estado = 'revisar';
      motivos.push(`Solo si tu hijo nació o lo adoptaste este año o en los ${V.aniosSiguientes} anteriores.`);
    }
    if (anual >= completa) {
      estado = 'revisar';
      motivos.push(
        `Depende de tu base liquidable (lo que queda de tus ingresos tras las reducciones del IRPF): completa por debajo de ${eur(completa)}, menor entre ${eur(completa)} y ${eur(limite)}, y nada por encima${conjunta ? ' (tributación conjunta)' : ' (tributación individual)'}. Tus ingresos están por encima de ${eur(completa)}: mira tu última declaración.`,
      );
    } else {
      motivos.push(
        `Tus ingresos, según tus respuestas, quedan por debajo de ${eur(completa)}${conjunta ? ' (tributación conjunta)' : ''}: deducción completa.`,
      );
    }
    motivos.push(
      `Se aplica el año del nacimiento o la adopción y los ${V.aniosSiguientes} siguientes. Si los dos progenitores tienen derecho, se reparte a partes iguales.`,
    );
  }
  return {
    id: 'nacimiento-valenciana',
    nombre: 'Deducción por nacimiento o adopción',
    ambito: 'Comunitat Valenciana',
    organismo: 'Generalitat Valenciana',
    estado,
    cuantia: `${eur(V.importes[0])} por el primer hijo, ${eur(V.importes[1])} por el segundo y ${eur(V.importes[2])} por el tercero o siguientes, al año en el IRPF${estado === 'no' ? '' : ` (con ${menores(s) || 1} ${menores(s) > 1 ? 'hijos menores' : 'hijo'}, ${eur(importe)} por el último)`}.`,
    motivos,
    fuente: FUENTES.nacimientoValenciana,
  };
}

function nacimientoCataluna(s: Situacion): Resultado {
  const C = NACIMIENTO_CATALUNA;
  const motivos: string[] = [];
  let estado: Estado = 'podria';
  const solo = s.monoparental && s.adultos <= 1;
  const hijo = hijoReciente(s);
  if (hijo === 'no') {
    estado = 'no';
    motivos.push('Es para quien tiene un hijo, lo adopta o acoge a un menor.');
  } else {
    if (hijo === 'quizas') estado = 'revisar';
    motivos.push(
      `Se aplica en la declaración de la renta del año del nacimiento, la adopción o el acogimiento${hijo === 'quizas' ? ': si tu hijo nació otro año, ya no' : ''}.`,
    );
    motivos.push(
      solo
        ? `En una familia monoparental, ${eur(C.monoparental)} en tu declaración.`
        : `${eur(C.individual)} en la declaración individual de cada progenitor, o ${eur(C.conjunta)} en la conjunta.`,
    );
    motivos.push('La deducción por adopción no se suma a la de acogimiento.');
  }
  return {
    id: 'nacimiento-cataluna',
    nombre: 'Deducción por nacimiento o adopción',
    ambito: 'Cataluña',
    organismo: 'Agència Tributària de Catalunya',
    estado,
    cuantia: solo
      ? `${eur(C.monoparental)} en el IRPF (familia monoparental).`
      : `${eur(C.individual)} por progenitor en el IRPF (${eur(C.conjunta)} en declaración conjunta o en familias monoparentales).`,
    motivos,
    fuente: FUENTES.nacimientoCataluna,
  };
}

const AUTONOMICAS: Record<string, (s: Situacion) => Resultado> = {
  [NACIMIENTO_CATALUNA.ambito]: nacimientoCataluna,
  [NATALIDAD_MADRID.ambito]: natalidadMadrid,
  [NACIMIENTO_ANDALUCIA.ambito]: nacimientoAndalucia,
  [NACIMIENTO_VALENCIANA.ambito]: nacimientoValenciana,
};

export function evaluar(s: Situacion): Resultado[] {
  const orden: Record<Estado, number> = { podria: 0, revisar: 1, no: 2 };
  const autonomica = AUTONOMICAS[s.comunidad];
  const autonomicas = autonomica ? [autonomica(s)] : [];
  return [imv(s), capi(s), nacimiento(s), paro(s), subsidio(s), pnc(s), bonoSocial(s), maternidad(s), ...autonomicas].sort(
    (a, b) => orden[a.estado] - orden[b.estado],
  );
}
