/** Referencia a una fuente oficial verificable. */
export interface SourceRef {
  label: string;
  url: string;
}

/** Metadatos obligatorios de cada conjunto de datos publicado. */
export interface DatasetMeta {
  id: string;
  title: string;
  /** Organismo productor de la fuente original. */
  publisher: string;
  sources: SourceRef[];
  /** Fecha (ISO) de la última actualización incorporada. */
  updated: string;
  period: string;
  unit: string;
  method: string;
  limitations: string;
  schemaVersion: number;
}

/** Parámetro normativo con su fuente y vigencia. */
export interface OfficialParameter<T = number> {
  value: T;
  source: SourceRef;
  /** Ejercicio o periodo en que se aplica. */
  validity: string;
}
