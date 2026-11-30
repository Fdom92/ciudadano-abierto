/**
 * Derechos con texto leído directamente en el BOE (docs/PARAMETROS-VERIFICADOS.md, 27/11/2026).
 * No se incluye nada marcado como «solo resumen» o «sin verificar».
 */
export interface Derecho {
  id: string;
  tema: 'Permisos' | 'Nacimiento y cuidado' | 'Despido';
  pregunta: string;
  respuesta: string[];
  norma: string;
  articulo: string;
  url: string;
  palabras: string[];
}

const ET = 'Estatuto de los Trabajadores (Real Decreto Legislativo 2/2015)';
const ET_URL = 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430';

export const DERECHOS: Derecho[] = [
  {
    id: 'matrimonio',
    tema: 'Permisos',
    norma: ET,
    articulo: 'Artículo 37.3',
    url: ET_URL,
    pregunta: '¿Cuántos días de permiso tengo si me caso o me registro como pareja de hecho?',
    respuesta: ['15 días naturales de permiso retribuido.'],
    palabras: ['boda', 'casarme', 'matrimonio', 'pareja de hecho', 'permiso'],
  },
  {
    id: 'enfermedad',
    tema: 'Permisos',
    norma: ET,
    articulo: 'Artículo 37.3',
    url: ET_URL,
    pregunta: '¿Y si un familiar tiene un accidente, una enfermedad grave o lo hospitalizan?',
    respuesta: [
      '5 días de permiso retribuido por accidente o enfermedad graves, hospitalización o intervención que requiera reposo.',
      'Alcanza a los parientes hasta el segundo grado y a las personas que convivan contigo, en los términos del artículo.',
    ],
    palabras: ['hospital', 'enfermedad', 'accidente', 'operacion', 'familiar', 'permiso'],
  },
  {
    id: 'fallecimiento',
    tema: 'Permisos',
    norma: ET,
    articulo: 'Artículo 37.3',
    url: ET_URL,
    pregunta: '¿Cuántos días tengo por el fallecimiento de un familiar?',
    respuesta: [
      '10 días laborables si fallece tu cónyuge, tu pareja de hecho o un pariente de primer grado de sangre (madre, padre, hija o hijo).',
      '3 días por un pariente de primer grado político o de segundo grado, ampliables en 2 días en los supuestos que prevé el artículo.',
    ],
    palabras: ['muerte', 'fallecimiento', 'defuncion', 'duelo', 'permiso'],
  },
  {
    id: 'mudanza',
    tema: 'Permisos',
    norma: ET,
    articulo: 'Artículo 37.3',
    url: ET_URL,
    pregunta: '¿Tengo un día libre por mudanza?',
    respuesta: ['Sí: 1 día de permiso retribuido por traslado del domicilio habitual.'],
    palabras: ['mudanza', 'traslado', 'cambio de casa', 'permiso'],
  },
  {
    id: 'nacimiento',
    tema: 'Nacimiento y cuidado',
    norma: ET,
    articulo: 'Artículo 48.4',
    url: ET_URL,
    pregunta: '¿Cuánto dura el permiso por nacimiento y cuidado de un menor?',
    respuesta: [
      '20 semanas para cada progenitor. Las 6 primeras son obligatorias.',
      'En las familias monoparentales, 34 semanas.',
      'Cómo se reparten las semanas restantes no está todavía verificado en esta herramienta: consúltalo en el artículo.',
    ],
    palabras: ['nacimiento', 'bebe', 'maternidad', 'paternidad', 'parto', 'baja', 'monoparental'],
  },
  {
    id: 'objetivo',
    tema: 'Despido',
    norma: ET,
    articulo: 'Artículo 53',
    url: ET_URL,
    pregunta: '¿Qué indemnización me corresponde por un despido objetivo?',
    respuesta: ['20 días de salario por año trabajado, con un máximo de 12 mensualidades.', 'La empresa debe darte un preaviso de 15 días.'],
    palabras: ['despido', 'objetivo', 'indemnizacion', 'causas economicas', 'preaviso', 'echar'],
  },
  {
    id: 'improcedente',
    tema: 'Despido',
    norma: ET,
    articulo: 'Artículo 56',
    url: ET_URL,
    pregunta: '¿Y si el despido se declara improcedente?',
    respuesta: [
      'La indemnización es de 33 días de salario por año trabajado, con un máximo de 24 mensualidades.',
      'Las condiciones completas (opción entre readmisión e indemnización y casos particulares) están en el artículo.',
    ],
    palabras: ['improcedente', 'despido', 'indemnizacion', 'readmision', 'juicio'],
  },
];
