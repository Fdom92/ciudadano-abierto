# Ciudadano Abierto — V0.1

## Rol

Actúa como arquitecto de software, Senior Frontend Engineer y diseñador
de producto especializado en aplicaciones de utilidad pública.

## Contexto

Ciudadano Abierto es un ecosistema de herramientas digitales gratuitas,
independientes y de código abierto cuyo objetivo es facilitar la vida
de los ciudadanos españoles.

El repositorio ya existe. Observatorio España es la primera herramienta
del ecosistema y debe conservar sus funcionalidades actuales.

Queremos lanzar una primera versión funcional de todas las aplicaciones
en GitHub Pages y, posteriormente, evolucionarlas individualmente.

## 1. Principios del proyecto

- Utilidad pública.
- Independencia política y comercial.
- Software libre y código abierto.
- Acceso gratuito y sin publicidad.
- Sin registro obligatorio.
- Privacidad por diseño.
- Fuentes oficiales y verificables.
- Lenguaje claro y comprensible.
- Accesibilidad y diseño responsive.
- Sin servidores propios ni APIs de pago.
- Costes de infraestructura mínimos o inexistentes.

No inventar datos, fuentes, requisitos legales ni funcionalidades.

## 2. Objetivo de esta fase

Construir Ciudadano Abierto V0.1 con:

- Un portal principal.
- 15 aplicaciones mínimas funcionales.
- Un sistema de diseño compartido.
- Una arquitectura preparada para crecer.
- Despliegue conjunto mediante GitHub Pages.
- Documentación y roadmap independiente para cada aplicación.

Priorizar la utilidad, estabilidad y simplicidad.

No intentar construir la versión definitiva de cada herramienta.
Cada MVP debe resolver al menos una necesidad real desde el primer día.

## 3. Arquitectura técnica

Analizar primero el repositorio existente y respetar las decisiones
arquitectónicas que ya se hayan tomado.

Arquitectura preferente:

- Monorepo Nx.
- Angular y TypeScript.
- Componentes standalone.
- Signals para el estado local cuando proceda.
- Lazy loading.
- Librerías compartidas.
- LocalStorage o IndexedDB para persistencia local.
- GitHub Actions para CI/CD.
- GitHub Pages para alojamiento estático.

Estructura orientativa:

apps/
  portal/
  observatorio-espana/
  observatorio-municipal/
  mi-nomina/
  mi-hipoteca/
  mi-poder-adquisitivo/
  mi-jubilacion/
  economia-familiar/
  hogar-preparado/
  mi-energia/
  mi-factura/
  mi-autonomo/
  ayudas-a-mi-alcance/
  conoce-tus-derechos/
  tramites-facil/
  aprende-finanzas/

libs/
  ui/
  layout/
  theme/
  charts/
  search/
  calculators/
  models/
  data-access/
  storage/
  utilities/

scripts/
docs/
.github/workflows/

No crear abstracciones innecesarias ni migrar funcionalidades existentes
sin una justificación técnica.

Las aplicaciones deben poder desarrollarse y probarse independientemente,
aunque compartan infraestructura y componentes.

## 4. Sistema de diseño

Utilizar Observatorio España como referencia visual inicial.

Crear una identidad común, profesional, moderna y neutral.

Todas las aplicaciones deben compartir:

- Cabecera y logotipo de Ciudadano Abierto.
- Navegación entre herramientas.
- Paleta de colores y tipografía.
- Tema claro y oscuro.
- Tarjetas.
- Formularios y validaciones.
- Componentes de resultados.
- Tablas y gráficas.
- Estados de carga, error y ausencia de datos.
- Formato español para fechas, monedas y porcentajes.
- Apartado de fuentes y metodología.
- Pie de página común.

El diseño debe transmitir confianza, transparencia y facilidad de uso.

Cumplir WCAG 2.2 AA en la medida de lo posible.

## 5. Portal principal

Crear una portada que funcione como centro del ecosistema.

Debe incluir:

- Presentación de Ciudadano Abierto.
- Buscador de herramientas.
- Catálogo organizado por categorías.
- Tarjetas con descripción y acceso directo.
- Indicador de versión de cada herramienta.
- Enlace al repositorio de GitHub.
- Apartado sobre el proyecto.
- Política de privacidad.
- Principios de independencia y transparencia.

Categorías:

1. Transparencia y ciudadanía.
2. Economía y finanzas.
3. Hogar y sostenibilidad.
4. Derechos y servicios públicos.

Cada tarjeta debe explicar qué problema resuelve la herramienta,
no solamente enumerar sus funcionalidades.

## 6. Aplicaciones MVP

### 6.1 Observatorio España

Portar la versión existente sin perder funcionalidades.

- Indicadores históricos.
- Comparación de gobiernos.
- Dinero público.
- Programas electorales.
- Compromisos y verificaciones.
- Buscador semántico local.
- Fuentes oficiales.
- Actualización automatizada de datos.

Mantener los datos y las pruebas existentes.

Adaptar la actualización de datos a GitHub Actions y evitar depender
del alojamiento original.

### 6.2 Observatorio Municipal

Permitir conocer la situación de cualquier municipio español.

- Buscador de municipios.
- Ficha municipal.
- Población.
- Deuda municipal.
- Renta media.
- Desempleo registrado.
- Evolución histórica.
- Fuentes y fechas de actualización.

Reutilizar los datos existentes del Observatorio España.

### 6.3 Mi Nómina

Ayudar a comprender el salario bruto y neto.

- Salario bruto anual.
- 12 o 14 pagas.
- Circunstancias personales y familiares.
- Estimación de IRPF y cotizaciones.
- Salario neto mensual y anual.
- Desglose de deducciones.
- Comparación entre dos salarios.

Identificar el ejercicio fiscal y utilizar parámetros oficiales
verificados. Mostrar claramente que es una estimación.

### 6.4 Mi Hipoteca

Ayudar a comprender el coste de una hipoteca.

- Importe del préstamo.
- Plazo.
- Tipo de interés.
- Cuota mensual.
- Intereses totales.
- Tabla de amortización.
- Comparación entre dos hipotecas.
- Simulación de amortización anticipada.

### 6.5 Mi Poder Adquisitivo

Ayudar a entender el impacto de la inflación.

- Importe o salario inicial.
- Año inicial y final.
- Inflación acumulada.
- Equivalencia monetaria.
- Pérdida o ganancia de poder adquisitivo.
- Incremento salarial necesario para compensar la inflación.

Reutilizar las series oficiales de inflación del Observatorio.

### 6.6 Mi Jubilación

Simular el ahorro a largo plazo.

- Edad actual y edad objetivo.
- Ahorro inicial.
- Aportación mensual.
- Rentabilidad configurable.
- Inflación configurable.
- Capital acumulado.
- Diferencia entre aportaciones y rendimientos.
- Escenarios prudente, intermedio y optimista.

No presentar rentabilidades futuras como garantizadas.

### 6.7 Economía Familiar

Ayudar a organizar las finanzas domésticas.

- Registro de ingresos y gastos.
- Categorías.
- Balance mensual.
- Capacidad de ahorro.
- Gráfica de distribución de gastos.
- Objetivos de ahorro.
- Persistencia local.
- Exportación e importación de datos.
- Eliminación completa de datos personales.

### 6.8 Hogar Preparado

Ayudar a las familias a prepararse para emergencias civiles.

- Configuración del número de adultos y niños.
- Checklist de preparación del hogar.
- Calculadora de reservas de agua.
- Inventario básico de suministros.
- Checklist de mochila de emergencia de 72 horas.
- Plan familiar de contactos.
- Recordatorio de revisión de suministros.
- Funcionamiento offline.

Utilizar recomendaciones oficiales de Protección Civil.

### 6.9 Mi Energía

Ayudar a comprender el consumo energético doméstico.

- Consumo mensual y anual.
- Precio del kWh.
- Estimación del coste.
- Simulador básico de autoconsumo fotovoltaico.
- Inversión inicial.
- Ahorro estimado.
- Periodo de amortización.
- Supuestos configurables.

### 6.10 Mi Factura

Ayudar a entender y comparar facturas eléctricas.

- Consumo.
- Potencia contratada.
- Precio de energía y potencia.
- Impuestos y otros conceptos configurables.
- Desglose de factura.
- Comparación manual entre dos tarifas.
- Ahorro mensual y anual estimado.

No depender inicialmente de catálogos comerciales externos.

### 6.11 Mi Autónomo

Ayudar a comprender los ingresos reales de un autónomo.

- Facturación mensual.
- Gastos profesionales.
- Cuota de autónomos.
- Provisión de impuestos.
- Beneficio estimado.
- Ingresos netos mensuales y anuales.
- Cálculo de tarifa por hora.
- Comparación orientativa con un salario por cuenta ajena.

Diferenciar claramente IVA, IRPF, cotizaciones y beneficio.

### 6.12 Ayudas a mi Alcance

Facilitar el descubrimiento de ayudas públicas.

- Catálogo inicial de ayudas estatales.
- Cuestionario básico.
- Filtros por situación laboral, familiar y económica.
- Categorías de vivienda, familia, desempleo y discapacidad.
- Requisitos principales.
- Enlaces oficiales de solicitud.
- Fecha de última revisión.

Mostrar posibles ayudas relevantes, sin garantizar su concesión.

No incluir ayudas cuyos requisitos no hayan sido verificados.

### 6.13 Conoce tus Derechos

Facilitar el acceso a información sobre derechos ciudadanos.

- Derechos laborales.
- Derechos del consumidor.
- Derechos relacionados con el alquiler.
- Permisos y conciliación familiar.
- Preguntas frecuentes.
- Buscador por necesidad.
- Referencias a legislación vigente y organismos oficiales.
- Fecha de revisión del contenido.

Diferenciar información general de asesoramiento jurídico profesional.

### 6.14 Trámites Fácil

Ayudar a realizar trámites administrativos habituales.

Incluir inicialmente:

- Renovar DNI.
- Obtener certificado digital.
- Registrarse en Cl@ve.
- Solicitar vida laboral.
- Empadronarse.
- Obtener tarjeta sanitaria.
- Solicitar prestaciones por desempleo.
- Solicitar certificados administrativos.

Cada trámite debe mostrar:

- Qué es.
- Quién puede solicitarlo.
- Documentación necesaria.
- Pasos.
- Organismo responsable.
- Enlace oficial.
- Fecha de revisión.

### 6.15 Aprende Finanzas

Facilitar la educación financiera.

- Calculadora de interés compuesto.
- Simulador de inflación.
- Calculadora de fondo de emergencia.
- Comparador de ahorro e inversión.
- Simulador de endeudamiento.
- Explicaciones sencillas.
- Ejemplos interactivos.

No recomendar productos financieros específicos.

## 7. Buscador compartido

Crear un buscador global que permita encontrar herramientas
mediante lenguaje natural.

Ejemplos:

- "Cuánto voy a cobrar al mes" → Mi Nómina.
- "Quiero comprar una casa" → Mi Hipoteca.
- "Qué ayudas tengo por tener hijos" → Ayudas a mi Alcance.
- "Cuánto debe mi ayuntamiento" → Observatorio Municipal.
- "Dónde van mis impuestos" → Observatorio España.
- "Qué necesito si hay un apagón" → Hogar Preparado.

Implementar búsqueda local basada en conceptos, sinónimos,
intenciones y tolerancia a errores de escritura.

Reutilizar, cuando sea posible, el motor de búsqueda del Observatorio.

## 8. Datos y actualizaciones

Centralizar las fuentes y conjuntos de datos compartidos.

- INE.
- Eurostat.
- Banco de España.
- Agencia Tributaria.
- Seguridad Social.
- BOE.
- SEPE.
- Administraciones públicas.

Cada dataset debe incluir:

- Fuente original.
- Fecha de actualización.
- Periodo cubierto.
- Unidad.
- Metodología.
- Limitaciones.
- Versión del esquema.

Implementar workflows programados cuando corresponda.

Validar los datos antes de publicarlos. Si falla una actualización,
conservar la última versión válida e indicar su antigüedad.

Nunca sustituir datos reales por datos de demostración.

## 9. PWA y funcionamiento offline

Preparar el ecosistema para funcionar como conjunto de PWAs.

- Manifest e iconos.
- Service worker.
- Instalación.
- Caché de recursos estáticos.
- Funcionamiento offline de calculadoras.
- Persistencia local.
- Estrategia de actualización de datos.
- Prevención de conflictos entre ámbitos de service workers.

Evaluar si conviene una PWA global o PWAs independientes,
considerando las limitaciones de GitHub Pages.

## 10. Despliegue

Configurar GitHub Pages para publicar todo el ecosistema.

Rutas orientativas:

/
/observatorio-espana/
/observatorio-municipal/
/mi-nomina/
/mi-hipoteca/
/mi-poder-adquisitivo/
/mi-jubilacion/
/economia-familiar/
/hogar-preparado/
/mi-energia/
/mi-factura/
/mi-autonomo/
/ayudas-a-mi-alcance/
/conoce-tus-derechos/
/tramites-facil/
/aprende-finanzas/

Garantizar:

- Compatibilidad con el nombre del repositorio como base path.
- Navegación directa a las aplicaciones.
- Resolución correcta de recursos y datasets.
- Compatibilidad con recargas de página.
- Despliegue automatizado.
- Ausencia de dependencias de servidores propios.

## 11. Calidad

Para cada herramienta:

- Pruebas unitarias de los cálculos.
- Pruebas de casos límite.
- Validaciones de entradas.
- Accesibilidad mediante teclado.
- Diseño responsive.
- Estados de error.
- README.
- Roadmap.
- Fuentes y limitaciones.

Realizar pruebas de navegación y funcionamiento del ecosistema.

No dejar errores de compilación ni botones sin funcionalidad.
No mostrar resultados cuando falten datos necesarios para calcularlos.

## 12. Documentación

Crear:

README.md
CONTRIBUTING.md
LICENSE
CHANGELOG.md
docs/ARCHITECTURE.md
docs/DESIGN-SYSTEM.md
docs/DATA-SOURCES.md
docs/DEPLOYMENT.md
docs/ROADMAP.md

Cada aplicación debe tener su propio README y roadmap,
indicando las funcionalidades disponibles y futuras.

## 13. Plan de ejecución

1. Auditar el repositorio actual.
2. Definir la arquitectura definitiva.
3. Crear las librerías y el sistema visual compartido.
4. Integrar Observatorio España.
5. Implementar el portal principal.
6. Implementar las calculadoras.
7. Implementar las herramientas de gestión doméstica.
8. Implementar las herramientas informativas.
9. Integrar el buscador global.
10. Configurar PWA y persistencia.
11. Ejecutar pruebas.
12. Configurar y verificar GitHub Pages.
13. Documentar la versión V0.1.

Ejecutar la implementación progresivamente.

Mantener el repositorio compilable después de cada fase.
Realizar commits pequeños y coherentes.

No detenerse después de generar un plan.
Continuar con la implementación y verificar cada entrega.

Si una funcionalidad requiere infraestructura de pago o información
no verificable, buscar una alternativa estática o reducir su alcance
sin inventar resultados.

## 14. Definición de terminado

Ciudadano Abierto V0.1 estará terminado cuando:

- Las 15 herramientas sean accesibles desde el portal.
- Todas resuelvan una necesidad real.
- Observatorio España conserve sus funcionalidades.
- Todas compartan identidad visual.
- Los cálculos estén verificados mediante pruebas.
- Las fuentes sean identificables.
- El ecosistema compile correctamente.
- GitHub Pages publique todas las aplicaciones.
- No existan costes recurrentes de infraestructura propios.
- Cada aplicación pueda evolucionar de manera independiente.

Al finalizar, entregar un informe con:

- Aplicaciones implementadas.
- Funcionalidades disponibles.
- Pruebas ejecutadas.
- Estado del despliegue.
- Limitaciones conocidas.
- Próximas mejoras recomendadas por aplicación.
