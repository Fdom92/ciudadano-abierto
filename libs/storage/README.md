# @ca/storage

Guarda datos de la persona solo en su navegador (`localStorage`), con prefijo `ca:` para no mezclarlos con otras webs del mismo dominio.

- `readLocal` / `writeLocal` / `removeLocal`: leer (con un validador de forma), guardar y borrar una clave.
- `exportLocal` / `importLocal`: copia JSON de todo lo guardado, para llevarla a otro dispositivo.
- `clearLocal`: borra todo lo de Ciudadano Abierto (lo usa «Acerca» del portal).

Nada sale del navegador. Cada app declara sus claves junto a su código (por ejemplo, `apps/economia-familiar/src/app/pages/store.ts`).

## Tests
`npx nx test storage`
