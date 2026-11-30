import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { CaCheckbox, CaNotice, CaPageHeader, CaSelect, Option } from '@ca/ui';
import { fold, formatNumber } from '@ca/utilities';
import { ObservatorioStore } from '../core/data';
import { ESCENARIO_CE } from '../core/editorial';
import * as modelo from '../core/modelos';
import { useData } from '../core/use-data';

/** Copias alternativas de los documentos (V10, politicas.js). */
const ALTERNATE: Record<string, string> = {
  PSOE: 'https://ep01.epimg.net/estaticos/arc/2026/11/elecciones/20261129_01_comparador_programas/documents/programa_psoe_29n.pdf',
  PP: 'https://ep01.epimg.net/estaticos/arc/2026/11/elecciones/20261129_01_comparador_programas/documents/programa_pp_29n.pdf',
};

/** Coste neto a cuatro años de una medida (V10): inicial + 4 × (gasto − ingreso − ahorro). */
export function costeCuatroAnios(r: (number | null)[]): string {
  if (r.length < 4 || r.some((v) => v === null || !Number.isFinite(v))) return 'Sin estimar';
  const [ini, gasto, ingreso, ahorro] = r as number[];
  return formatNumber(ini + 4 * (gasto - ingreso - ahorro), 0) + ' M€';
}

/** Páginas de un programa que contienen todos los términos (igual que la V10: término exacto o prefijo). */
export function paginasCon(pages: string[][], query: string): number[] {
  const terms = fold(query).match(/[a-z0-9]{2,}/g) ?? [];
  if (!terms.length) return [];
  return pages.flatMap((tokens, i) => (terms.every((t) => tokens.some((s) => s === t || s.startsWith(t))) ? [i + 1] : []));
}

@Component({
  selector: 'ca-programas',
  imports: [CaPageHeader, CaNotice, CaSelect, CaCheckbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Elecciones"
      title="Programas electorales"
      intro="Compara propuestas de las candidaturas por tema, con sus condiciones de ejecución y coste, y busca en los programas completos."
    />
    <ca-notice
      ><p>
        No valoramos qué propuesta es mejor ni recomendamos el voto. Los análisis de ejecución y coste son editoriales y enlazan al documento original.
      </p></ca-notice
    >
    @if (data.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos.</p></ca-notice>
    } @else if (data.hasValue()) {
      <div class="ca-grid">
        @for (p of programas(); track p.party) {
          <div class="ca-card">
            <span class="ca-eyebrow">{{ p.party }}</span>
            <h3 style="margin-top:.2rem">{{ p.actor }}</h3>
            <p class="ca-muted">{{ p.document }}</p>
            <a [href]="p.url" target="_blank" rel="noopener">Programa original</a>
            @if (alternate[p.party]) {
              · <a [href]="alternate[p.party]" target="_blank" rel="noopener">Copia del documento</a>
            }
          </div>
        }
      </div>
      <h2>Comparar propuestas</h2>
      <div class="ca-grid">
        <ca-select label="Tema" [options]="temas()" [value]="temaActual()" (valueChange)="temaSel.set($event)" />
        <fieldset class="ca-card" style="margin:0">
          <legend>Candidaturas</legend>
          @for (p of programas(); track p.party) {
            <ca-checkbox [label]="p.party" [value]="!ocultas().includes(p.party)" (valueChange)="alternar(p.party)" />
          }
        </fieldset>
      </div>
      <p class="ca-muted">{{ propuestas().length }} propuestas</p>
      <div class="ca-grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
        @for (x of propuestas(); track x.party + x.p.title) {
          <article class="ca-card">
            <span class="ca-tag">{{ x.party }}</span> <span class="ca-muted">{{ x.p.topic }} · {{ x.p.reference }}</span>
            <h3 style="margin-top:.5rem">{{ x.p.title }}</h3>
            <p>{{ x.p.evidence }}</p>
            <details>
              <summary>Viabilidad y coste</summary>
              <p><strong>Condiciones de ejecución.</strong> {{ x.p.feasibility }}</p>
              <p><strong>Coste y financiación.</strong> {{ x.p.cost }}</p>
              <a [href]="x.p.source || x.url" target="_blank" rel="noopener">Consultar la propuesta original</a>
            </details>
          </article>
        }
      </div>
      <h2>Buscar en los programas completos</h2>
      <p>Localiza las páginas que contienen todos los términos y abre el PDF en esa página.</p>
      <label class="ca-field" style="max-width:30rem"
        ><span>Palabras</span>
        <input type="search" placeholder="Ej.: vivienda protegida" [value]="palabras()" (input)="palabras.set($any($event.target).value)" />
      </label>
      @if (palabras().trim().length > 1) {
        @if (paginas.hasValue()) {
          @for (r of resultados(); track r.party) {
            <p>
              <strong>{{ r.party }}</strong> · {{ r.pages.length }} páginas<br />
              @for (n of r.pages; track n) {
                <a [href]="r.url + '#page=' + n" target="_blank" rel="noopener" style="margin-right:.5rem">p. {{ n }}</a>
              }
            </p>
          }
        } @else {
          <p role="status">Cargando el texto de los programas…</p>
        }
      }
      <details class="ca-card" style="margin-top:1.2rem">
        <summary>Escenario presupuestario común y simulador a cuatro años</summary>
        <p>
          Comisión Europea, otoño de 2026. El cierre de 2025 y las previsiones se presentan por separado. Ingresos, gastos y saldo corresponden al conjunto de
          administraciones.
        </p>
        <table class="ca-table">
          <thead>
            <tr>
              <th>Indicador</th>
              <th class="num">2025 · observado</th>
              <th class="num">2026 · previsión</th>
              <th class="num">2027 · previsión</th>
            </tr>
          </thead>
          <tbody>
            @for (r of ce.rows; track r[0]) {
              <tr>
                <td>{{ r[0] }}</td>
                <td class="num">{{ r[1] }}</td>
                <td class="num">{{ r[2] }}</td>
                <td class="num">{{ r[3] }}</td>
              </tr>
            }
          </tbody>
        </table>
        <p>
          Introduce supuestos propios, en millones de euros. El coste inicial se aplica una vez; los otros tres importes se repiten cuatro años. Los extremos
          representan sensibilidades del lector. Para medidas sin memoria económica, deja el escenario sin estimar.
        </p>
        <div class="ca-scroll">
          <table class="ca-table">
            <thead>
              <tr>
                <th>Hipótesis</th>
                <th>Inicial</th>
                <th>Gasto anual</th>
                <th>Ingreso adicional anual</th>
                <th>Ahorro anual</th>
                <th class="num">Coste neto 4 años</th>
              </tr>
            </thead>
            <tbody>
              @for (h of hipotesis; track h; let i = $index) {
                <tr>
                  <th scope="row">{{ h }}</th>
                  @for (c of columnas; track c; let j = $index) {
                    <td>
                      <input
                        type="text"
                        inputmode="decimal"
                        style="width:6.5rem"
                        [attr.aria-label]="h + ': ' + c"
                        (change)="setEsc(i, j, $any($event.target).value)"
                      />
                    </td>
                  }
                  <td class="num">{{ costeNeto(escenarios()[i]) }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <p class="ca-muted">
          Coste neto = inicial + 4 × (gasto − ingreso − ahorro). Una rebaja fiscal se introduce como ingreso negativo. Es una sensibilidad aritmética a precios
          constantes: no incorpora intereses, respuesta de los hogares ni cambios del PIB. Un préstamo movilizado y un gasto ejecutado requieren un tratamiento
          distinto.
        </p>
        <p><a [href]="ce.source" target="_blank" rel="noopener">Comisión Europea · tablas 9.2 y 9.3</a></p>
      </details>
    } @else {
      <p role="status">Cargando…</p>
    }
  `,
})
export class ProgramasPage {
  protected readonly hipotesis = ['Conservadora', 'Central', 'Optimista'];
  protected readonly columnas = ['inicial', 'gasto anual', 'ingreso anual', 'ahorro anual'];
  readonly partido = input<string>();
  readonly tema = input<string>();
  private readonly store = inject(ObservatorioStore);
  protected readonly data = useData();
  protected readonly alternate = ALTERNATE;
  protected readonly programas = computed(() => modelo.programas(this.data.value()));
  protected readonly temaSel = signal<string | null>(null);
  protected readonly temaActual = computed(() => this.temaSel() ?? this.tema() ?? 'todos');
  protected readonly ce = ESCENARIO_CE;
  protected readonly escenarios = signal<(number | null)[][]>([
    [null, null, null, null],
    [null, null, null, null],
    [null, null, null, null],
  ]);
  protected setEsc(i: number, j: number, raw: string): void {
    const v = raw.trim() === '' ? null : Number(raw.replace(',', '.'));
    this.escenarios.update((e) => e.map((r, k) => (k === i ? r.map((x, l) => (l === j ? (Number.isFinite(v) ? v : null) : x)) : r)));
  }
  protected costeNeto = (r: (number | null)[]) => costeCuatroAnios(r);
  protected readonly ocultasSel = signal<string[] | null>(null);
  protected readonly ocultas = computed(
    () =>
      this.ocultasSel() ??
      (this.partido()
        ? this.programas()
            .map((p) => p.party)
            .filter((p) => p !== this.partido())
        : []),
  );
  protected readonly temas = computed<Option<string>[]>(() => [
    { value: 'todos', label: 'Todos' },
    ...[...new Set(this.programas().flatMap((p) => p.proposals.map((x) => x.topic)))].map((t) => ({ value: t, label: t })),
  ]);
  protected readonly propuestas = computed(() =>
    this.programas()
      .filter((p) => !this.ocultas().includes(p.party))
      .flatMap((p) =>
        p.proposals.filter((x) => this.temaActual() === 'todos' || x.topic === this.temaActual()).map((x) => ({ party: p.party, url: p.url, p: x })),
      ),
  );
  protected readonly palabras = signal('');
  protected readonly paginas = resource({
    params: () => (this.palabras().trim().length > 1 ? true : undefined),
    loader: () => this.store.load<{ party: string; pages: string[][] }[]>('paginas'),
  });
  protected readonly resultados = computed(() =>
    (this.paginas.value() ?? []).map((doc) => {
      const p = this.programas().find((x) => x.party === doc.party);
      return { party: doc.party, url: ALTERNATE[doc.party] ?? p?.url ?? '', pages: paginasCon(doc.pages, this.palabras()) };
    }),
  );
  protected alternar(party: string): void {
    const o = this.ocultas();
    this.ocultasSel.set(o.includes(party) ? o.filter((x) => x !== party) : [...o, party]);
  }
}
