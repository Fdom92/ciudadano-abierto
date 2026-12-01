# @ca/analysis

Motor declarativo de análisis interpretativos. Un análisis declara qué pregunta responde, qué series usa, cómo las transforma y con qué
limitaciones; el motor lo calcula y comprueba que cumple las reglas de rigor. Criterios: `docs/OBSERVATORIO-ANALISIS.md`.

## Qué ofrece (`src/lib/analysis.ts`)
- **Tipos**: `AnalysisDefinition` (la definición), `AnalysisResult` (cifra, gráficas, contraste, matices), `ChartSpec`, `ContrastTable`.
- **Transformaciones puras**, que nunca rellenan huecos: `indexBase100`, `chainIndex`, `per100`, `change`, `commonLabels`, `lastLabel`,
  `only`, `toPoints`.
- **Redacción**: `signedPct`, `compareSentence`.
- **Reglas**: `validateDefinition` rechaza análisis sin fuentes, sin limitaciones o con lenguaje causal.

Los análisis concretos están en `libs/observatorio/src/lib/analisis/`.

## Tests
`npx nx test analysis`
