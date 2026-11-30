import { formatEur } from '@ca/utilities';

/**
 * Ayudas estatales con requisitos y cuantías leídos en la fuente oficial (docs/PARAMETROS-VERIFICADOS.md, 30/11/2026).
 * La evaluación es orientativa: indica si una ayuda *podría* corresponder y por qué; nunca garantiza la concesión.
 */

const SS = 'https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/PrestacionesPensionesTrabajadores';
export const FUENTES = {
  imv: { label: 'Seguridad Social · Ingreso Mínimo Vital', url: `${SS}/65850d68-8d06-4645-bde7-05374ee42ac7` },
  nacimiento: { label: 'Seguridad Social · Nacimiento y cuidado de menor', url: `${SS}/6b96a085-4dc0-47af-b2cb-97e00716791e` },
  paro: {
    label: 'SEPE · Prestación contributiva por desempleo',
    url: 'https://www.sepe.es/HomeSepe/prestaciones-desempleo/prestacion-contributiva/prestacion-contributiva-mas-de-un-anyo.html',
  },
} as const;
export const SOLICITUD = {
  imv: 'https://www.seg-social.es/wps/portal/wss/internet/Pensionistas/Servicios/34887/40968/7392fa45-b5db-43ce-b5fd-14f0ef6df73a/solicituddelingresominimovital',
  paro: 'https://sede.sepe.gob.es/portalSede/procedimientos-y-servicios/personas/proteccion-por-desempleo/solicitud-de-prestaciones.html',
} as const;

/** Ingreso Mínimo Vital 2026 (Seguridad Social). */
export const IMV_2026 = {
  /** Renta garantizada mensual para un beneficiario individual. */
  individual: 733.6,
  /** +30 % por miembro adicional desde el segundo, hasta el 220 %. */
  incrementoMiembro: 0.3,
  maximo: 2.2,
  /** Complemento de monoparentalidad: 22 % de la cuantía individual. */
  monoparental: 0.22,
  /** Patrimonio neto (sin vivienda habitual) a partir del cual no hay vulnerabilidad: 3 veces la cuantía individual, por la escala. */
  patrimonioIndividual: 26409.6,
  /** Escala del patrimonio: +0,4 por miembro adicional, hasta 2,6. */
  escalaPatrimonio: 0.4,
  escalaMaxima: 2.6,
  edadMinimaTitular: 23,
  /** Los ingresos deben quedar al menos 10 € por debajo de la renta garantizada. */
  margen: 10,
} as const;

/** Complemento de Ayuda para la Infancia 2026: € al mes por menor según su edad, y límites respecto al IMV. */
export const CAPI_2026 = { menor3: 115, de3a6: 80.5, de6a18: 57.5, ingresos: 3, patrimonio: 1.5 } as const;

/** Nacimiento y cuidado de menor: cotización mínima según la edad (días en los 7 años anteriores o en toda la vida laboral). */
export const NACIMIENTO = {
  sinCotizacionHasta: 21,
  tramo2: { hasta: 26, dias7: 90, diasVida: 180 },
  tramo3: { dias7: 180, diasVida: 360 },
  semanas: 20,
  semanasMonoparental: 34,
} as const;

/** Prestación contributiva por desempleo (SEPE). */
export const PARO = { diasCotizados6: 360, porcentajePrimeros: 70, porcentajeResto: 60, diasPrimerTramo: 180, plazoDiasHabiles: 15 } as const;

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
}

export type Estado = 'podria' | 'no' | 'revisar';
export interface Resultado {
  id: 'imv' | 'capi' | 'nacimiento' | 'paro';
  nombre: string;
  organismo: string;
  estado: Estado;
  /** Una frase con la estimación o la cuantía de referencia. */
  cuantia: string;
  motivos: string[];
  fuente: { label: string; url: string };
  solicitud?: string;
}

const eur = (v: number) => formatEur(v);
export const menores = (s: Situacion) => s.menores0a2 + s.menores3a5 + s.menores6a17;
const miembros = (s: Situacion) => Math.max(1, s.adultos) + menores(s);

/** Renta garantizada mensual del IMV según el hogar. */
export function rentaGarantizada(s: Situacion): number {
  const factor = Math.min(IMV_2026.maximo, 1 + IMV_2026.incrementoMiembro * (miembros(s) - 1));
  const mono = s.monoparental && s.adultos <= 1 && menores(s) > 0 ? IMV_2026.monoparental * IMV_2026.individual : 0;
  return Math.round((IMV_2026.individual * factor + mono) * 100) / 100;
}

/** Límite de patrimonio del IMV según el hogar. */
export function limitePatrimonio(s: Situacion): number {
  const escala = Math.min(IMV_2026.escalaMaxima, 1 + IMV_2026.escalaPatrimonio * (miembros(s) - 1));
  return Math.round(IMV_2026.patrimonioIndividual * escala * 100) / 100;
}

function imv(s: Situacion): Resultado {
  const r = rentaGarantizada(s);
  const motivos: string[] = [];
  let estado: Estado = 'podria';
  if (!s.residenciaUnAnio) {
    estado = 'no';
    motivos.push('Hace falta residencia legal y efectiva en España durante al menos el año anterior (con excepciones para menores y víctimas).');
  }
  if (s.edad < IMV_2026.edadMinimaTitular) {
    estado = estado === 'no' ? 'no' : 'revisar';
    motivos.push('La persona titular debe tener al menos 23 años, salvo excepciones (por ejemplo, con hijos a cargo).');
  }
  if (s.ingresosMes > r - IMV_2026.margen) {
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
  const importe = s.menores0a2 * CAPI_2026.menor3 + s.menores3a5 * CAPI_2026.de3a6 + s.menores6a17 * CAPI_2026.de6a18;
  const limIngresos = rentaGarantizada(s) * CAPI_2026.ingresos;
  const limPatrimonio = limitePatrimonio(s) * CAPI_2026.patrimonio;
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
      motivos.push(`Los ingresos deben ser inferiores al 300 % de la renta garantizada del IMV para tu hogar (${eur(limIngresos)} al mes).`);
    }
    if (s.patrimonio >= limPatrimonio) {
      estado = 'no';
      motivos.push(`El patrimonio debe ser inferior al 150 % del límite del IMV para tu hogar (${eur(limPatrimonio)}).`);
    }
    if (estado === 'podria') motivos.push('Con menores en casa y, según tus respuestas, ingresos y patrimonio por debajo de los límites.');
  }
  return {
    id: 'capi',
    nombre: 'Complemento de Ayuda para la Infancia',
    organismo: 'Seguridad Social',
    estado,
    cuantia: n
      ? `${eur(importe)} al mes por ${n === 1 ? 'tu menor' : `tus ${n} menores`}.`
      : '115 € al mes por menor de 3 años, 80,50 € de 3 a 5 años y 57,50 € de 6 a 17 años.',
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
    organismo: 'Seguridad Social',
    estado,
    cuantia: `El 100 % de tu base reguladora (tu base de cotización) durante el permiso: ${semanas} semanas${s.monoparental ? ' en familias monoparentales' : ''}.`,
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
      'Hacen falta al menos 360 días cotizados por desempleo en los 6 años anteriores. Con menos, puede que te corresponda un subsidio (no incluido aún aquí).',
    );
  } else {
    motivos.push('Tienes, según tus respuestas, al menos 360 días cotizados por desempleo en los últimos 6 años.');
    motivos.push('Debes inscribirte como demandante de empleo y pedirla en los 15 días hábiles siguientes al último día trabajado.');
  }
  return {
    id: 'paro',
    nombre: 'Prestación contributiva por desempleo (paro)',
    organismo: 'SEPE',
    estado,
    cuantia: 'El 70 % de tu base reguladora los primeros 180 días y el 60 % después, con un mínimo y un máximo legales. La duración depende de lo cotizado.',
    motivos,
    fuente: FUENTES.paro,
    solicitud: SOLICITUD.paro,
  };
}

/** Las cuatro ayudas, primero las que podrían corresponder. */
export function evaluar(s: Situacion): Resultado[] {
  const orden: Record<Estado, number> = { podria: 0, revisar: 1, no: 2 };
  return [imv(s), capi(s), nacimiento(s), paro(s)].sort((a, b) => orden[a.estado] - orden[b.estado]);
}
