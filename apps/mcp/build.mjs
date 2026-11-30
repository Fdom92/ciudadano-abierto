// Empaqueta el servidor MCP en un único fichero ejecutable con Node (dist/apps/mcp/main.mjs).
import { build } from 'esbuild';

await build({
  entryPoints: ['apps/mcp/src/main.ts'],
  outfile: 'dist/apps/mcp/main.mjs',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  tsconfig: 'tsconfig.base.json',
  banner: { js: "#!/usr/bin/env node\nimport { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
  legalComments: 'none',
  logLevel: 'warning',
});
console.log('Servidor MCP en dist/apps/mcp/main.mjs');
