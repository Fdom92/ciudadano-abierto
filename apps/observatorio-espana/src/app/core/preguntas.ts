/** Preguntas guiadas y grupos de indicadores de la V10 (ciudadano.js). */
export interface Pregunta {
  texto: string;
  palabras: string;
  respuesta: string;
  series: string[];
  /** Contenido adicional: calculadora de sueldo real o cifras de detalle del gasto. */
  extra?: 'bolsillo' | 'ejecucion' | 'cooperacion';
}

export const PREGUNTAS: Pregunta[] = [
  {
    texto: '¿Cobro más de verdad que antes?',
    palabras: 'sueldo salario nomina cobrar cobro adquisitivo irpf inflacion',
    respuesta: 'Compara salario nominal y real. Introduce tus importes anuales para saber cuánto cambia el neto y el poder adquisitivo.',
    series: ['sueldo-mediano', 'mediana-real', 'inflacion-armonizada', 'smi-anual'],
    extra: 'bolsillo',
  },
  {
    texto: '¿Dónde va el dinero de los impuestos?',
    palabras: 'impuestos recaudacion gasto dinero servicios presupuesto sanidad educacion',
    respuesta: 'Recaudar más no implica que todos los servicios mejoren. Compara los ingresos, los pagos y los indicadores de resultados.',
    series: ['presion-fiscal', 'gasto-publico', 'gasto-sanidad', 'espera-medica', 'gasto-educacion', 'abandono-educativo'],
    extra: 'ejecucion',
  },
  {
    texto: '¿Hay más empleo de calidad?',
    palabras: 'empleo trabajo paro fijo discontinuo jornada temporalidad contrato',
    respuesta: 'Contrasta la tasa de paro con las horas trabajadas, los salarios reales y la calidad del empleo.',
    series: ['paro-trimestral', 'horas-efectivas', 'temporalidad-asalariada', 'parcialidad-involuntaria', 'fd-inactividad', 'mediana-real'],
  },
  {
    texto: '¿Es más difícil comprar o alquilar?',
    palabras: 'vivienda alquiler hipoteca casa pisos precio',
    respuesta: 'Compara precios, oferta y capacidad de pago. La media nacional puede ocultar dificultades de los inquilinos.',
    series: ['precio-vivienda', 'viv-terminadas', 'sobrecarga-alquiler-mercado', 'atrasos-vivienda'],
  },
  {
    texto: '¿Son sostenibles las pensiones?',
    palabras: 'pension pensiones jubilacion cotizaciones deuda',
    respuesta: 'Distingue cotizaciones, gasto y financiación; la cobertura de pensiones no mide todo el sistema contributivo.',
    series: ['ss-cotizaciones', 'ss-contributivas', 'ss-cobertura', 'deuda-pib'],
  },
  {
    texto: '¿Mejora la economía de los hogares?',
    palabras: 'economia pib renta pobreza alimentos precios',
    respuesta: 'El PIB total no mide por sí solo el bienestar de los hogares.',
    series: ['crecimiento-real', 'pib-real-habitante', 'precios-alimentos', 'riesgo-pobreza'],
  },
  {
    texto: '¿A qué países va la cooperación exterior?',
    palabras: 'cooperacion internacional ayudas extranjero africa latinoamerica paises',
    respuesta: 'Principales destinos bilaterales documentados; no son toda la ayuda exterior.',
    series: [],
    extra: 'cooperacion',
  },
  {
    texto: '¿Cuánto se presupuestó y cuánto se pagó?',
    palabras: 'presupuesto presupuestos prorroga ejecucion pagos partida gasto',
    respuesta: 'Crédito inicial, definitivo, obligaciones y pagos son fases distintas.',
    series: [],
    extra: 'ejecucion',
  },
];

/** Preguntas por sección y enlaces contextuales (ciudadano.js, `suggestions`). */
export const PREGUNTAS_POR_SECCION: Record<string, number[]> = {
  bolsillo: [0, 5],
  trabajo: [2],
  vivienda: [3],
  pensiones: [4],
  servicios: [],
  cuentas: [1, 7, 6],
  politicas: [],
  territorios: [],
};
export const ENLACES_POR_SECCION: Record<string, [string, string, Record<string, string>?][]> = {
  politicas: [
    ['¿Qué compromisos se han cumplido?', '/pactos'],
    ['¿Qué propone cada candidatura?', '/programas'],
    ['¿Qué se dijo en el debate?', '/debate'],
  ],
  territorios: [
    ['¿Cuánto debe mi ayuntamiento?', '/territorios', { ver: 'deuda' }],
    ['¿Cómo ha cambiado el paro en mi municipio?', '/territorios', { ver: 'paro' }],
    ['¿Cómo ha evolucionado la renta?', '/territorios', { ver: 'renta' }],
    ['¿Qué compromisos municipales se han cumplido?', '/territorios', { ver: 'compromisos' }],
  ],
};

/** Panel de indicadores de la portada (ciudadano.js, `dashboard`): [título, destacados, temas, extra]. */
export const GRUPOS: [string, string[], string[], string[]?][] = [
  [
    'Economía y bolsillo',
    ['crecimiento-real', 'pib-real-habitante', 'inflacion-armonizada', 'sueldo-medio'],
    ['Economía'],
    ['sueldo-mediano', 'mediana-real', 'smi-anual'],
  ],
  ['Empleo', ['paro-trimestral', 'horas-efectivas', 'temporalidad-asalariada', 'parcialidad-involuntaria'], ['Empleo']],
  ['Vivienda', ['viv-terminadas', 'precio-vivienda', 'sobrecarga-alquiler-mercado', 'bde-anos-renta'], ['Vivienda']],
  [
    'Servicios públicos y sociedad',
    ['espera-medica', 'camas-hospitalarias', 'abandono-educativo', 'riesgo-pobreza'],
    ['Sanidad', 'Educación', 'Inmigración', 'Seguridad', 'Familia y bienestar', 'Energía y clima', 'Infraestructuras', 'Instituciones', 'Exterior y defensa'],
  ],
  ['Pensiones y finanzas públicas', ['ss-cobertura', 'deuda-pib', 'presion-fiscal', 'saldo-publico'], ['Pensiones', 'Fiscalidad', 'Deuda y gasto']],
];
