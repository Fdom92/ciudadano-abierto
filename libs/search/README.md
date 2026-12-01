# @ca/search

Catálogo de herramientas y buscadores.

## Ficheros
| Fichero | Qué contiene |
|---------|--------------|
| `catalog.ts` | Las herramientas: nombre, necesidad, frase del problema, estado y palabras de búsqueda. Lo usan el portal, las imágenes al compartir y el servidor MCP |
| `search.ts` | Buscador tolerante a tildes, mayúsculas y una errata por palabra (`searchItems`, `searchTools`) |
| `observatorio/` | Buscador de preguntas del Observatorio heredado de la V10 (JavaScript con tipos) y sus 27 consultas de regresión |

Para que una herramienta aparezca en más búsquedas, añade palabras a su entrada en `catalog.ts`, tal como las escribiría la gente.

## Tests
`npx nx test search`
