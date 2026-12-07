/**
 * Pilares del Observatorio: cada pestaña responde a una preocupación ciudadana.
 * Primero, las gráficas clave (análisis); después, como detalle, los indicadores y los contrastes de donde proceden.
 */
export interface Pilar {
  id: string;
  /** Ruta de la pestaña. */
  ruta: string;
  nombre: string;
  pregunta: string;
  intro: string;
  /** Análisis, en orden de importancia. */
  analisis: string[];
  /** Análisis que responde directamente a la pregunta del pilar: encabeza el vistazo y la portada aunque puntúe menos. */
  principal?: string;
  /** Series de detalle, en orden de importancia. */
  series: string[];
  /** Temas de los contrastes (`contrastes.json`) y de las comparativas OCDE que pertenecen al pilar. */
  temas: string[];
}

export const PILARES: Pilar[] = [
  {
    id: 'bolsillo',
    ruta: '/bolsillo',
    nombre: 'Tu bolsillo',
    pregunta: '¿Llego mejor o peor a fin de mes?',
    intro: 'Salarios, precios y lo que queda de la nómina: cómo ha cambiado el poder de compra de los hogares.',
    principal: 'salarios-inflacion',
    analisis: ['salarios-inflacion', 'coste-vida', 'poder-adquisitivo-medidas', 'bruto-neto', 'salario-medio-mediano', 'ahorro-hogares', 'pib-por-habitante', 'productividad-salarios'],
    series: [
      'mediana-real',
      'sueldo-mediano',
      'sueldo-medio',
      'salario-mediano-anual',
      'salario-medio-anual',
      'salario-neto-soltero',
      'inflacion-subyacente',
      'smi-anual',
      'inflacion-armonizada',
      'precios-alimentos',
      'precios-energia',
      'tasa-ahorro-hogares',
      'productividad-hora',
      'remuneracion-hora',
      'pib-real-habitante',
      'crecimiento-real',
      'riesgo-pobreza',
      'temperatura-vivienda',
    ],
    temas: ['Economía'],
  },
  {
    id: 'trabajo',
    ruta: '/trabajo',
    nombre: 'Trabajo',
    pregunta: '¿Hay más y mejor empleo?',
    intro: 'Cuánta gente trabaja, cuántas horas, con qué contratos y cuánta busca empleo sin encontrarlo.',
    principal: 'paro-europa',
    analisis: ['ocupacion-horas', 'paro-europa', 'temporalidad-parcialidad', 'fijos-discontinuos'],
    series: [
      'paro-trimestral',
      'ocupacion-trimestral',
      'horas-efectivas',
      'paro-anual',
      'paro-joven',
      'paro-larga-duracion',
      'empleo-2064',
      'temporalidad-asalariada',
      'temporalidad',
      'parcialidad',
      'parcialidad-involuntaria',
      'parcial-invol',
      'fd-actividad',
      'fd-inactividad',
      'sin-empleo-formacion',
    ],
    temas: ['Empleo'],
  },
  {
    id: 'vivienda',
    ruta: '/vivienda',
    nombre: 'Vivienda',
    pregunta: '¿Puedo comprar o alquilar una vivienda?',
    intro: 'Precios de compra y alquiler frente a los ingresos, esfuerzo para pagar y viviendas que se construyen.',
    principal: 'vivienda-renta',
    analisis: ['vivienda-renta', 'portales-oficiales', 'hogares-viviendas', 'emancipacion', 'poblacion-vivienda', 'vivienda-protegida'],
    series: [
      'bde-anos-renta',
      'bde-esfuerzo',
      'precio-vivienda',
      'fotocasa-venta',
      'fotocasa-alquiler',
      'ipv-nacional',
      'ipv-nueva',
      'ipv-usada',
      'alquileres-ipca',
      'ine-ipva-tasa',
      'sobrecarga-alquiler-mercado',
      'sobrecarga-vivienda',
      'atrasos-vivienda',
      'hacinamiento',
      'hogares',
      'edad-emancipacion',
      'viv-terminadas',
      'viv-terminadas-trim',
      'viv-iniciadas',
      'viv-libres-fin',
      'viv-protegidas-fin',
      'viv-libres-ini',
      'viv-protegidas-ini',
      'bde-tipo',
      'bde-plazo',
      'ecv-renta-hogar',
      'serpavi-madrid',
      'serpavi-cataluna',
      'serpavi-extremadura',
    ],
    temas: ['Vivienda'],
  },
  {
    id: 'pensiones',
    ruta: '/pensiones',
    nombre: 'Pensiones',
    pregunta: '¿Están aseguradas las pensiones?',
    intro: 'Lo que se ingresa por cotizaciones, lo que se gasta en pensiones y lo que proyectan las instituciones.',
    principal: 'pensiones-salarios',
    analisis: ['pensiones-salarios', 'poder-adquisitivo-medidas', 'cotizaciones-pensiones'],
    series: ['pension-media-jubilacion', 'pension-media', 'pension-media-jubilacion-1dic', 'pension-media-1dic', 'tasa-sustitucion-pensiones', 'renta-relativa-65', 'numero-pensiones', 'ss-cobertura', 'ss-cotizaciones', 'ss-contributivas', 'gasto-vejez'],
    temas: ['Pensiones'],
  },
  {
    id: 'servicios',
    ruta: '/servicios',
    nombre: 'Servicios públicos',
    pregunta: '¿Cómo funcionan la sanidad, la educación y la protección social?',
    intro: 'Recursos y resultados de los servicios públicos, comparados con Europa y la OCDE.',
    analisis: ['poblacion-servicios', 'sanidad-resultados', 'educacion-europa', 'pobreza-transferencias', 'crecimiento-poblacion'],
    series: [
      'espera-medica',
      'consulta-no-atendida',
      'gasto-sanidad',
      'camas-hospitalarias',
      'esperanza-vida',
      'gasto-bolsillo',
      'abandono-educativo',
      'gasto-educacion',
      'educacion-superior-joven',
      'formacion-adultos',
      'gasto-familia',
      'pobreza-infantil',
      'pobreza-antes-transferencias',
      'pobreza-despues-transferencias',
      'fecundidad',
      'poblacion-residente',
      'saldo-migratorio',
      'nacimientos',
      'defunciones',
      'inmigracion',
      'emigracion',
      'homicidio',
      'muertos-carretera',
      'gasto-transporte',
      'renovables',
      'dependencia-energetica',
    ],
    temas: ['Sanidad', 'Educación', 'Familia y bienestar', 'Inmigración', 'Seguridad', 'Infraestructuras', 'Energía y clima'],
  },
  {
    id: 'dinero',
    ruta: '/cuentas',
    nombre: 'Dinero público',
    pregunta: '¿De dónde sale y a dónde va el dinero público?',
    intro: 'Impuestos, gasto por funciones, deuda y el detalle de contratos, subvenciones y altos cargos.',
    analisis: [
      'cada-100-euros',
      'recaudacion-servicios',
      'recaudacion-impuestos',
      'gasto-real-habitante',
      'deuda-intereses',
      'presupuesto-ejecucion',
      'irpf-salario-real',
    ],
    series: [
      'presion-fiscal',
      'recaudacion-renta-hogares',
      'recaudacion-sociedades',
      'iva',
      'cotizaciones-sociales',
      'gasto-publico',
      'deuda-pib',
      'deuda-euros',
      'saldo-publico',
      'gasto-defensa',
      'gasto-tribunales',
    ],
    temas: ['Fiscalidad', 'Deuda y gasto', 'Exterior y defensa'],
  },
  {
    id: 'gobierno',
    ruta: '/politicas',
    nombre: 'Gobierno y elecciones',
    pregunta: '¿Qué se prometió y qué se ha cumplido?',
    intro: 'Promesas y pactos documentados, programas electorales, verificaciones del debate e indicadores por presidencia.',
    analisis: ['corrupcion-percepcion'],
    series: ['percepcion-corrupcion', 'gasto-tribunales'],
    temas: ['Instituciones'],
  },
];

/** Pilar al que pertenece un tema de los contrastes (para redirigir `contraste?tema=`). */
export function pilarDeTema(tema: string | undefined): Pilar {
  return PILARES.find((p) => tema && p.temas.includes(tema)) ?? PILARES[0];
}

export const pilar = (id: string): Pilar | undefined => PILARES.find((p) => p.id === id);
