/**
 * Cifras editoriales de la V10 (la V10 original (historial de git), web: evaluacion.js, cuentas.js, politicas.js e interfaz.js),
 * trasladadas sin cambios, cada una con su fuente. Edición del 27 de noviembre de 2026.
 */

/** Hechos fechados y neutrales para marcar en las gráficas anuales (interfaz.js, `events`). */
export const HITOS = [
  { label: '2008', text: 'Crisis financiera' },
  { label: '2020', text: 'Pandemia' },
  { label: '2022', text: 'Guerra en Ucrania' },
];

/** Comparativas con la OCDE por ámbito (evaluacion.js). Filas: [indicador, España, media OCDE, unidad]. */
export const OCDE: Record<string, { title: string; date: string; source: string; rows: [string, number, number, string][]; note: string }> = {
  Sanidad: {
    title: 'Acceso, recursos y resultados sanitarios',
    date: 'OCDE · Panorama de la salud 2025 (último dato comparable de cada indicador)',
    source: 'https://www.oecd.org/es/publications/panorama-de-la-salud-2025_5345f1bd-es/espana_5e12bf13-es.html',
    rows: [
      ['Necesidades médicas no atendidas', 1.7, 3.4, '%'],
      ['Satisfacción con disponibilidad de atención', 62, 64, '%'],
      ['Médicos en ejercicio', 4.4, 3.9, 'por 1.000 hab.'],
      ['Enfermeros en ejercicio', 5.9, 9.2, 'por 1.000 hab.'],
      ['Camas hospitalarias', 2.9, 4.2, 'por 1.000 hab.'],
      ['Hospitalizaciones evitables', 426, 473, 'por 100.000 hab.'],
      ['Gasto por persona', 5346, 5967, 'USD PPA'],
    ],
    note: 'Las medias permiten distinguir recursos de resultados. No toda espera o necesidad está reflejada en una encuesta; la gestión de listas de espera corresponde principalmente a las comunidades autónomas.',
  },
  Educación: {
    title: 'Formación que obtiene la población',
    date: 'OCDE · Panorama de la educación 2026, datos 2025',
    source: 'https://www.oecd.org/es/publications/education-at-a-glance-2026_c0e523a9-en/espana_3d2922bb-es.html',
    rows: [
      ['Personas de 25–34 años sin segunda etapa de secundaria', 25, 12, '%'],
      ['Titulación superior (25–64 años)', 42, 43, '%'],
      ['Segunda etapa secundaria o postsecundaria no superior (25–64)', 23, 39, '%'],
    ],
    note: 'La primera proporción era del 34 % en España en 2015. Reducir el abandono escolar no equivale a igualar los niveles de cualificación o aprendizaje. Las cohortes y definiciones de estas medidas son distintas.',
  },
  Fiscalidad: {
    title: '¿Qué parte del coste del trabajo no llega al bolsillo?',
    date: 'OCDE · Taxing Wages 2026, ejercicio 2025',
    source: 'https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/04/taxing-wages-2026-country-notes_491a0e97/spain_20d4847c/a9a524da-en.pdf',
    rows: [['Cuña fiscal: soltero sin hijos, salario medio', 41.4, 35.1, '%']],
    note: 'La cuña fiscal española era del 41,1 % en 2024. Incluye IRPF y cotizaciones del trabajador y del empresario, descontando prestaciones familiares, respecto al coste laboral total. No equivale al porcentaje retenido de la nómina ni se aplica al SMI o a cada familia.',
  },
};

/** Indicadores prioritarios por ámbito en «Cómo va este ámbito» (evaluacion.js). */
export const PRIORIDAD: Record<string, string[]> = {
  Empleo: ['paro-trimestral', 'horas-efectivas', 'temporalidad-asalariada', 'mediana-real'],
  Vivienda: ['viv-terminadas', 'precio-vivienda', 'sobrecarga-alquiler-mercado', 'atrasos-vivienda'],
  Sanidad: ['gasto-sanidad', 'espera-medica', 'camas-hospitalarias', 'esperanza-vida'],
  Educación: ['gasto-educacion', 'abandono-educativo', 'educacion-superior-joven', 'sin-empleo-formacion'],
  Economía: ['crecimiento-real', 'pib-real-habitante', 'inflacion-armonizada', 'precios-alimentos'],
};

/** Recaudación tributaria de la AEAT, millones de euros (cuentas.js). [impuesto, 2024, 2025]. */
export const RECAUDACION = {
  source:
    'https://www3.agenciatributaria.gob.es/static_files/AEAT/Estudios/Estadisticas/Informes_Estadisticos/Informes_mensuales_recaudacion_tributaria/2025/IMR_25_12_es_es.pdf',
  summary: 'https://www3.agenciatributaria.gob.es/Sede/estadisticas/recaudacion-tributaria/informe-anual/ejercicio-2025/resumen.html',
  rows: [
    ['IRPF', 129408, 142466],
    ['Sociedades', 39096, 42266],
    ['IVA', 90541, 99532],
    ['Impuestos especiales', 22128, 23083],
    ['Resto', 13560, 18009],
    ['TOTAL', 294734, 325356],
  ] as [string, number, number][],
  note: 'Recaudación neta de devoluciones. No equivale a todos los ingresos de todas las administraciones. La AEAT estima 7.820 M€ de efecto neto de cambios normativos y de gestión; las bases imponibles agregadas crecieron un 7 %.',
};

/** Perspectiva de las pensiones (cuentas.js). */
export const PENSIONES_LARGO_PLAZO = {
  airef: 'https://www.airef.es/wp-content/uploads/2026/05/Pensiones/Estudio_Regla_Gasto_Pensiones-2026.pdf',
  fedea: 'https://documentos.fedea.net/documento/ap2026-27/texto',
  gasto2025: 13,
  gasto2050: 16.4,
  deuda2050: 123,
  transferencias2050: 3,
  texto:
    'Estudio de AIReF de mayo de 2026: el gasto bruto público en pensiones pasaría del 13 % del PIB (2025) al 16,4 % (2050); la deuda alcanzaría el 123 % del PIB en 2050 a políticas constantes. La regla formal se cumple (gasto neto promedio del 13 % frente al límite del 13,3 %), pero la sostenibilidad depende de financiación futura.',
  fedeaTexto:
    'FEDEA advierte que, si se consideran todos los gastos contributivos y los ingresos correspondientes, las cotizaciones cubren menos de tres cuartas partes. La cobertura de esta web divide todas las cotizaciones entre solo pensiones contributivas: no mide el equilibrio integral.',
  pensionesContributivas2025: 191221,
};

/** Escenario presupuestario de la Comisión Europea, otoño de 2026 (politicas.js, `fiscal`). */
export const ESCENARIO_CE = {
  source: 'https://economy-finance.ec.europa.eu/document/download/4ede7294-2ec4-480b-86d6-66929aa55626_en?filename=SWD_2026_1050_1_EN_Fiscal-tables_v1.pdf',
  rows: [
    ['Ingresos / PIB', '42,9 %', '43,4 %', '43,3 %'],
    ['Gasto / PIB', '45,3 %', '46,0 %', '45,5 %'],
    ['Saldo / PIB', '−2,4 %', '−2,6 %', '−2,2 %'],
    ['Crecimiento real del PIB', '2,6 %', '2,6 %', '2,1 %'],
    ['Inflación armonizada', '2,7 %', '3,9 %', '3,3 %'],
  ],
};

/** Cifras de ejecución y contratación de la V10 (cuentas.js), redondeadas por la fuente indicada en cada bloque. */
export const DINERO = {
  recaudacion2025: 325356,
  recaudacionVariacion: 10.4,
  creditoDefinitivo: 272500,
  obligaciones: 263400,
  pagado: 257000,
  aumentoCredito: 23200,
  contratosAdjudicados4T: 108835,
  licitado3T: 35629,
  licitado3TVar: 25.86,
  adjudicado3T: 20163,
  adjudicado3TVar: -6.48,
  licitadores3T: 2.68,
  licitadores2T: 2.81,
  eventualesMinisterios: 987,
  altosCargos2025: 90.69,
  eventuales2025: 79.64,
  bdns: 'https://www.infosubvenciones.es/bdnstrans/GE/es/concesiones',
  contratacion: 'https://contrataciondelestado.es/',
  retribucionesIndividuales: 'https://transparencia.gob.es/publicidad-activa/por-materias/altos-cargos/retribuciones',
  prorroga2025: 'https://www.sepg.pap.hacienda.gob.es/sitios/sepg/es-ES/Presupuestos/PGE/PresupuestosEjerciciosAnteriores/Paginas/Ejercicio2025.aspx',
  retribuciones: {
    source:
      'https://www.sepg.pap.hacienda.gob.es/sitios/sepg/es-ES/CostesPersonal/EstadisticasInformes/Documents/A%C3%91O%202025/Cuant%C3%ADas%20retributivas%20a%C3%B1o%202025.%20Real%20Decreto-ley%2014%202025%2C%20de%202%20de%20diciembre.pdf',
    rows: [
      ['Presidente del Gobierno', 95489.52],
      ['Vicepresidente del Gobierno', 89750.76],
      ['Ministro del Gobierno', 84249.6],
      ['Presidente del Consejo de Estado', 95885.4],
      ['Presidente del Consejo Económico y Social', 104752.32],
    ] as [string, number][],
  },
};
