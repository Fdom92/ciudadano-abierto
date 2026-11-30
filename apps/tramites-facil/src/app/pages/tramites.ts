/**
 * Guías de trámites leídas en la sede oficial de cada organismo el 30/11/2026 (docs/PARAMETROS-VERIFICADOS.md).
 * Solo se incluye lo que dice la fuente; lo que no se ha podido leer (precios de la videoidentificación, cita previa del DNI) no se afirma.
 */
export interface Enlace {
  label: string;
  url: string;
}

export interface Tramite {
  id: string;
  titulo: string;
  /** Una frase: para qué sirve. */
  resumen: string;
  organismo: string;
  queEs: string[];
  quien: string[];
  necesitas: string[];
  pasos: string[];
  aTener: string[];
  enlaces: Enlace[];
  /** Páginas oficiales de las que sale la guía. */
  fuentes: Enlace[];
  revisado: string;
  palabras: string[];
}

const DNIE = 'https://www.dnielectronico.es/PortalDNIe/PRF1_Cons02.action?pag=';
const CLAVE = 'https://clave.gob.es';
const FNMT = 'https://www.sede.fnmt.gob.es/certificados/persona-fisica';

export const TRAMITES: Tramite[] = [
  {
    id: 'renovar-dni',
    titulo: 'Renovar el DNI',
    resumen: 'Qué llevar, cuánto cuesta y cuánto dura el nuevo DNI.',
    organismo: 'Policía Nacional (Ministerio del Interior)',
    queEs: [
      'El DNI se renueva en persona en una Unidad de Documentación de la Policía Nacional. Puedes hacerlo dentro de los últimos 180 días antes de que caduque.',
      'Si lo pierdes, te lo roban o se estropea (también si se despega el chip), tienes que pedir un duplicado enseguida.',
    ],
    quien: [
      'La persona titular, en persona. Los menores y las personas con capacidad judicialmente complementada acuden con quien tenga su patria potestad, tutela o medida de apoyo.',
    ],
    necesitas: [
      'El DNI que vas a renovar. Si lo has perdido o te lo han robado, la denuncia (puedes ponerla en la propia Unidad de Documentación).',
      'Una foto reciente en color de 32 × 26 mm, con fondo blanco liso, de frente, con la cabeza descubierta y sin gafas oscuras, de como mucho 2 años. Algunas oficinas hacen la foto en un módulo automático.',
      'Si has cambiado de domicilio: certificado o volante de empadronamiento de los últimos 3 meses. No hace falta si no te opones a que consulten el padrón y te empadronaste hace al menos 2 meses.',
      'Si han cambiado tus datos de filiación: certificado del Registro Civil de los últimos 6 meses.',
      'La tasa: 12 €, en efectivo o con tarjeta en la oficina, o con tarjeta al pedir cita por internet.',
    ],
    pasos: [
      'Pide cita previa en la web oficial de cita del DNI. Puedes pagar la tasa en ese momento.',
      'Acude a la Unidad de Documentación con la documentación y la foto.',
      'Allí se tramita la renovación del documento.',
    ],
    aTener: [
      'Es gratis si renuevas por cambio de domicilio o de datos con el DNI en vigor, o si eres de familia numerosa (con el título o carné en vigor).',
      'Validez del nuevo DNI: 2 años si tienes menos de 5; 5 años de 5 a 29; 10 años de 30 a 69; más de 10 años desde los 70.',
      'Los certificados electrónicos del chip duran 2 años.',
    ],
    enlaces: [{ label: 'Pedir cita previa del DNI', url: 'https://www.citapreviadnie.es' }],
    fuentes: [
      { label: 'DNI electrónico · Renovación del DNI', url: `${DNIE}REF_420` },
      { label: 'DNI electrónico · Tasas', url: `${DNIE}REF_480` },
      { label: 'DNI electrónico · Validez', url: `${DNIE}REF_1070` },
    ],
    revisado: '2026-11-30',
    palabras: ['dni', 'renovar dni', 'caducado', 'documento de identidad', 'foto dni', 'tasa dni', 'perdido', 'robado', 'duplicado'],
  },
  {
    id: 'clave',
    titulo: 'Registrarse en Cl@ve',
    resumen: 'Para hacer trámites por internet con usuario y contraseña o con el móvil, sin certificado.',
    organismo: 'Administración General del Estado',
    queEs: [
      'Cl@ve es el sistema para identificarte en las webs de la Administración sin certificado electrónico. Hay que registrarse una vez.',
      'Después puedes entrar con Cl@ve Móvil (escaneas un QR o confirmas en la app), Cl@ve PIN (un código que llega al móvil, con validez limitada) o Cl@ve Permanente (usuario y contraseña, con un código por SMS para algunos trámites).',
    ],
    quien: [
      'Cualquier persona con DNI o NIE.',
      'El registro por videoidentificación es, de momento, solo para personas de nacionalidad española con DNI en vigor.',
    ],
    necesitas: [
      'Tu DNI o NIE (en buen estado, sin fundas ni fotocopias si es por vídeo).',
      'Un teléfono móvil propio (solo se puede asociar un DNI o NIE a cada número) y una dirección de correo electrónico.',
    ],
    pasos: [
      'Elige cómo registrarte. Hay cuatro formas:',
      'Con la app Cl@ve y videoidentificación: grabas tu DNI y tu cara siguiendo la app. Obtienes el nivel básico al momento; tras revisarlo un empleado público, el avanzado.',
      'Con carta de invitación: la pides en la web de registro de Cl@ve, te llega a tu domicilio fiscal y completas el registro con el código (CSV) de 16 caracteres. Nivel básico.',
      'Con certificado electrónico o DNI electrónico, por internet. Nivel avanzado.',
      'En persona, en una oficina de registro (Agencia Tributaria, Seguridad Social, SEPE, Delegaciones del Gobierno y muchas oficinas autonómicas y municipales), con tu DNI. Muchas piden cita. Nivel avanzado.',
      'Recibirás un SMS de bienvenida. Ya puedes usar Cl@ve Móvil o activar tu contraseña de Cl@ve Permanente.',
    ],
    aTener: [
      'Con el nivel básico entras en muchos servicios, pero no en todos, y no puedes usar Cl@ve Firma. Para eso necesitas el nivel avanzado.',
      'El registro en oficina tiene que hacerlo la propia persona: no vale un representante.',
    ],
    enlaces: [
      { label: 'Registrarse en Cl@ve (Agencia Tributaria)', url: 'https://sede.agenciatributaria.gob.es/Sede/clave.html' },
      { label: 'Descargar la app Cl@ve', url: 'https://sede.agenciatributaria.gob.es/Sede/ayuda/app-clave.html' },
      { label: 'Buscar una oficina de registro', url: 'https://administracion.gob.es/pagFront/atencionCiudadana/oficinas/encuentraOficina.htm' },
    ],
    fuentes: [
      { label: 'Cl@ve · Qué es', url: `${CLAVE}/clave/que-es` },
      { label: 'Cl@ve · Cómo puedo registrarme', url: `${CLAVE}/registro/como-puedo-registrarme` },
    ],
    revisado: '2026-11-30',
    palabras: ['clave', 'cl@ve', 'clave pin', 'clave permanente', 'identificarse', 'tramites por internet', 'sin certificado', 'contraseña'],
  },
  {
    id: 'vida-laboral',
    titulo: 'Pedir el informe de vida laboral',
    resumen: 'El documento con todas tus altas y bajas en la Seguridad Social y los días cotizados.',
    organismo: 'Seguridad Social (Tesorería General)',
    queEs: ['El informe de vida laboral recoge todas tus situaciones de alta y baja en la Seguridad Social y el número de días que has estado de alta.'],
    quien: ['La persona trabajadora, sobre sí misma.'],
    necesitas: [
      'Para verlo al momento por internet: identificarte electrónicamente en la sede como persona física, en nombre propio.',
      'Sin identificación electrónica: tus datos para pedir que te lo envíen por correo postal a tu domicilio.',
    ],
    pasos: [
      'Entra en la sede de la Seguridad Social, apartado «Informes y certificados».',
      'Elige «Informe de tu vida laboral» y pulsa «Obtener acceso». Puedes verlo completo o acotado a unas fechas, y descargarlo.',
      'Si no tienes identificación electrónica, en Importass elige «Recibir informe en mi domicilio» y te llegará por correo.',
    ],
    aTener: ['En la misma sección puedes pedir el informe de bases de cotización o un informe de situación a una fecha concreta.'],
    enlaces: [
      {
        label: 'Informes y certificados (sede de la Seguridad Social)',
        url: 'https://sede.seg-social.gob.es/wps/portal/sede/sede/Ciudadanos/informes+y+certificados/01informes+y+certificados',
      },
      { label: 'Recibirlo por correo (Importass)', url: 'https://portal.seg-social.gob.es/wps/portal/importass/importass/tramites/enviovidalaboraldomicilio' },
    ],
    fuentes: [
      {
        label: 'Sede de la Seguridad Social · Informes y certificados',
        url: 'https://sede.seg-social.gob.es/wps/portal/sede/sede/Ciudadanos/informes+y+certificados/01informes+y+certificados',
      },
    ],
    revisado: '2026-11-30',
    palabras: ['vida laboral', 'informe vida laboral', 'dias cotizados', 'cotizacion', 'seguridad social', 'altas y bajas'],
  },
  {
    id: 'certificado-digital',
    titulo: 'Obtener el certificado digital',
    resumen: 'El certificado de persona física de la FNMT, para identificarte y firmar por internet.',
    organismo: 'Fábrica Nacional de Moneda y Timbre (FNMT)',
    queEs: [
      'Es un archivo que se instala en tu ordenador y te permite identificarte y firmar documentos en las webs de la Administración.',
      'Aquí explicamos la forma más común: solicitarlo por internet y acreditar tu identidad en una oficina. La FNMT también ofrece obtenerlo con el DNI electrónico, por videoidentificación (de pago) o en el móvil.',
    ],
    quien: ['Personas mayores de 18 años o menores emancipados.'],
    necesitas: [
      'Un ordenador donde hacer todo el proceso (solicitud y descarga en el mismo equipo y con el mismo usuario, sin formatearlo entre medias).',
      'El programa «Configurador FNMT-RCM», que se descarga de la sede de la FNMT (Windows, macOS y Linux).',
      'Una dirección de correo electrónico.',
      'Para la oficina: el código de solicitud que te llega por correo y tu DNI, pasaporte o carné de conducir (personas extranjeras: el documento con el NIE junto con el pasaporte o documento de identidad).',
    ],
    pasos: [
      'Configuración previa: instala el Configurador FNMT-RCM.',
      'Solicitud por internet: rellena el formulario y crea una contraseña (guárdala: sin ella no podrás descargarlo). Recibirás un código de solicitud por correo.',
      'Acredita tu identidad en persona en una Oficina de Acreditación de Identidad (hay más de 2.400; muchas, como las de la Agencia Tributaria o la Seguridad Social, piden cita). No se puede hacer en Correos.',
      'Descarga el certificado desde el mismo ordenador con tu código de solicitud. Haz una copia de seguridad.',
    ],
    aTener: [
      'Si no puedes ir en persona, puede ir otra persona en tu nombre, pero hace falta legitimar tu firma ante notario (no vale un poder notarial).',
      'Desde el 2 de abril de 2026 las oficinas deben aceptar también el DNI digital para identificarte.',
    ],
    enlaces: [
      { label: 'Solicitar el certificado (sede de la FNMT)', url: `${FNMT}/obtener-certificado-software` },
      { label: 'Buscar una oficina de acreditación', url: 'https://mapaoficinascert.appspot.com' },
    ],
    fuentes: [
      { label: 'FNMT · Obtener certificado con acreditación presencial', url: `${FNMT}/obtener-certificado-software` },
      { label: 'FNMT · Acreditar la identidad', url: `${FNMT}/obtener-certificado-software/acreditar-identidad` },
    ],
    revisado: '2026-11-30',
    palabras: ['certificado digital', 'certificado electronico', 'fnmt', 'firma electronica', 'firmar', 'persona fisica'],
  },
];

export const porId = (id: string | null | undefined) => TRAMITES.find((t) => t.id === id);
