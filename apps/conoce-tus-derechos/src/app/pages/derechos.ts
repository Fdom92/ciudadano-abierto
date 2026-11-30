/**
 * Derechos con texto leído directamente en el BOE (docs/PARAMETROS-VERIFICADOS.md; texto consolidado consultado el 30/11/2026).
 * No se incluye nada marcado como «solo resumen» o «sin verificar».
 */
export interface Derecho {
  id: string;
  tema: 'Permisos' | 'Nacimiento y cuidado' | 'Jornada y vacaciones' | 'Despido' | 'Alquiler de vivienda' | 'Compras';
  pregunta: string;
  respuesta: string[];
  norma: string;
  articulo: string;
  url: string;
  palabras: string[];
}

const ET = 'Estatuto de los Trabajadores (Real Decreto Legislativo 2/2015)';
const ET_URL = 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430';
const LAU = 'Ley de Arrendamientos Urbanos (Ley 29/1994)';
const LAU_URL = 'https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003';
const CONSUMO = 'Ley General para la Defensa de los Consumidores y Usuarios (Real Decreto Legislativo 1/2007)';
const CONSUMO_URL = 'https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555';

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
      '3 días laborables por un pariente de primer grado político (suegros) o de segundo grado (abuelos, nietos, hermanos), que se amplían en 2 días si tienes que desplazarte.',
      'Puedes empezar a disfrutarlos cuando quieras dentro de las 4 semanas siguientes al fallecimiento.',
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
    id: 'lactancia',
    tema: 'Nacimiento y cuidado',
    norma: ET,
    articulo: 'Artículo 37.4',
    url: ET_URL,
    pregunta: '¿Tengo derecho a un permiso de lactancia?',
    respuesta: [
      'Sí: una hora de ausencia del trabajo al día, que puedes dividir en dos fracciones, hasta que el bebé cumpla 9 meses.',
      'Puedes cambiarla por media hora menos de jornada o acumularla en jornadas completas.',
      'Es un derecho de cada progenitor y no se puede ceder al otro.',
    ],
    palabras: ['lactancia', 'bebe', 'hora de lactancia', 'acumular', 'nueve meses'],
  },
  {
    id: 'vacaciones',
    tema: 'Jornada y vacaciones',
    norma: ET,
    articulo: 'Artículo 38',
    url: ET_URL,
    pregunta: '¿Cuántos días de vacaciones me corresponden?',
    respuesta: [
      'Como mínimo 30 días naturales al año, pagados. No se pueden cambiar por dinero.',
      'Las fechas se acuerdan con la empresa y debes conocerlas al menos dos meses antes.',
      'Si coinciden con una baja médica, puedes disfrutarlas después, en los plazos que fija el artículo.',
    ],
    palabras: ['vacaciones', 'dias libres', 'verano', 'descanso anual', 'baja'],
  },
  {
    id: 'jornada',
    tema: 'Jornada y vacaciones',
    norma: ET,
    articulo: 'Artículo 34',
    url: ET_URL,
    pregunta: '¿Cuántas horas puedo trabajar como máximo y qué descansos tengo?',
    respuesta: [
      'La jornada máxima es de 40 horas semanales de trabajo efectivo de media en el año, y no más de 9 horas ordinarias al día salvo convenio.',
      'Entre el final de una jornada y el comienzo de la siguiente debe haber al menos 12 horas.',
      'Si trabajas más de 6 horas seguidas, tienes derecho a un descanso de al menos 15 minutos.',
    ],
    palabras: ['jornada', 'horas', 'horario', 'descanso', 'pausa', 'cuarenta horas'],
  },
  {
    id: 'horas-extra',
    tema: 'Jornada y vacaciones',
    norma: ET,
    articulo: 'Artículo 35',
    url: ET_URL,
    pregunta: '¿Me tienen que pagar las horas extra?',
    respuesta: [
      'Se pagan como mínimo al precio de la hora ordinaria o se compensan con descanso, según tu convenio o contrato.',
      'Si no hay acuerdo, se compensan con descanso en los 4 meses siguientes.',
      'Como máximo pueden hacerse 80 horas extra al año, salvo las excepciones del artículo.',
    ],
    palabras: ['horas extra', 'horas extraordinarias', 'pagar', 'compensar'],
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
  {
    id: 'alquiler-duracion',
    tema: 'Alquiler de vivienda',
    norma: LAU,
    articulo: 'Artículos 9 y 10',
    url: LAU_URL,
    pregunta: '¿Cuánto tiempo puedo quedarme en un piso de alquiler?',
    respuesta: [
      'Aunque el contrato sea más corto, se prorroga cada año hasta 5 años (7 si el casero es una empresa), salvo que tú avises con 30 días de que no quieres seguir.',
      'Pasados esos 5 o 7 años, si ninguno avisa (el casero con 4 meses y tú con 2), se prorroga año a año hasta 3 años más.',
      'Hay excepciones, como que el casero necesite la vivienda para él o su familia si lo dejó escrito en el contrato.',
    ],
    palabras: ['alquiler', 'piso', 'contrato', 'prorroga', 'cinco años', 'renovar', 'casero', 'echar'],
  },
  {
    id: 'alquiler-subida',
    tema: 'Alquiler de vivienda',
    norma: LAU,
    articulo: 'Artículo 18',
    url: LAU_URL,
    pregunta: '¿Cuánto me pueden subir el alquiler cada año?',
    respuesta: [
      'Solo una vez al año, en el aniversario del contrato, y solo si el contrato lo prevé: si no dice nada, la renta no se actualiza.',
      'La subida no puede superar la variación del Índice de Referencia para la Actualización de los Contratos de Arrendamiento de Vivienda (IRAV) en la fecha de la actualización.',
      'La nueva renta se paga a partir del mes siguiente a que te lo notifiquen por escrito.',
    ],
    palabras: ['subida', 'alquiler', 'actualizacion', 'irav', 'ipc', 'renta', 'subir el alquiler'],
  },
  {
    id: 'alquiler-fianza',
    tema: 'Alquiler de vivienda',
    norma: LAU,
    articulo: 'Artículo 36',
    url: LAU_URL,
    pregunta: '¿Cuánta fianza me pueden pedir?',
    respuesta: [
      'Un mes de renta como fianza obligatoria.',
      'Además, como garantía adicional, como mucho dos meses más en contratos de hasta 5 años (7 si el casero es una empresa).',
      'No te pueden obligar a contratar un seguro de impago. Si no te devuelven la fianza en un mes desde que entregas las llaves, genera intereses.',
    ],
    palabras: ['fianza', 'deposito', 'garantia', 'seguro de impago', 'devolver fianza'],
  },
  {
    id: 'alquiler-salir',
    tema: 'Alquiler de vivienda',
    norma: LAU,
    articulo: 'Artículo 11',
    url: LAU_URL,
    pregunta: '¿Puedo irme del piso antes de que acabe el contrato?',
    respuesta: [
      'Sí, a partir de los 6 meses, avisando al casero con al menos 30 días de antelación.',
      'Irte así no te obliga a pagar una indemnización al casero.',
    ],
    palabras: ['dejar el piso', 'irme', 'desistir', 'antes de tiempo', 'preaviso', 'alquiler'],
  },
  {
    id: 'devolucion-online',
    tema: 'Compras',
    norma: CONSUMO,
    articulo: 'Artículos 92, 102 y 107',
    url: CONSUMO_URL,
    pregunta: '¿Puedo devolver algo que he comprado por internet?',
    respuesta: [
      'Sí: en las compras a distancia (internet, teléfono) o fuera de la tienda tienes 14 días naturales para desistir sin dar explicaciones.',
      'Los 14 días cuentan desde que recibes el producto. La ley prevé algunas excepciones (artículo 103).',
      'La empresa debe devolverte el dinero, incluido el envío ordinario, en un máximo de 14 días desde que la avisas.',
    ],
    palabras: ['devolucion', 'devolver', 'internet', 'online', 'compra', 'desistimiento', 'catorce dias'],
  },
  {
    id: 'garantia',
    tema: 'Compras',
    norma: CONSUMO,
    articulo: 'Artículo 120',
    url: CONSUMO_URL,
    pregunta: '¿Cuánto dura la garantía de lo que compro?',
    respuesta: [
      'El vendedor responde de los defectos que se manifiesten en los 3 años siguientes a la entrega de un producto nuevo.',
      'En los contenidos y servicios digitales, 2 años. En productos de segunda mano se puede pactar menos, pero nunca menos de 1 año.',
    ],
    palabras: ['garantia', 'averia', 'defecto', 'roto', 'tres años', 'reparacion'],
  },
];
