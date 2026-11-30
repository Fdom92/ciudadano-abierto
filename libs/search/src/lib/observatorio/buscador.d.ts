/** Tipos del buscador del Observatorio (V10), portado como JavaScript para conservar su comportamiento exacto. */
export interface AnswerSource {
  label: string;
  url: string;
}
/** `href` es una ruta de la V10 (`#pagina?param=valor`); la app la traduce a su enrutador. */
export interface AnswerAction {
  label: string;
  href?: string;
  attrs?: Record<string, string>;
}
export interface AnswerItem {
  kind: string;
  title: string;
  summary?: string;
  note?: string;
  actions?: AnswerAction[];
  sources?: AnswerSource[];
}
export interface Answer {
  title: string;
  summary: string;
  note?: string;
  actions?: AnswerAction[];
  sources?: AnswerSource[];
  items: AnswerItem[];
}
/** Colecciones de datos indexadas por nombre de fichero (`historico`, `vivienda`...), más `all` y `topics`. */
export type ObservatorioData = Record<string, any>;
/** Ficheros de datos que necesita una consulta, además de los básicos. */
export function searchNeeds(query: string): string[];
export function findAnswer(query: string, d: ObservatorioData): Answer;
export function renderAnswer(r: Answer | null | undefined): string;
