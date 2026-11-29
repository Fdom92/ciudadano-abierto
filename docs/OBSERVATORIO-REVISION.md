# Revisión del Observatorio España: interfaz y datos (29/11/2026)

Objetivo: que cada pestaña sea un **pilar** que importa a la ciudadanía, que muestre primero las gráficas más relevantes
y que deje los indicadores y los datos de origen como detalle o contexto. Claro, sencillo y fácil de usar.

## 1. Diagnóstico

### Organización
- **Cuatro clasificaciones distintas a la vez**: 5 secciones de navegación, 8 categorías de análisis, 15 temas de los
  contrastes e indicadores y 5 grupos del panel de indicadores. Un mismo asunto aparece con nombres diferentes según la página.
- **La información de un asunto está repartida**. Pensiones, por ejemplo, aparece en Situación de España (análisis),
  Dinero público (sección «Pensiones»), Resultados por tema, Indicadores y Gestión de gobiernos. Vivienda, en cinco sitios.
- **Páginas muy largas**: Dinero público ocupa unos 5.300 px en escritorio; Situación de España, unos 7.300 px en móvil.
- **El buscador ocupa la cabecera de todas las páginas** y empuja el contenido hacia abajo.
- **Datos y política mezclados**: «Gestión de gobiernos» combina indicadores por presidencia, resultados por tema y promesas;
  «Elecciones» es solo una página de enlaces.

### Datos (82 series en `historico`, `vivienda` y `calidad`)
- La mayoría son oficiales (Eurostat, INE, Banco de España, MIVAU, BOE). **Fuentes secundarias**: 3 series de pensiones
  («Todo lo que pagas», a partir de la Seguridad Social) y 2 de fijos discontinuos (UGT, explotación de la EPA). Ya se indican.
- **Duplicados con distinta fuente o frecuencia**: temporalidad (Eurostat anual y Ministerio de Trabajo trimestral) y parcialidad
  no deseada (las mismas dos fuentes). Conviene mostrar una y usar la otra como contraste.
- **Cobertura desigual**: vivienda tiene 25 series; seguridad, defensa e instituciones, una o dos. Los alquileres declarados
  (SERPAVI) solo cubren tres comunidades.
- **Corrección**: las series salariales (INE, EPA 2020–2025) y de horas trabajadas estaban en `calidad.json`; ya se han publicado
  los análisis «Salarios frente a inflación» y «Ocupación frente a horas». Quedan pendientes «Pensiones frente a salarios»
  (falta la pensión media) y «Hogares frente a viviendas» (falta la serie de hogares).

## 2. Pestañas por pilares (aprobado e implementado el 29/11/2026)

| Pilar | Pregunta que responde | Gráficas principales (nivel 1) | Detalle y contexto |
|-------|----------------------|--------------------------------|--------------------|
| **Tu bolsillo** | ¿Llego mejor o peor a fin de mes? | Salarios frente a inflación · Salario bruto frente a neto · PIB frente a PIB por habitante | Indicadores de economía y salarios, cesta de la compra, riesgo de pobreza, «Tu bolsillo» |
| **Trabajo** | ¿Hay más y mejor empleo? | Ocupación frente a horas · Paro (EPA) | Temporalidad, parcialidad, paro juvenil y de larga duración, fijos discontinuos, contrastes de empleo |
| **Vivienda** | ¿Puedo comprar o alquilar? | Precio frente a renta de los hogares · Años de renta para comprar · Viviendas terminadas | Alquiler, esfuerzo, sobrecarga, construcción libre y protegida, contrastes de vivienda |
| **Pensiones** | ¿Están aseguradas las pensiones? | Cotizaciones frente a gasto · Proyección de AIReF | Cotizaciones, gasto contributivo, gasto en vejez, FEDEA |
| **Servicios públicos** | ¿Cómo funcionan sanidad, educación y protección social? | Gasto sanitario frente a resultados · Educación frente a la OCDE | Listas de espera, camas, abandono escolar, familia, pobreza |
| **Dinero público** | ¿De dónde sale y a dónde va? | Cada 100 € de gasto · Recaudación por impuesto · Deuda | Ejecución, presupuestos, contratos, subvenciones, altos cargos, cooperación |
| **Gobierno y elecciones** | ¿Qué se prometió y qué se cumplió? | Promesas por estado · Indicadores por presidencia | Programas, debate, verificaciones, cuaderno |
| **Tu territorio** | ¿Cómo está mi comunidad o municipio? | Ficha del territorio elegido | Mapa, renta, deuda, paro, compromisos locales |

La portada pasa a ser un **resumen**: una cifra y una frase por pilar, con enlace a cada pestaña. «Fuentes y cobertura»
y el buscador se mantienen como herramientas (el buscador, arriba solo en la portada y como icono en el resto).

### Plantilla común de cada pilar
1. **Pregunta del pilar** y 2–3 análisis a pantalla completa (cifra, gráfica, frase, fuentes al pie).
2. **«¿Qué quieres saber?»**: preguntas guiadas del pilar.
3. **Detalle** (plegado): indicadores del pilar con minigráficas, contrastes por tema, comparativa OCDE.
4. **Fuentes y datos**: enlaces y descargas.

Todas las rutas de la V10 se mantienen y redirigen a su pilar (por ejemplo, `contraste?tema=Vivienda` → Vivienda).

## 3. Herramientas de cálculo: simplificación
- Formularios con **lo imprescindible a la vista** y el resto en «Más opciones» (Mi Nómina pasa de 10 a 3 campos visibles).
- En móvil, **el resultado primero** y el formulario debajo, o resultado fijo al pie.
- Una sola cifra protagonista por herramienta y el desglose plegado.

## 4. Implementado
- Navegación por los 8 pilares; portada con una cifra por pilar; el buscador solo en la portada.
- Plantilla común en Tu bolsillo, Trabajo, Vivienda, Pensiones y Servicios públicos; Dinero público y Gobierno y elecciones
  empiezan por su gráfica clave y dejan el resto como detalle; Elecciones se integra en Gobierno y elecciones.
- Nuevos análisis con datos ya disponibles: paro frente a la UE y abandono escolar frente a la UE y la OCDE.
- Las rutas de la V10 se conservan (`electoral` redirige a `politicas`; `contraste`, `datos`, `pactos`, `programas` y `debate` siguen accesibles).
