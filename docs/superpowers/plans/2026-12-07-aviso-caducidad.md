# Aviso de caducidad de las cifras de la ley · plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que ninguna cifra de `data/normativa/` caduque sin verse: en «Estado de los datos», en GitHub y en la calculadora que la usa.

**Architecture:** Una regla pura sin dependencias (`libs/calculators/src/lib/caducidad.ts`) que usan tres consumidores: un registro de todos los
ficheros de normativa en `parametros.ts` (para la web), un componente `ca-aviso-caducidad` en `libs/ui` (para las calculadoras) y un script
de Node que el workflow semanal ejecuta importando el mismo fichero TypeScript (Node 22.23 ejecuta TypeScript sin compilar).

**Tech Stack:** Angular (zoneless, signals), Nx, Vitest, Node 22 (`.nvmrc`), GitHub Actions con `gh`.

**Spec:** `docs/superpowers/specs/2026-12-07-aviso-caducidad-design.md`

## Global Constraints
- Toda la interfaz y los textos, en español; comprensibles sin conocimientos previos; el estado nunca se indica solo con color.
- Margen de aviso: **45 días**. Revisión de normas sin fecha: **12 meses** desde `fuente.consultado`.
- Si hay `vigencia.hasta`, manda sobre `ejercicio`. El día `hasta` aún es vigente; el día siguiente, caducada.
- Una calculadora avisa solo con `caducada`, y nunca deja de calcular.
- Las apps no leen `data/`; solo importan de `@ca/calculators` y `@ca/ui` (lo comprueba el lint).
- Commits pequeños; `npx nx run-many -t test build` debe pasar tras cada tarea.

## Review Focus
- **El último día de vigencia y el siguiente**, con la hora local cerca de medianoche: 31/12/2026 23:59 → `caduca-pronto` (0 días); 1/1/2027 00:00 → `caducada`. Test en Tarea 1.
- **`hasta` y `ejercicio` a la vez** (SMI): manda `hasta`. Test en Tarea 1.
- **Cifras del año siguiente cargadas antes de tiempo** (`ejercicio: 2027` en diciembre de 2026): `vigente`, no `caduca-pronto` ni `caducada`. Test en Tarea 1.
- **Una herramienta con varias cifras en estados distintos**: el aviso usa solo las caducadas y cita la más antigua. Test en Tarea 1.
- **Un fichero nuevo en `data/normativa/` que nadie añade al registro**: el test de la Tarea 2 falla.

---

### Task 1: Regla de caducidad y textos

**Files:**
- Create: `libs/calculators/src/lib/caducidad.ts` (sin `import`: el script de la Tarea 5 lo ejecuta con Node tal cual; nada de `enum` ni `namespace`)
- Create: `libs/calculators/src/lib/caducidad.spec.ts`
- Modify: `libs/calculators/src/index.ts` (exportar `./lib/caducidad`)

**Interfaces:**
- Produces:
  ```ts
  export type EstadoCaducidad = 'caducada' | 'caduca-pronto' | 'revisar' | 'vigente';
  export const DIAS_AVISO = 45;
  export const MESES_REVISION = 12;
  export const ETIQUETA_CADUCIDAD: Record<EstadoCaducidad, string>; // 'Caducada' | 'Caduca pronto' | 'Revisar en la fuente' | 'Vigente'
  export const ORDEN_CADUCIDAD: EstadoCaducidad[]; // ['caducada', 'caduca-pronto', 'revisar', 'vigente']
  export interface PeriodoFechado { ejercicio?: number; vigencia?: { desde?: string; hasta?: string }; fuente: { consultado: string } }
  export interface Caducidad { estado: EstadoCaducidad; fin?: string /* ISO, último día vigente */; dias?: number /* días hasta fin; 0 el último día */ }
  export function caducidad(p: PeriodoFechado, hoy: Date): Caducidad;
  export function avisoCaducidad(cifras: PeriodoFechado[], hoy: Date): string | null;
  export interface CifraNormativa { id: string; titulo: string; periodo: PeriodoFechado & { fuente: { titulo: string; url?: string; consultado: string } } }
  export function informeCaducidad(cifras: CifraNormativa[], hoy: Date): string; // Markdown; '' si no hay caducadas ni caduca-pronto
  ```

- [ ] **Step 1: Write the failing tests** in `caducidad.spec.ts` (fechas con `new Date(año, mes, día, h, m)`, hora local):
  - `caducidad({ ejercicio: 2026, fuente: { consultado: '2026-01-10' } }, new Date(2026, 11, 7))` → `{ estado: 'caduca-pronto', fin: '2026-12-31', dias: 24 }`
  - mismo periodo, `new Date(2026, 11, 31, 23, 59)` → `estado 'caduca-pronto'`, `dias 0`; `new Date(2027, 0, 1, 0, 0)` → `'caducada'`
  - mismo periodo, `new Date(2026, 5, 1)` → `'vigente'` (213 días)
  - `{ ejercicio: 2026, vigencia: { hasta: '2026-06-30' } }` con hoy 1/7/2026 → `'caducada'`, `fin '2026-06-30'` (manda `hasta`)
  - `{ ejercicio: 2027 }` con hoy 7/12/2026 → `'vigente'`
  - `{ fuente: { consultado: '2025-12-06' } }` (sin año ni hasta) con hoy 7/12/2026 → `'revisar'`; con `consultado '2025-12-08'` → `'vigente'`; sin `fin` ni `dias`
  - `avisoCaducidad([{ ejercicio: 2026 }, { ejercicio: 2025 }, { ejercicio: 2027 }], new Date(2027, 0, 5))` → `'Calculado con las cifras de 2025; las de 2027 aún no están incorporadas.'`
  - `avisoCaducidad([{ vigencia: { hasta: '2026-06-30' } }], new Date(2026, 6, 1))` → `'Calculado con cifras vigentes hasta el 30/06/2026; las nuevas aún no están incorporadas.'`
  - `avisoCaducidad` con solo `caduca-pronto` o `revisar` → `null`
  - `informeCaducidad` con una `caducada` y una `vigente` → contiene el título de la caducada, `Caducada` y el enlace `[título de la fuente](url)`; no contiene la vigente. Todas vigentes → `''`.
- [ ] **Step 2: Run** `npx nx test calculators` — Expected: FAIL (módulo `./caducidad` no existe).
- [ ] **Step 3: Implement** `caducidad.ts`. Pasar `hoy` a fecha ISO con sus componentes locales y comparar fechas ISO (sin horas ni zona). `fin` = `vigencia.hasta` o `${ejercicio}-12-31`. Revisión: `consultado` + 12 meses < hoy. En `avisoCaducidad`, si alguna caducada tiene `ejercicio`, citar el menor; si no, la `hasta` más temprana en formato dd/mm/aaaa. `informeCaducidad`: una línea `- **{titulo}**: {etiqueta} ({fin en dd/mm/aaaa}) · [{fuente.titulo}]({fuente.url})` por cifra caducada o que caduca pronto, ordenadas por `ORDEN_CADUCIDAD` y luego por `fin`; sin `url`, solo el título.
- [ ] **Step 4: Run** `npx nx test calculators` — Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Calculadoras: regla de caducidad de las cifras de la ley"` (con las líneas de autoría de la sesión).

### Task 2: Registro de todas las cifras de la ley

**Files:**
- Modify: `libs/calculators/src/lib/parametros.ts` (al final)
- Modify: `libs/calculators/src/lib/parametros.spec.ts`

**Interfaces:**
- Consumes: `CifraNormativa` (Tarea 1).
- Produces: `export const CIFRAS_NORMATIVA: CifraNormativa[]` — una entrada por cada fichero importado en `parametros.ts` (hoy 17): `{ id, titulo, periodo: periodos.at(-1) }`.

- [ ] **Step 1: Write the failing test** en `parametros.spec.ts`: `CIFRAS_NORMATIVA.map((c) => c.id).sort()` es igual a los `id` de `leer('normativa')` ordenados (así, un fichero nuevo sin registrar hace fallar el test).
- [ ] **Step 2: Run** `npx nx test calculators` — Expected: FAIL (`CIFRAS_NORMATIVA` no existe).
- [ ] **Step 3: Implement** `CIFRAS_NORMATIVA` con un helper `cifra(f: FicheroNormativa<unknown>): CifraNormativa`.
- [ ] **Step 4: Run** `npx nx test calculators` — Expected: PASS.
- [ ] **Step 5: Commit** `"Calculadoras: registro de todas las cifras de la ley"`.

### Task 3: Aviso en las calculadoras

**Files:**
- Modify: `libs/ui/src/lib/blocks.ts` (componente nuevo `CaAvisoCaducidad`, junto a `CaNotice`)
- Modify: `libs/ui/src/lib/shell.spec.ts` (o `blocks.spec.ts` nuevo si se prefiere)
- Modify: `apps/mi-nomina/src/app/pages/home.ts`, `apps/mi-autonomo/src/app/pages/home.ts`, `apps/mi-luz/src/app/pages/home.ts`,
  `apps/mi-hipoteca/src/app/pages/home.ts`, `apps/ayudas-a-mi-alcance/src/app/pages/home.ts`, `apps/hogar-preparado/src/app/pages/plan.ts`

**Interfaces:**
- Consumes: `avisoCaducidad`, `PeriodoFechado` (Tarea 1); las constantes `Vigente` de `parametros.ts`, que ya cumplen `PeriodoFechado`.
- Produces: `<ca-aviso-caducidad [cifras]="…" />` con inputs `cifras: PeriodoFechado[]` y `hoy: Date` (por defecto `new Date()`). Si `avisoCaducidad` devuelve texto, pinta `<ca-notice kind="aviso"><p>{{ texto }}</p></ca-notice>`; si no, nada.

- [ ] **Step 1: Write the failing tests**: con `cifras=[{ ejercicio: 2025, fuente: { consultado: '2025-01-01' } }]` y `hoy=new Date(2026, 0, 5)`, el componente muestra «Calculado con las cifras de 2025; las de 2026 aún no están incorporadas.»; con `ejercicio: 2026` no pinta `.ca-notice`.
- [ ] **Step 2: Run** `npx nx test ui` — Expected: FAIL.
- [ ] **Step 3: Implement** `CaAvisoCaducidad` (OnPush, `computed`) y exportarlo.
- [ ] **Step 4: Run** `npx nx test ui` — Expected: PASS.
- [ ] **Step 5: Wire it** en cada app, justo encima del resultado principal, con las mismas constantes que ya cita en sus fuentes:
  - Mi Nómina: `IRPF_RETENCIONES, COTIZACION_GENERAL, RETRIBUCION_FLEXIBLE`
  - Mi Autónomo: `RETA, RETA_GASTOS_GENERICOS, IVA, RETENCION_PROFESIONAL, TARIFA_PLANA_AUTONOMOS, COTIZACION_GENERAL` (las que importe hoy)
  - Mi Luz: `IMPUESTO_ELECTRICIDAD, IVA` · Mi Hipoteca: `HIPOTECA_TIPO_VARIABLE`
  - Ayudas a mi Alcance: `INGRESO_MINIMO_VITAL, NACIMIENTO_CUIDADO_MENOR, PRESTACION_DESEMPLEO, DEDUCCION_MATERNIDAD, NATALIDAD_COMUNIDAD_MADRID`
  - Hogar Preparado: `AGUA_EMERGENCIA`
- [ ] **Step 6: Run** `npx nx run-many -t lint test build` — Expected: todo en verde.
- [ ] **Step 7: Commit** `"Calculadoras: aviso cuando usan cifras de la ley caducadas"`.

### Task 4: «Cifras de la ley» en Estado de los datos

**Files:**
- Modify: `apps/observatorio-espana/src/app/pages/estado-datos.ts`

**Interfaces:**
- Consumes: `CIFRAS_NORMATIVA` (Tarea 2); `caducidad`, `ETIQUETA_CADUCIDAD`, `ORDEN_CADUCIDAD` (Tarea 1).

- [ ] **Step 1: Implement** una sección nueva debajo de la tabla de series: encabezado «Cifras de la ley», una frase con la regla («Una cifra caduca al acabar su vigencia o su año; avisamos 45 días antes. Las normas sin fecha de fin se revisan en su fuente cada 12 meses.») y una tabla con columnas Tema, Año o vigencia, Consultada (dd/mm/aaaa), Fuente (enlace) y Estado (etiqueta de texto con clase `ca-tag bad` para caducada, `warn` para caduca pronto y revisar, `ok` para vigente). Orden: `ORDEN_CADUCIDAD`, luego `fin`. El checkbox «Mostrar solo las series que hay que revisar» filtra también esta tabla (oculta las `vigente`).
- [ ] **Step 2: Run** `npx nx run-many -t lint test build -p observatorio-espana` — Expected: verde.
- [ ] **Step 3: Check** con la app servida (`npx nx serve observatorio-espana`) y Playwright: la página de Estado de los datos muestra la tabla y, hoy, 10 filas «Caduca pronto». Tema claro y oscuro sin errores de axe-core.
- [ ] **Step 4: Commit** `"Observatorio España: cifras de la ley en Estado de los datos"`.

### Task 5: Aviso en GitHub

**Files:**
- Create: `scripts/data/cifras-por-revisar.ts`
- Modify: `.github/workflows/datos.yml`
- Modify: `data/README.md` (la regla y dónde se avisa, en una línea de la tabla o un párrafo bajo «Formato de `normativa/`»)

**Interfaces:**
- Consumes: `informeCaducidad`, `CifraNormativa` de `../../libs/calculators/src/lib/caducidad.ts` (import con extensión `.ts`).
- Produces: `node scripts/data/cifras-por-revisar.ts [--fecha AAAA-MM-DD]` escribe el informe Markdown en la salida estándar (vacío si no hay nada) y termina con 0.

- [ ] **Step 1: Implement** el script: leer `data/normativa/*.json` con `fs`, construir `CifraNormativa[]` (`periodos.at(-1)`), llamar a `informeCaducidad`.
- [ ] **Step 2: Run** `node scripts/data/cifras-por-revisar.ts --fecha 2026-12-07` — Expected: 10 líneas «Caduca pronto»; `--fecha 2026-06-01` — Expected: salida vacía; `--fecha 2027-01-02` — Expected: 10 líneas «Caducada».
- [ ] **Step 3: Modify the workflow**:
  - `permissions`: añadir `issues: write`.
  - Tras `actions/checkout`: `actions/setup-node@v4` con `node-version-file: .nvmrc`.
  - Antes de «Proponer los cambios», paso «Cifras de la ley» que guarda el informe en `$RUNNER_TEMP/cifras.md` y lo añade a `$GITHUB_STEP_SUMMARY`.
  - Paso «Incidencia de cifras por revisar» con `GH_TOKEN`: busca una incidencia abierta con título exacto «Cifras de la ley por revisar» (`gh issue list --state open --search 'in:title "Cifras de la ley por revisar"' --json number,title`); si el informe no está vacío, la crea o edita su cuerpo; si está vacío y existe, la cierra con un comentario «Todas las cifras de la ley están al día.».
  - En «Proponer los cambios», añadir al `--body` el informe si no está vacío, bajo «Cifras de la ley por revisar».
- [ ] **Step 4: Check** el YAML: `npx --yes yaml-lint .github/workflows/datos.yml` o `python3 -c "import yaml,sys; yaml.safe_load(open('.github/workflows/datos.yml'))"` — Expected: sin errores.
- [ ] **Step 5: Commit** `"Datos: aviso semanal de cifras de la ley por revisar"`.

### Task 6: Documentación de la versión

**Files:**
- Modify: `CHANGELOG.md` (sección nueva arriba: `## 1.5.0 · en preparación`, con lo de este bloque)
- Modify: `docs/ROADMAP.md` (el aviso automático de caducidad pasa de la fila 1.4 a la 1.5 en curso; el resto de la 1.4 sigue)

- [ ] **Step 1: Edit** ambos ficheros (solo texto).
- [ ] **Step 2: Run** `npx nx run-many -t test build` — Expected: verde.
- [ ] **Step 3: Commit** `"Versión 1.5: aviso de caducidad en novedades y hoja de ruta"` y `git push -u origin claude/beautiful-franklin-31qlyr`.
