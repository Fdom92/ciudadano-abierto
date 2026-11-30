import type { AnalysisDefinition } from '@ca/analysis';
import type { D } from './comun';

/** Análisis previstos que esperan una serie oficial: documentan su dependencia y no se calculan. */
export const PENDIENTES: AnalysisDefinition<D>[] = [
  {
    id: 'irpf-salario-real',
    title: 'IRPF a igual salario real',
    question: '¿Pagamos más impuestos por el mismo salario real?',
    description: 'Calculará la retención de IRPF y las cotizaciones de un mismo salario, en euros constantes, con las reglas de cada año.',
    category: 'Fiscalidad y dinero público',
    datasets: [],
    keywords: ['irpf', 'progresividad en frio', 'pagamos mas impuestos', 'deflactar irpf', 'presion fiscal salario'],
    method: '',
    limitations: [],
    sources: [],
    updated: '2026-11-30',
    status: 'pendiente',
    dependency:
      'Tarifas, mínimos y reducciones del IRPF y bases de cotización de cada año, verificados en el BOE (docs/PARAMETROS-VERIFICADOS.md). Hoy solo están verificados los de 2026.',
  },
];
