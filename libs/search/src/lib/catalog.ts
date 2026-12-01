/** Catálogo de herramientas de Ciudadano Abierto (especificación §5 y §6). */
/** Necesidades del ciudadano: agrupan las herramientas por lo que resuelven, no por su tema técnico. */
export type Category = 'dinero' | 'casa' | 'vida' | 'pais';

export const CATEGORY_LABEL: Record<Category, string> = {
  dinero: 'Mi dinero',
  casa: 'Mi casa',
  vida: 'Mi vida',
  pais: 'Mi país',
};

/** Qué encuentras en cada necesidad, en una línea. */
export const CATEGORY_DESC: Record<Category, string> = {
  dinero: 'Tu sueldo, tus ahorros y tus gastos.',
  casa: 'La hipoteca, la luz y estar preparado para una emergencia.',
  vida: 'Ayudas, derechos y trámites, explicados.',
  pais: 'Cómo va España y cómo está tu municipio.',
};

/** Orden en que se muestran las necesidades. */
export const CATEGORIES: Category[] = ['dinero', 'casa', 'vida', 'pais'];

export interface Tool {
  id: string;
  name: string;
  category: Category;
  /** Qué problema resuelve, en una frase. */
  problem: string;
  /** Estado de la versión actual. */
  /** `proximamente`: aún sin contenido verificado; su página explica qué hará. */
  status: 'disponible' | 'en-construccion' | 'proximamente';
  /** Palabras y expresiones con las que la gente busca este problema. */
  keywords: string[];
}

export const TOOLS: Tool[] = [
  {
    id: 'observatorio-espana',
    name: 'Observatorio España',
    category: 'pais',
    status: 'disponible',
    problem: 'Ver cómo van el empleo, los precios, la vivienda y el dinero público, con datos oficiales y sin sesgo partidista.',
    keywords: [
      'impuestos',
      'donde van mis impuestos',
      'gasto publico',
      'deuda publica',
      'pib',
      'paro',
      'inflacion',
      'gobierno',
      'elecciones',
      'programas electorales',
      'promesas',
      'indicadores',
      'pensiones',
      'vivienda',
      'presupuesto del estado',
      'dinero publico',
    ],
  },
  {
    id: 'observatorio-municipal',
    name: 'Observatorio Municipal',
    category: 'pais',
    status: 'disponible',
    problem: 'Conocer la población, el paro, la renta y la deuda de cualquier municipio.',
    keywords: [
      'ayuntamiento',
      'municipio',
      'mi pueblo',
      'mi ciudad',
      'deuda municipal',
      'cuanto debe mi ayuntamiento',
      'poblacion',
      'paro registrado',
      'renta media',
      'padron',
    ],
  },
  {
    id: 'mi-nomina',
    name: 'Mi Nómina',
    category: 'dinero',
    status: 'disponible',
    problem: 'Saber cuánto vas a cobrar al mes a partir del salario bruto, y por qué.',
    keywords: [
      'nomina',
      'sueldo',
      'salario',
      'bruto',
      'neto',
      'cuanto voy a cobrar',
      'cobrar al mes',
      'irpf',
      'retencion',
      'cotizaciones',
      'pagas extra',
      'subida de sueldo',
    ],
  },
  {
    id: 'mi-hipoteca',
    name: 'Mi Hipoteca',
    category: 'casa',
    status: 'disponible',
    problem: 'Calcular la cuota y el coste total de una hipoteca o un préstamo antes de firmar.',
    keywords: ['hipoteca', 'comprar una casa', 'comprar piso', 'prestamo', 'cuota', 'amortizacion', 'amortizar', 'intereses', 'euribor', 'credito'],
  },
  {
    id: 'mi-poder-adquisitivo',
    name: 'Mi Poder Adquisitivo',
    category: 'dinero',
    status: 'disponible',
    problem: 'Ver cuánto ha perdido o ganado tu dinero o tu salario con la inflación.',
    keywords: ['inflacion', 'ipc', 'poder adquisitivo', 'subida de precios', 'cuanto valia', 'actualizar salario', 'euros de antes', 'carestia'],
  },
  {
    id: 'economia-familiar',
    name: 'Economía Familiar',
    category: 'dinero',
    status: 'disponible',
    problem: 'Organizar ingresos y gastos de casa y saber cuánto puedes ahorrar cada mes.',
    keywords: ['presupuesto familiar', 'gastos de casa', 'ingresos y gastos', 'ahorrar', 'llegar a fin de mes', 'cuentas de casa', 'economia domestica'],
  },
  {
    id: 'mi-autonomo',
    name: 'Mi Autónomo',
    category: 'dinero',
    status: 'disponible',
    problem: 'Saber cuánto te queda de verdad como autónomo después de cuota, IVA e IRPF.',
    keywords: ['autonomo', 'cuota de autonomos', 'reta', 'factura', 'iva', 'freelance', 'tarifa por hora', 'cuanto cobrar', 'trabajar por cuenta propia'],
  },
  {
    id: 'ahorrar-con-cabeza',
    name: 'Ahorrar con cabeza',
    category: 'dinero',
    status: 'disponible',
    problem: 'Saber cuánto guardar para imprevistos y para la jubilación, y cuánto cuesta de verdad una deuda.',
    keywords: [
      'ahorro',
      'ahorrar',
      'fondo de emergencia',
      'imprevistos',
      'jubilacion',
      'jubilarme',
      'retiro',
      'ahorro a largo plazo',
      'plan de pensiones',
      'pension privada',
      'interes compuesto',
      'deudas',
      'endeudamiento',
      'prestamo personal',
      'aprender finanzas',
      'educacion financiera',
      'invertir',
    ],
  },
  {
    id: 'hogar-preparado',
    name: 'Hogar Preparado',
    category: 'casa',
    status: 'disponible',
    problem: 'Preparar a tu familia para una emergencia: agua, kit básico y plan de contacto.',
    keywords: [
      'emergencia',
      'apagon',
      'que necesito si hay un apagon',
      'kit de emergencia',
      'mochila',
      'agua',
      'reservas',
      'proteccion civil',
      'catastrofe',
      'inundacion',
    ],
  },
  {
    id: 'mi-luz',
    name: 'Mi Luz',
    category: 'casa',
    status: 'disponible',
    problem: 'Entender tu factura de la luz, comparar dos tarifas y ver si te compensan las placas solares.',
    keywords: [
      'factura de la luz',
      'recibo de la luz',
      'tarifa electrica',
      'potencia contratada',
      'comparar tarifas',
      'electricidad',
      'energia',
      'consumo electrico',
      'kwh',
      'placas solares',
      'autoconsumo',
      'fotovoltaica',
      'ahorro energetico',
    ],
  },
  {
    id: 'ayudas-a-mi-alcance',
    name: 'Ayudas a mi Alcance',
    category: 'vida',
    status: 'disponible',
    problem: 'Descubrir qué ayudas públicas estatales podrían corresponderte.',
    keywords: [
      'ayudas',
      'subvenciones',
      'prestaciones',
      'que ayudas tengo por tener hijos',
      'hijos',
      'ingreso minimo vital',
      'bono social',
      'desempleo',
      'familia numerosa',
    ],
  },
  {
    id: 'conoce-tus-derechos',
    name: 'Conoce tus Derechos',
    category: 'vida',
    status: 'disponible',
    problem: 'Saber qué dice la ley sobre tu trabajo, tu alquiler y tus compras.',
    keywords: [
      'derechos',
      'derechos laborales',
      'permisos',
      'despido',
      'indemnizacion',
      'baja por nacimiento',
      'estatuto de los trabajadores',
      'vacaciones',
      'horas extra',
      'lactancia',
      'alquiler',
      'fianza',
      'subida del alquiler',
      'casero',
      'devolucion',
      'garantia',
      'consumidor',
    ],
  },
  {
    id: 'tramites-facil',
    name: 'Trámites Fácil',
    category: 'vida',
    status: 'disponible',
    problem: 'Hacer paso a paso trámites como renovar el DNI o pedir la vida laboral.',
    keywords: ['tramites', 'dni', 'renovar dni', 'certificado digital', 'clave', 'vida laboral', 'empadronarse', 'tarjeta sanitaria', 'cita previa'],
  },
];
