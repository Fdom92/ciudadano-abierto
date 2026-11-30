import type { DatasetMeta } from '@ca/utilities';

/**
 * Catálogo central de conjuntos de datos publicados en `/datos/`.
 * Cada entrada documenta fuente, fecha, periodo, unidad, método y limitaciones.
 * La fecha `updated` es la de la edición incorporada; los scripts de actualización la renuevan.
 */
export const DATASETS: Record<string, DatasetMeta> = {
  historico: {
    id: 'historico',
    title: 'Indicadores históricos de España y la UE-27',
    publisher: 'Eurostat',
    sources: [{ label: 'Eurostat · API de difusión', url: 'https://ec.europa.eu/eurostat/web/main/data/web-services' }],
    updated: '2026-11-27',
    period: '2000–2026 (según serie)',
    unit: 'Según serie (%, €, índices)',
    method: 'Consultas fijas a la API de Eurostat (scripts/data/actualizar-series.py). Se validan dimensiones, años y observaciones antes de publicar.',
    limitations: 'Cada serie tiene su propia fecha de cierre y marcas de revisión (b, p, e, d). Algunas fuentes comparten la medición original.',
    schemaVersion: 1,
  },
  vivienda: {
    id: 'vivienda',
    title: 'Vivienda: construcción, precios y asequibilidad',
    publisher: 'INE, Banco de España, MIVAU, Ministerio de Economía (BDSICE) y, en series de Seguridad Social, «Todo lo que pagas» (fuente secundaria)',
    sources: [
      { label: 'INE', url: 'https://www.ine.es' },
      { label: 'Banco de España', url: 'https://www.bde.es' },
    ],
    updated: '2026-11-27',
    period: 'Según serie',
    unit: 'Según serie',
    method: 'Series transcritas con su fuente y nota metodológica por indicador.',
    limitations: 'Medias nacionales o autonómicas; no sustituyen precios de anuncios ni datos municipales.',
    schemaVersion: 1,
  },
  calidad: {
    id: 'calidad',
    title: 'Empleo, salarios y calidad del empleo',
    publisher: 'INE, Ministerio de Trabajo, BOE y, en fijos discontinuos, UGT (fuente no oficial)',
    sources: [{ label: 'INE', url: 'https://www.ine.es' }],
    updated: '2026-11-27',
    period: 'Según serie',
    unit: 'Según serie',
    method: 'Series con fuente y nota por indicador.',
    limitations: 'Definiciones distintas entre fuentes; no se suman automáticamente.',
    schemaVersion: 1,
  },
  territorios: {
    id: 'territorios',
    title: 'Población por comunidad, provincia y municipio',
    publisher: 'INE',
    sources: [{ label: 'INE · Censo anual de población', url: 'https://www.ine.es/dynt3/inebase/es/index.htm?padre=11555' }],
    updated: '2026-11-27',
    period: '1 de enero de 2021 a 1 de enero de 2026',
    unit: 'Personas residentes',
    method: 'CSV del censo anual del INE procesados con scripts/data/territorios.py.',
    limitations: 'Faltan observaciones de algunos municipios de creación reciente.',
    schemaVersion: 1,
  },
  'deuda-municipal': {
    id: 'deuda-municipal',
    title: 'Deuda viva de los ayuntamientos',
    publisher: 'Ministerio de Hacienda',
    sources: [
      {
        label: 'Hacienda · Deuda viva de los ayuntamientos a 31/12/2025 (XLSX)',
        url: 'https://www.hacienda.gob.es/cdi/sist%20financiacion%20y%20deuda/informacioneells/2025/deuda-viva-ayuntamientos-202512.xlsx',
      },
    ],
    updated: '2026-11-27',
    period: '31 de diciembre de 2021 a 31 de diciembre de 2025',
    unit: 'Euros nominales',
    method: 'Ficheros anuales de Hacienda procesados con scripts/data/finanzas-territoriales.py.',
    limitations: 'Solo deuda financiera municipal; no incluye diputaciones, comunidades ni deuda comercial.',
    schemaVersion: 1,
  },
  'paro-municipal': {
    id: 'paro-municipal',
    title: 'Paro registrado por municipio (octubre)',
    publisher: 'SEPE',
    sources: [
      {
        label: 'SEPE · Paro por municipios 2026 (CSV)',
        url: 'https://sede.sepe.gob.es/es/portaltrabaja/resources/sede/datos_abiertos/datos/Paro_por_municipios_2026_csv.csv',
      },
    ],
    updated: '2026-11-27',
    period: 'Octubre de 2023 a octubre de 2026',
    unit: 'Personas inscritas',
    method: 'CSV anuales del SEPE; se compara el mismo mes de cada año.',
    limitations: 'Paro registrado, no tasa EPA. Los recuentos pequeños aparecen como «<5».',
    schemaVersion: 1,
  },
  'renta-municipal': {
    id: 'renta-municipal',
    title: 'Renta neta media por habitante',
    publisher: 'INE',
    sources: [{ label: 'INE · Atlas de distribución de renta de los hogares', url: 'https://www.ine.es/experimental/atlas/experimental_atlas.htm' }],
    updated: '2026-11-27',
    period: '2022–2024 (según municipio)',
    unit: 'Euros anuales por habitante',
    method: 'Estadística experimental del INE a partir de datos tributarios.',
    limitations: 'Media municipal después de impuestos y transferencias; los municipios pequeños pueden no tener dato.',
    schemaVersion: 1,
  },
  cuentas: {
    id: 'cuentas',
    title: 'Gasto de las administraciones públicas por función (COFOG)',
    publisher: 'Eurostat',
    sources: [{ label: 'Eurostat · gov_10a_exp', url: 'https://ec.europa.eu/eurostat/databrowser/view/gov_10a_exp/default/table?lang=es' }],
    updated: '2026-11-27',
    period: '2000–2025 (los últimos años pueden estar incompletos)',
    unit: 'Millones de euros corrientes',
    method: 'Gasto consolidado del conjunto de administraciones (sector S13).',
    limitations: 'Los subgrupos están contenidos en sus categorías; no deben sumarse dos veces.',
    schemaVersion: 1,
  },
};

/** Conjuntos editoriales del Observatorio (revisión humana, sin actualización automática). */
export const EDITORIAL_DATASETS = [
  'contrastes',
  'auditoria',
  'programas',
  'compromisos',
  'localizadores',
  'podcast',
  'detalle-gasto',
  'indicadores-madrid',
  'mapa-provincias',
  'paginas',
] as const;
