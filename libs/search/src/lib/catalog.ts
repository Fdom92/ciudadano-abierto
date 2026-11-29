/** Catálogo de herramientas de Ciudadano Abierto (especificación §5 y §6). */
export type Category = 'transparencia' | 'economia' | 'hogar' | 'derechos';

export const CATEGORY_LABEL: Record<Category, string> = {
  transparencia: 'Transparencia y ciudadanía',
  economia: 'Economía y finanzas',
  hogar: 'Hogar y sostenibilidad',
  derechos: 'Derechos y servicios públicos',
};

export interface Tool {
  id: string;
  name: string;
  category: Category;
  /** Qué problema resuelve, en una frase. */
  problem: string;
  version: string;
  /** Estado de la versión actual. */
  status: 'disponible' | 'en-construccion';
  /** Palabras y expresiones con las que la gente busca este problema. */
  keywords: string[];
}

export const TOOLS: Tool[] = [
  {
    id: 'observatorio-espana', name: 'Observatorio España', category: 'transparencia', version: '0.1.0', status: 'en-construccion',
    problem: 'Entender cómo evolucionan la economía, el empleo, la vivienda y el dinero público, con datos oficiales y sin interpretaciones partidistas.',
    keywords: ['impuestos', 'donde van mis impuestos', 'gasto publico', 'deuda publica', 'pib', 'paro', 'inflacion', 'gobierno', 'elecciones', 'programas electorales', 'promesas', 'indicadores', 'pensiones', 'vivienda', 'presupuesto del estado', 'dinero publico'],
  },
  {
    id: 'observatorio-municipal', name: 'Observatorio Municipal', category: 'transparencia', version: '0.1.0', status: 'en-construccion',
    problem: 'Conocer la población, el paro, la renta y la deuda de cualquier municipio.',
    keywords: ['ayuntamiento', 'municipio', 'mi pueblo', 'mi ciudad', 'deuda municipal', 'cuanto debe mi ayuntamiento', 'poblacion', 'paro registrado', 'renta media', 'padron'],
  },
  {
    id: 'mi-nomina', name: 'Mi Nómina', category: 'economia', version: '0.1.0', status: 'disponible',
    problem: 'Saber cuánto vas a cobrar al mes a partir del salario bruto, y por qué.',
    keywords: ['nomina', 'sueldo', 'salario', 'bruto', 'neto', 'cuanto voy a cobrar', 'cobrar al mes', 'irpf', 'retencion', 'cotizaciones', 'pagas extra', 'subida de sueldo'],
  },
  {
    id: 'mi-hipoteca', name: 'Mi Hipoteca', category: 'economia', version: '0.1.0', status: 'disponible',
    problem: 'Calcular la cuota y el coste total de una hipoteca o un préstamo antes de firmar.',
    keywords: ['hipoteca', 'comprar una casa', 'comprar piso', 'prestamo', 'cuota', 'amortizacion', 'amortizar', 'intereses', 'euribor', 'credito'],
  },
  {
    id: 'mi-poder-adquisitivo', name: 'Mi Poder Adquisitivo', category: 'economia', version: '0.1.0', status: 'disponible',
    problem: 'Ver cuánto ha perdido o ganado tu dinero o tu salario con la inflación.',
    keywords: ['inflacion', 'ipc', 'poder adquisitivo', 'subida de precios', 'cuanto valia', 'actualizar salario', 'euros de antes', 'carestia'],
  },
  {
    id: 'mi-jubilacion', name: 'Mi Jubilación', category: 'economia', version: '0.1.0', status: 'disponible',
    problem: 'Simular cuánto puedes ahorrar para la jubilación según distintos supuestos.',
    keywords: ['jubilacion', 'jubilarme', 'retiro', 'ahorro a largo plazo', 'plan de pensiones', 'pension privada', 'interes compuesto'],
  },
  {
    id: 'economia-familiar', name: 'Economía Familiar', category: 'economia', version: '0.1.0', status: 'disponible',
    problem: 'Organizar ingresos y gastos de casa y saber cuánto puedes ahorrar cada mes.',
    keywords: ['presupuesto familiar', 'gastos de casa', 'ingresos y gastos', 'ahorrar', 'llegar a fin de mes', 'cuentas de casa', 'economia domestica'],
  },
  {
    id: 'mi-autonomo', name: 'Mi Autónomo', category: 'economia', version: '0.1.0', status: 'disponible',
    problem: 'Saber cuánto te queda de verdad como autónomo después de cuota, IVA e IRPF.',
    keywords: ['autonomo', 'cuota de autonomos', 'reta', 'factura', 'iva', 'freelance', 'tarifa por hora', 'cuanto cobrar', 'trabajar por cuenta propia'],
  },
  {
    id: 'aprende-finanzas', name: 'Aprende Finanzas', category: 'economia', version: '0.1.0', status: 'disponible',
    problem: 'Entender interés compuesto, deuda y fondo de emergencia con ejemplos que puedes tocar.',
    keywords: ['aprender finanzas', 'educacion financiera', 'interes compuesto', 'fondo de emergencia', 'deudas', 'endeudamiento', 'invertir', 'ahorro'],
  },
  {
    id: 'hogar-preparado', name: 'Hogar Preparado', category: 'hogar', version: '0.1.0', status: 'disponible',
    problem: 'Preparar a tu familia para una emergencia: agua, kit básico y plan de contacto.',
    keywords: ['emergencia', 'apagon', 'que necesito si hay un apagon', 'kit de emergencia', 'mochila', 'agua', 'reservas', 'proteccion civil', 'catastrofe', 'inundacion'],
  },
  {
    id: 'mi-energia', name: 'Mi Energía', category: 'hogar', version: '0.1.0', status: 'disponible',
    problem: 'Estimar lo que cuesta tu consumo de luz y si te compensan las placas solares.',
    keywords: ['energia', 'consumo electrico', 'kwh', 'placas solares', 'autoconsumo', 'fotovoltaica', 'ahorro energetico'],
  },
  {
    id: 'mi-factura', name: 'Mi Factura', category: 'hogar', version: '0.1.0', status: 'disponible',
    problem: 'Entender cada línea de tu factura de la luz y comparar dos tarifas.',
    keywords: ['factura de la luz', 'recibo de la luz', 'tarifa electrica', 'potencia contratada', 'comparar tarifas', 'electricidad'],
  },
  {
    id: 'ayudas-a-mi-alcance', name: 'Ayudas a mi Alcance', category: 'derechos', version: '0.1.0', status: 'en-construccion',
    problem: 'Descubrir qué ayudas públicas estatales podrían corresponderte.',
    keywords: ['ayudas', 'subvenciones', 'prestaciones', 'que ayudas tengo por tener hijos', 'hijos', 'ingreso minimo vital', 'bono social', 'desempleo', 'familia numerosa'],
  },
  {
    id: 'conoce-tus-derechos', name: 'Conoce tus Derechos', category: 'derechos', version: '0.1.0', status: 'disponible',
    problem: 'Saber qué dice la ley sobre tus permisos, despidos, alquiler y compras.',
    keywords: ['derechos', 'derechos laborales', 'permisos', 'vacaciones', 'despido', 'indemnizacion', 'alquiler', 'casero', 'consumidor', 'baja por nacimiento', 'estatuto de los trabajadores'],
  },
  {
    id: 'tramites-facil', name: 'Trámites Fácil', category: 'derechos', version: '0.1.0', status: 'en-construccion',
    problem: 'Hacer trámites habituales paso a paso: DNI, certificado digital, Cl@ve, vida laboral.',
    keywords: ['tramites', 'dni', 'renovar dni', 'certificado digital', 'clave', 'vida laboral', 'empadronarse', 'tarjeta sanitaria', 'cita previa'],
  },
];
