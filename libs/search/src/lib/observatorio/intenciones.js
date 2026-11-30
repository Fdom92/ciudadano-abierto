// Portado sin cambios desde la V10 original (historial de git), web/intenciones.js (V10).
/* eslint-disable */
// Local, deterministic semantic retrieval: phrases describe concepts, not answers.
const intents = [
  ['Poder adquisitivo', /poder adquisitivo|(?:cobr|gan|sueld|salari|nomina)\w*.*(?:real|inflacion|precios|antes)|(?:dinero|sueldo).*cunde|llegar a fin de mes/, ['mediana-real','sueldo-mediano','inflacion-armonizada','precios-alimentos','riesgo-pobreza']],
  ['Coste de la vida', /coste de (?:la )?vida|cesta de la compra|compra del supermercado|comida mas cara|subida de precios|encarecimiento|todo mas caro/, ['inflacion-armonizada','precios-alimentos','mediana-real']],
  ['Salarios', /cuanto (?:cobra|gana)\w*|salario medio|sueldo medio|nomina media/, ['sueldo-medio','sueldo-mediano','mediana-real']],
  ['Salario mínimo', /salario minimo|sueldo minimo|\bsmi\b/, ['smi-anual']],
  ['Acceso a la vivienda', /comprar (?:una |un )?(?:casa|piso|vivienda)|(?:casa|piso|vivienda).*car[oa]s?|acceso a la vivienda|esfuerzo hipotecario|anos.*(?:comprar|vivienda)|(?:precio|cuesta).*hipoteca/, ['bde-anos-renta','bde-esfuerzo','precio-vivienda','bde-tipo','bde-plazo']],
  ['Construcción de vivienda', /(?:constru|edific|levant)\w*.*(?:casas|pisos|vivienda)|(?:casas|pisos|viviendas).*(?:constru|nuevas|terminad|iniciad)|oferta de vivienda/, ['viv-terminadas','viv-iniciadas','viv-protegidas-fin','viv-libres-fin']],
  ['Vivienda protegida', /vivienda (?:publica|protegida|de proteccion oficial)|\bvpo\b/, ['viv-protegidas-fin','viv-protegidas-ini']],
  ['Alquiler y asequibilidad', /(?:alquiler|alquilar).*(?:caro|subid|precio|pagar|coste)|(?:precio|coste).*alquiler|inquilin|desahucio/, ['ine-ipva-tasa','sobrecarga-alquiler-mercado','atrasos-vivienda']],
  ['Acceso a la sanidad', /lista[s]? de espera|(?:tard|esper)\w*.*(?:medico|especialista|consulta|operacion)|(?:medico|consulta).*espera|cita medica/, ['espera-medica','consulta-no-atendida','camas-hospitalarias']],
  ['Empleo y desempleo', /(?:gente|persona[s]?|jovenes).*sin trabajo|encontrar (?:un )?trabajo|sin empleo|cuanta gente trabaja|puestos de trabajo/, ['paro-trimestral','paro-joven','ocupacion-trimestral','empleo-2064']],
  ['Calidad del empleo', /trabajo precario|precariedad|contratos temporales|trabajo a media jornada|calidad del empleo|trabajo estable/, ['temporalidad-asalariada','parcialidad-involuntaria','horas-efectivas','fd-inactividad']],
  ['Pensiones y cotizaciones', /(?:pension|jubilacion)\w*.*(?:sosten|pag|financi|cotiz)|(?:pag|financi|cotiz)\w*.*(?:pension|jubilacion)|hucha de las pensiones|quiebra.*pensiones/, ['ss-cobertura','ss-cotizaciones','ss-contributivas']],
  ['Finanzas públicas', /(?:deuda|debe|endeudamiento).*(?:estado|pais|espana|gobierno)|deficit publico|agujero presupuestario|cuanto debemos/, ['deuda-euros','deuda-pib','saldo-publico']],
  ['Presión fiscal', /(?:pag|recaud)\w*.*impuestos|carga fiscal|presion fiscal|nos frien a impuestos/, ['presion-fiscal','iva']],
  ['Economía por habitante', /economia.*(?:persona|habitante|ciudadano)|riqueza por habitante|pib per capita|crece.*economia|crecimiento economico/, ['pib-real-habitante','crecimiento-real','ecv-renta-hogar']],
  ['Educación', /fracaso escolar|dejan (?:de estudiar|los estudios)|abandono escolar|ninis/, ['abandono-educativo','sin-empleo-formacion','educacion-superior-joven']],
  ['Pobreza', /familias.*(?:pobres|necesidad)|pobreza|exclusion social/, ['riesgo-pobreza','ecv-renta-hogar']],
  ['Natalidad', /nacen|nacimientos|natalidad|hijos por mujer|tasa de fertilidad/, ['fecundidad','poblacion-residente']],
  ['Seguridad', /asesinatos|homicidios|(?:seguridad|delincuencia|criminalidad).*ciudadana/, ['homicidio']],
  ['Energía', /dependencia energetica|energia (?:limpia|renovable)|importamos energia/, ['dependencia-energetica','renovables']],
];

export function semanticIntent(q) {
  return intents.find(([,pattern])=>pattern.test(q)) || null;
}

// Normalize common everyday terms before routing, retaining names and dates.
export function expandQuery(q) {
  return q.replace(/\b(?:consistorio|alcaldia)\b/g,'ayuntamiento')
    .replace(/\b(?:deudas|endeudamiento)\b/g,'deuda')
    .replace(/\b(?:desempleados|parados)\b/g,'paro')
    .replace(/\b(?:habitante[s]?|vecinos)\b/g,'habitantes')
    .replace(/\b(?:fondos|partidas)\b/g,'dinero')
    .replace(/\b(?:envia|envian|manda|mandan|destina|destinan)\b/g,'da')
    .replace(/\b(?:extranjeros|migrantes|inmigrantes)\b/g,'inmigrantes');
}
