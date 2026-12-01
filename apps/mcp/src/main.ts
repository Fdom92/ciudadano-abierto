/**
 * Servidor MCP de Ciudadano Abierto (stdio). Permite a un asistente compatible con el Model Context Protocol consultar
 * los indicadores, los análisis del Observatorio y las calculadoras, siempre con sus fuentes.
 * Solo lectura: no guarda nada ni envía datos personales a ningún sitio.
 */
import { VERSION } from '@ca/utilities';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { crearCargador, origenDatos } from './datos';
import * as h from './herramientas';

const datos = crearCargador();
const servidor = new McpServer({ name: 'ciudadano-abierto', version: VERSION });
const soloLectura = { readOnlyHint: true, openWorldHint: false } as const;

/** Respuesta MCP: el resultado como JSON legible. */
const responder = async (r: unknown | Promise<unknown>) => ({ content: [{ type: 'text' as const, text: JSON.stringify(await r, null, 2) }] });

servidor.registerTool(
  'buscar_herramienta',
  {
    title: 'Buscar una herramienta de Ciudadano Abierto',
    description: 'Encuentra la herramienta adecuada para una necesidad expresada en lenguaje natural (p. ej. «cuánto voy a cobrar al mes»).',
    inputSchema: { consulta: z.string().min(1) },
    annotations: soloLectura,
  },
  ({ consulta }) => responder(h.buscarHerramienta(consulta)),
);

servidor.registerTool(
  'listar_indicadores',
  {
    title: 'Listar indicadores oficiales',
    description: 'Indicadores de España (Eurostat, INE, Banco de España…) con su último dato y fuente. Filtra por tema (Empleo, Vivienda, Sanidad…).',
    inputSchema: { tema: z.string().optional() },
    annotations: soloLectura,
  },
  ({ tema }) => responder(h.listarIndicadores(datos, tema)),
);

servidor.registerTool(
  'consultar_indicador',
  {
    title: 'Consultar un indicador',
    description: 'Serie completa de un indicador (España y, si existe, UE-27), con unidad, nota metodológica, marcas de revisión, fuente y frescura.',
    inputSchema: {
      id: z.string(),
      desde: z
        .string()
        .regex(/^\d{4}$/)
        .optional(),
      hasta: z
        .string()
        .regex(/^\d{4}$/)
        .optional(),
    },
    annotations: soloLectura,
  },
  ({ id, desde, hasta }) => responder(h.consultarIndicador(datos, id, desde, hasta)),
);

servidor.registerTool(
  'listar_analisis',
  {
    title: 'Listar análisis del Observatorio',
    description: 'Análisis que relacionan varios indicadores para responder preguntas (salarios e inflación, vivienda, pensiones…), por pilar.',
    inputSchema: { pilar: z.string().optional() },
    annotations: soloLectura,
  },
  ({ pilar }) => responder(h.listarAnalisis(pilar)),
);

servidor.registerTool(
  'obtener_analisis',
  {
    title: 'Obtener un análisis del Observatorio',
    description:
      'Cifra principal, interpretación, datos de las gráficas, contraste con otras fuentes, matices, método, limitaciones y fuentes. Indica si cada cifra es dato oficial, cálculo, estimación o simulación.',
    inputSchema: { id: z.string() },
    annotations: soloLectura,
  },
  ({ id }) => responder(h.obtenerAnalisis(datos, id)),
);

servidor.registerTool(
  'responder_pregunta',
  {
    title: 'Responder una pregunta con datos públicos',
    description:
      'Buscador del Observatorio España: responde preguntas sobre economía, gasto público, municipios, compromisos o programas con datos documentados.',
    inputSchema: { pregunta: z.string().min(2) },
    annotations: soloLectura,
  },
  ({ pregunta }) => responder(h.responderPregunta(datos, pregunta)),
);

servidor.registerTool(
  'calcular_nomina',
  {
    title: 'Calcular el salario neto',
    description: 'Simula el neto a partir del bruto anual con la retención de IRPF (algoritmo AEAT 2026) y las cotizaciones de 2026.',
    inputSchema: {
      bruto_anual: z.number().positive(),
      pagas: z.union([z.literal(12), z.literal(14)]).optional(),
      contrato: z.enum(['indefinido', 'temporal']).optional(),
      anio_nacimiento: z.number().int().min(1906).max(2026).optional(),
      situacion_familiar: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
      hijos_menores_25: z.number().int().min(0).max(16).optional(),
    },
    annotations: soloLectura,
  },
  (a) => responder(h.calcularNominaMcp(a)),
);

servidor.registerTool(
  'calcular_hipoteca',
  {
    title: 'Calcular una hipoteca',
    description: 'Cuota mensual, intereses totales y total pagado de un préstamo de cuota constante a tipo fijo.',
    inputSchema: { capital: z.number().positive(), tipo_anual: z.number().min(0).max(30), plazo_anios: z.number().min(1).max(50) },
    annotations: soloLectura,
  },
  ({ capital, tipo_anual, plazo_anios }) => responder(h.calcularHipotecaMcp(capital, tipo_anual, plazo_anios)),
);

servidor.registerTool(
  'poder_adquisitivo',
  {
    title: 'Calcular la pérdida de poder adquisitivo',
    description: 'Inflación acumulada entre dos años, equivalencia de un importe y, si se indica el importe final, variación real.',
    inputSchema: { importe: z.number().positive(), desde: z.number().int(), hasta: z.number().int(), importe_final: z.number().positive().optional() },
    annotations: soloLectura,
  },
  ({ importe, desde, hasta, importe_final }) => responder(h.poderAdquisitivoMcp(datos, importe, desde, hasta, importe_final)),
);

servidor.registerTool(
  'consultar_municipio',
  {
    title: 'Consultar un municipio',
    description: 'Población, paro registrado, renta neta media y deuda viva del ayuntamiento de un municipio español.',
    inputSchema: { nombre: z.string().min(2) },
    annotations: soloLectura,
  },
  ({ nombre }) => responder(h.consultarMunicipio(datos, nombre)),
);

servidor.registerTool(
  'estado_datos',
  {
    title: 'Estado de actualización de los datos',
    description: 'Indica qué series están al día y cuáles llevan más tiempo del habitual sin actualizarse.',
    inputSchema: {},
    annotations: soloLectura,
  },
  () => responder(h.estadoDatos(datos)),
);

await servidor.connect(new StdioServerTransport());
// stdout es el canal del protocolo: los mensajes para personas van a stderr.
console.error(`Ciudadano Abierto MCP listo · datos: ${origenDatos()}`);
