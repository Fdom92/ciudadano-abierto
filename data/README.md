# Capa de datos

Todos los datos que muestran y usan las herramientas están aquí, en `data/`. Las apps (la capa visual) no llevan cifras escritas:
leen esta carpeta a través de las librerías y solo la presentan.

```
data/                         ◀── se actualiza aquí: a mano o con «Actualizar datos» (GitHub Actions)
 ├─ *.json                    series y colecciones con fuente (Eurostat, INE, Hacienda, CIS…)
 ├─ normativa/                cifras de la ley, un fichero por tema (IRPF, cotización, IVA, ayudas…)
 ├─ contenido/                fichas leídas en fuentes oficiales (derechos, trámites, kit de emergencia) e itinerarios
 └─ cifras-editoriales.json   cifras del Observatorio sin API (OCDE, AEAT, AIReF, Comisión Europea…)
        │
        ▼  solo las librerías leen data/ (alias @ca/datos/*); el lint impide que lo haga una app
libs/  @ca/calculators (parametros.ts) · @ca/data-access (fetchDataset, contenido.ts) · @ca/observatorio (modelos.ts, editorial.ts)
        │
        ▼  cálculos, análisis y textos a partir de esos datos
apps/  pantallas: gráficas, cifras y explicaciones
```

## Qué hay en cada sitio y quién lo actualiza
| Ficheros | Qué contienen | Quién los actualiza | Cómo lo leen las apps |
|----------|---------------|---------------------|-----------------------|
| `historico.json` | Series de Eurostat de España y la UE-27 | **Automático**: `scripts/data/actualizar-series.py` | `fetchDataset` (al usarse) |
| `calidad.json` | EPA y Encuesta Anual de Estructura Salarial del INE, y pensiones de la Seguridad Social | **Automático**: `actualizar-ine.py`, `actualizar-pensiones.py`. Las pensiones a 1 de diciembre desde 2008 (años cerrados), a mano con `actualizar-pensiones-historico.py` una vez al año | `fetchDataset` |
| `catalogo-series.json` | Metadatos de cada serie de `historico.json` y `calidad.json`: nivel, tasa, índice, porcentaje o recuento; euros corrientes o constantes; frecuencia y familia | A mano al añadir una serie (un test exige que todas tengan entrada) | `@ca/data-access` (`catalogo-series.ts`), al compilar |
| `vivienda.json` | Precios y vivienda (Fotocasa automático; Banco de España y MIVAU a mano) | **Automático** en parte: `actualizar-fotocasa.py` | `fetchDataset` |
| `tipos-interes.json` | Euríbor a 12 meses (media mensual), para las hipotecas variables y mixtas | **Automático**: `actualizar-euribor.py` | `fetchDataset` |
| `percepcion.json`, `verificaciones.json` | Barómetro del CIS y verificaciones de medios independientes | **Automático**: `actualizar-cis.py`, `actualizar-verificaciones.py` | `fetchDataset` |
| `territorios.json`, `renta-municipal.json`, `paro-municipal.json`, `deuda-municipal.json` | Municipios: población, renta, paro y deuda | Una vez al año, con `territorios.py` y `finanzas-territoriales.py` | `fetchDataset` |
| `municipios/` | Los mismos datos municipales por partes: índice para buscar, una parte por provincia y medias de provincia y España | Derivados: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/data/municipios-por-partes.mts` tras actualizar los anteriores (un test avisa si no) | `fetchDataset('municipios/…')` |
| `cuentas.json`, `detalle-gasto.json`, `contrastes.json`, `auditoria.json`, `programas.json`, `compromisos.json`, `localizadores.json`, `paginas.json` | Cuentas públicas, contrastes entre fuentes, programas y promesas | A mano, con fecha de revisión | `fetchDataset` |
| `cifras-editoriales.json` | Cifras del Observatorio sin API, cada bloque con su fuente | A mano | `@ca/observatorio` (`editorial.ts`), al compilar |
| `normativa/*.json` | Cifras de la ley con su vigencia y fuente | A mano, tras leer la fuente oficial | `@ca/calculators` (`parametros.ts`), al compilar |
| `contenido/*.json` | Derechos, trámites, kit de emergencia e itinerarios «¿Qué hago si…?» | A mano, tras leer la fuente oficial | `@ca/data-access` (`contenido.ts`), al compilar |

- **Automático** = lo descarga el workflow «Actualizar datos» (`.github/workflows/datos.yml`) cada lunes y lo propone en una pull request
  para revisarlo; nunca escribe directamente en `main`.
- **Al usarse**: las series se descargan en el navegador desde `datos/` del sitio publicado (y quedan guardadas para usarlas sin conexión).
  **Al compilar**: normativa, contenido y cifras editoriales se incluyen en la app, porque los cálculos los necesitan al instante.
- El sitio publica toda esta carpeta en `datos/`, así que también sirve como datos abiertos (y el servidor MCP puede leerla con `CA_DATOS`).

## Formato de `normativa/`
Un fichero por tema, no por año. Cada uno tiene una lista de periodos; el vigente es el último.
```json
{
  "id": "smi",
  "titulo": "Salario mínimo interprofesional",
  "descripcion": "Qué contiene y en qué unidades.",
  "campos": { "anual": "Qué significa un valor cuyo nombre no lo dice todo" },
  "periodos": [
    {
      "ejercicio": 2026,
      "vigencia": { "desde": "2026-01-01", "hasta": "2026-12-31" },
      "fuente": { "titulo": "Real Decreto 126/2026…", "url": "https://www.boe.es/…", "estado": "fuente-leida", "consultado": "2026-11-30" },
      "nota": "Opcional: matices de la fuente",
      "valores": { "mensual14Pagas": 1221, "anual": 17094 }
    }
  ]
}
```
- `vigencia` solo si la fuente la indica; `ejercicio` si la cifra es de un año concreto.
- `estado`: `fuente-leida` (leído en la fuente oficial) o `pendiente-recomprobar` (hay que volver a leerlo antes de publicar).
- **Caducidad** (regla en `libs/calculators/src/lib/caducidad.ts`): el periodo vigente está *caducado* si su `vigencia.hasta` ya pasó o su
  `ejercicio` es de un año anterior (`hasta` manda sobre `ejercicio`); *caduca pronto* si le quedan 45 días o menos; y, si no tiene año ni
  fecha de fin, hay que *revisarlo* en su fuente cuando `consultado` tiene más de 12 meses. Se avisa en «Estado de los datos», en cada
  calculadora que usa una cifra caducada y, cada semana, en la pull request de «Actualizar datos» y en la incidencia «Cifras de la ley por
  revisar» (`scripts/data/cifras-por-revisar.mts`). Un fichero nuevo hay que añadirlo también a `CIFRAS_NORMATIVA` en `parametros.ts`
  (un test lo exige).
- **Años anteriores**, para comparar: se añaden como periodos más antiguos, por orden de fecha (hoy, 2019 en `irpf-retenciones` y
  `cotizacion-general`). `deEjercicio(fichero, año)` elige el periodo de ese año exacto y falla si no existe: nunca usa otro año. Las
  calculadoras de nómina aceptan el año (`calcularNomina(entrada, 2019)`) y se niegan a calcular lo que ese año no tiene verificado.
- En una tabla de tramos, `null` en el límite significa «sin límite».
- **Rebajas por fechas** (`iva.json` → `electricidadReducida`, `impuesto-electricidad.json` → `rebajas`): cada una con `tipo`, `desde`,
  `hasta` (inclusivos), `norma` y, si hace falta, `potenciaMaximaKw`, `vulnerableSevero` y `condicion`. Un mes que la ley deja pendiente
  de un dato (el IPC de la luz) lleva `condicion.cumplida`: `true`/`false` con la `fuente` que lo resuelve, o `null` mientras no se
  publique; con `null`, Mi Luz pide el tipo a mano. Un test exige fechas en orden, norma, fuente de lo resuelto y que no se solapen.
- Cada cifra debe estar también en `docs/PARAMETROS-VERIFICADOS.md`, el registro de lo que se leyó, dónde y cuándo.

## Cómo actualizar o añadir datos
- **Un año nuevo de una cifra legal**: lee la norma, anótala en `docs/PARAMETROS-VERIFICADOS.md` y añade un periodo al final de su fichero
  de `normativa/`. No hace falta tocar código: las herramientas usan el último periodo.
- **Una cifra legal nueva**: añádela a `valores` (y a `campos` si su nombre no lo explica) y úsala desde `parametros.ts`.
  Un tema nuevo es un fichero nuevo, que se lee en `parametros.ts` con `vigente(…)`.
- **Una serie nueva**: amplía el script de `scripts/data/` correspondiente (con su prueba sin red) para que la descargue con su fuente,
  unidad, nota y fecha; si una app debe usarla sin conexión, añádela a `DATOS_APP` en `scripts/build-pages.mjs`.
- **Una ficha de contenido** (un derecho, un trámite): léela en la fuente oficial y añádela a `elementos` de su fichero de `contenido/`.
- **Un itinerario** (`contenido/itinerarios.json`): solo encadena fichas que ya existen (`derecho`, `tramite` o `herramienta` con su id) y no
  trae cifras ni requisitos propios. El test del portal comprueba que cada paso remite a una ficha existente.

`npx nx test calculators` valida la forma de todos los ficheros de `normativa/` y `contenido/` (fuente, fechas, periodos, identificadores).
De dónde sale cada serie: `docs/DATA-SOURCES.md`.
