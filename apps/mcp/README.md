# Ciudadano Abierto · servidor MCP

Permite que un asistente compatible con el [Model Context Protocol](https://modelcontextprotocol.io) (Claude Desktop, Claude Code
y otros) consulte los datos y las herramientas de Ciudadano Abierto. Solo lectura: no guarda nada ni envía datos personales.

## Herramientas
| Herramienta | Qué hace |
|-------------|----------|
| `buscar_herramienta` | Encuentra la herramienta adecuada para una necesidad en lenguaje natural |
| `listar_indicadores` / `consultar_indicador` | Indicadores oficiales con su serie, unidad, nota, marcas, fuente y frescura |
| `listar_analisis` / `obtener_analisis` | Análisis del Observatorio: cifra, interpretación, gráficas, contraste entre fuentes, matices, método y fuentes |
| `responder_pregunta` | Buscador del Observatorio España (el mismo de la web) |
| `calcular_nomina` | Neto a partir del bruto (retención AEAT 2026 y cotizaciones 2026) |
| `calcular_hipoteca` | Cuota, intereses y total de un préstamo |
| `poder_adquisitivo` | Inflación acumulada y equivalencia de un importe |
| `consultar_municipio` | Población, paro registrado, renta y deuda municipal |
| `estado_datos` | Series al día y series que llevan tiempo sin actualizarse |

Cada respuesta indica la **clase de dato** (oficial, cálculo propio, estimación, simulación), las **fuentes** y los **avisos**.

## Uso
```bash
npm ci                    # una vez, en el repositorio
npx nx build mcp          # genera dist/apps/mcp/main.mjs (un único fichero, Node 20 o posterior)
```

Claude Code:
```bash
claude mcp add ciudadano-abierto -- node /ruta/al/repositorio/dist/apps/mcp/main.mjs
```

Claude Desktop (`claude_desktop_config.json`):
```json
{
  "mcpServers": {
    "ciudadano-abierto": { "command": "node", "args": ["/ruta/al/repositorio/dist/apps/mcp/main.mjs"] }
  }
}
```

Para comprobar que está conectado: en Claude Code, `claude mcp list` debe mostrarlo como conectado; después basta con preguntar,
por ejemplo, «¿cuánto cobraría en neto con 30.000 € brutos?» o «¿han subido los salarios más que los precios?».

## Origen de los datos
Por defecto lee `data/` del repositorio. Con la variable de entorno `CA_DATOS` puede leer otra carpeta o la carpeta `datos/` del sitio
publicado (por ejemplo, `CA_DATOS=https://<usuario>.github.io/<repositorio>/datos/`), para estar siempre al día sin clonar el repositorio.

## Desarrollo
Las herramientas son funciones puras en `src/herramientas.ts` (con tests en `herramientas.spec.ts`); `src/main.ts` solo las registra.
Para añadir una: escribe la función con su prueba y regístrala en `main.ts` con su esquema de entrada.
