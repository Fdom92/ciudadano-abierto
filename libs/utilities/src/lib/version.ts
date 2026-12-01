/**
 * Versión del proyecto, la misma para todas las herramientas. Se muestra en el pie de cada página y la usa el servidor MCP.
 * Debe coincidir con `version` de package.json (lo comprueba version.spec.ts); al publicar una versión se cambian las dos y se
 * describe en CHANGELOG.md.
 */
export const VERSION = '1.0.0';

/** «0.5.0» → «0.5»: la versión corta que se muestra. */
export const VERSION_CORTA = VERSION.replace(/\.0$/, '');
