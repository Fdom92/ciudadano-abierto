# Cómo contribuir

Gracias por ayudar. Ciudadano Abierto es información pública: la exactitud importa más que la velocidad.

## Reglas
- **Todo en español**, interfaz y contenido.
- **No inventar datos, URLs ni requisitos legales.** Las cifras normativas solo se usan si están en `docs/PARAMETROS-VERIFICADOS.md`,
  con fuente y fecha. Un dato sin fuente oficial no se publica.
- **Neutralidad**: sin orientar el voto, sin recomendar productos, sin atribuir automáticamente cambios al gobierno de turno.
- **Privacidad**: nada de analítica, cookies de seguimiento ni envío de datos personales.

## Preparar el entorno
```bash
npm ci
npx nx serve observatorio-espana     # o cualquier otra app de apps/
```

## Antes de abrir una pull request
```bash
npm run format                                           # formato (Prettier, 160 columnas)
npx nx run-many -t test build lint typecheck             # tests, compilación y lint de todo
node legacy/observatorio-v10/scripts/test-search.mjs     # 27 consultas del buscador original
python -m unittest discover -s scripts/data -p 'test_*.py'
```
Commits pequeños: el repositorio debe compilar después de cada uno.

## Convenciones de código
- **Dónde va cada cosa**: la lógica (cálculos, transformaciones, búsqueda) va en `libs/` con tests; las apps solo componen la interfaz.
  Las apps no dependen entre sí, y las librerías nunca dependen de las apps (lo comprueba ESLint).
- **Nombres**: el dominio, en español (`calcularNomina`, `ultimoValor`, `pilares`); la API de Angular y los términos técnicos, en inglés
  (`computed`, `input`, `ChangeDetectionStrategy`).
- **Componentes**: independientes, `OnPush`, estado con señales (`signal`, `computed`, `resource`, `input`, `model`).
  Plantillas de más de unas 60 líneas, en un fichero `.html` aparte.
- **Datos**: lee los ficheros de `data/` con las funciones tipadas de cada app (en el Observatorio, `core/modelos.ts`), nunca con `data['…']`.
- **Estilo visual**: usa los componentes y las clases de `@ca/ui` (`docs/DESIGN-SYSTEM.md`); evita estilos sueltos.
- **Comentarios**: explican el porqué o la fuente de una regla; el código debe explicar el qué.

## Recetas
### Añadir un análisis al Observatorio
1. Crea `apps/observatorio-espana/src/app/core/analisis/<id>.ts` con la definición: pregunta, descripción, método, limitaciones,
   fuentes y la función `compute` (usa las utilidades de `comun.ts` y las transformaciones de `@ca/analysis`).
2. Añádelo a la lista de `core/analisis/index.ts` y al pilar que corresponda en `core/pilares.ts`.
3. Los tests comprueban que se calcula con los datos reales y que cumple las reglas (`validateDefinition` rechaza análisis sin fuentes,
   sin limitaciones o con lenguaje causal). Si falta una serie oficial, publícalo como `pendiente` indicando la dependencia.

### Añadir o actualizar una serie de datos
1. Si la fuente tiene API, amplía el script de `scripts/data/` correspondiente (con su prueba sin red en `test_*.py`).
2. Cada serie debe llevar `sourceUrl`, `sourceLabel`, `unit`, `note` y `updated`. No rellenes huecos.
3. La página «Estado de los datos» del Observatorio mostrará su frescura automáticamente.

### Añadir una calculadora o una herramienta
1. La fórmula, en `libs/calculators` con tests de casos límite; los parámetros legales, en `params-2026.ts` con su fuente y estado.
2. La interfaz, en `apps/<app>/src/app/pages/` usando `ca-number`, `ca-select`, `ca-stat` y las gráficas de `@ca/ui`.
3. Actualiza el `README.md` y el `ROADMAP.md` de la app.
