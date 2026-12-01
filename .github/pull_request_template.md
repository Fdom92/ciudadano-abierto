## Qué cambia
<!-- Una o dos frases: qué hace este cambio y por qué. Si cierra una incidencia: «Cierra #123». -->

## Cómo lo has comprobado
<!-- Casos probados y, si cambia una cifra, con qué fuente oficial o simulador lo has contrastado. -->

## Lista de comprobación
- [ ] Todo en español, interfaz y contenido.
- [ ] Ninguna cifra, URL ni requisito legal inventado: cada dato nuevo está en `data/` con su fuente y fecha, y las cifras de la ley
      anotadas en `docs/PARAMETROS-VERIFICADOS.md`.
- [ ] La lógica está en `libs/` con tests; las apps solo presentan.
- [ ] Actualizado el README de la app o librería si cambia cómo funciona.
- [ ] `npm run format:check` y `npx nx run-many -t lint typecheck test build` pasan.
- [ ] Revisado en el navegador, en móvil y escritorio, tema claro y oscuro (si cambia algo visible).
