import type { AnalysisDefinition } from '@ca/analysis';
import type { D } from './comun';

/** Análisis previstos que esperan una serie oficial: documentan su dependencia y no se calculan. */
export const PENDIENTES: AnalysisDefinition<D>[] = [
  {
    id: 'hogares-viviendas',
    title: 'Nuevos hogares frente a viviendas terminadas',
    question: '¿Se construyen tantas viviendas como hogares se forman?',
    description: 'Comparará la creación neta de hogares con las viviendas terminadas.',
    category: 'Vivienda',
    datasets: [],
    keywords: ['hogares', 'viviendas terminadas', 'construccion', 'deficit de vivienda'],
    method: '',
    limitations: [],
    sources: [],
    updated: '2026-11-27',
    status: 'pendiente',
    dependency: 'Número de hogares (INE, Encuesta Continua de Hogares). Las viviendas terminadas ya están disponibles.',
  },
  {
    id: 'pensiones-salarios',
    title: 'Pensiones frente a salarios',
    question: '¿Cómo se compara la pensión media con el salario medio?',
    description: 'Comparará la pensión media con el salario medio y mediano.',
    category: 'Pensiones',
    datasets: [],
    keywords: ['pension media', 'salario medio', 'jubilados', 'pensiones y salarios'],
    method: '',
    limitations: [],
    sources: [],
    updated: '2026-11-27',
    status: 'pendiente',
    dependency: 'Pensión media (Seguridad Social, estadística mensual de pensiones) y salario medio y mediano (INE).',
  },
];
