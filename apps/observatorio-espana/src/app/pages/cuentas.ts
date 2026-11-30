import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { per100 } from '@ca/analysis';
import { CaBarChart, CaLineChart, CaNotice, CaPageHeader, CaSelect, CaSources, Option } from '@ca/ui';
import { formatNumber } from '@ca/utilities';
import { ANALYSES, sourcesFor } from '../core/analyses';
import { AnalysisCard } from '../core/analysis-view';
import { ObservatorioStore, Serie, ultimoIndice } from '../core/data';
import { DINERO, RECAUDACION } from '../core/editorial';
import { GOBIERNOS } from '../core/gobiernos';
import { ObsQuestions } from '../core/questions';
import * as modelo from '../core/modelos';
import { useData } from '../core/use-data';
import { CuentasDetalle, DetalleGasto } from './cuentas-detalle';

const FINANZAS: [string, string][] = [
  ['presion-fiscal', 'Impuestos y cotizaciones'],
  ['deuda-pib', 'Deuda sobre PIB'],
  ['deuda-euros', 'Deuda en euros'],
  ['saldo-publico', 'Saldo presupuestario'],
  ['ss-cotizaciones', 'Cotizaciones sociales'],
  ['ss-contributivas', 'Pensiones contributivas'],
  ['ss-cobertura', 'Cobertura de pensiones'],
];

/** Gasto en euros corrientes, por habitante o descontando la inflación (IPCA) hasta el último año (cuentas.js, `trend`). */
export function escalarGasto(
  labels: string[],
  values: (number | null)[],
  modo: string,
  poblacion: Map<string, number | null>,
  inflacion: Map<string, number | null>,
  base: string,
): (number | null)[] {
  return labels.map((y, i) => {
    const v = values[i];
    if (v === null || v === undefined) return null;
    if (modo === 'habitante') {
      const p = poblacion.get(y);
      return p && p > 0 ? (v * 1e6) / p : null;
    }
    if (modo === 'real') {
      let f = 1;
      for (let a = +y + 1; a <= +base; a++) {
        const x = inflacion.get(String(a));
        if (typeof x !== 'number') return null;
        f *= 1 + x / 100;
      }
      return v * f;
    }
    return v;
  });
}

@Component({
  selector: 'ca-cuentas',
  imports: [CaPageHeader, CaNotice, CaBarChart, CaLineChart, CaSelect, CaSources, ObsQuestions, CuentasDetalle, AnalysisCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Dinero público"
      title="¿De dónde sale y a dónde va el dinero público?"
      intro="Impuestos, gasto por funciones y deuda; el detalle de contratos, subvenciones y altos cargos queda más abajo, con sus fuentes."
    />
    @if (data.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos.</p></ca-notice>
    } @else if (cuentas(); as c) {
      @if (analisis(); as a) {
        <ca-analysis-card [id]="a.id" [question]="a.question" category="Dinero público" [result]="a.result" [sources]="a.fuentes" />
      }
      <section id="ingresos" style="margin-top:1.2rem">
        <div class="ca-grid">
          <div class="ca-card">
            <span class="ca-muted">Recaudación de la AEAT · 2025</span>
            <div class="ca-metric">{{ m(din.recaudacion2025) }}</div>
            <small>+{{ n(din.recaudacionVariacion) }} % nominal interanual · <a [href]="rec.summary" target="_blank" rel="noopener">AEAT</a></small>
          </div>
          <div class="ca-card">
            <span class="ca-muted">Gasto total · {{ anioValido() }}</span>
            <div class="ca-metric">{{ m(total()) }}</div>
            <small>Todas las administraciones</small>
          </div>
          @for (s of finanzas('deuda').slice(0, 1); track s.s.id) {
            <div class="ca-card">
              <span class="ca-muted">{{ s.label }} · {{ s.periodo }}</span>
              <div class="ca-metric">{{ s.valor }} %</div>
              <small>{{ s.s.sourceLabel }}</small>
            </div>
          }
        </div>
        <ca-obs-questions section="cuentas" [all]="todas()" />
        <h2>Detalle y origen de los datos</h2>
        <details class="ca-card ca-detail">
          <summary>
            <span><strong>Recaudación por impuestos</strong><small>AEAT · ingresos tributarios 2025</small></span
            ><b>{{ m(din.recaudacion2025) }}</b>
          </summary>
          <p>Recaudación neta de devoluciones, millones de euros. No equivale a todos los ingresos de todas las administraciones.</p>
          <table class="ca-table">
            <thead>
              <tr>
                <th>Impuesto</th>
                <th class="num">2024</th>
                <th class="num">2025</th>
                <th class="num">Variación</th>
              </tr>
            </thead>
            <tbody>
              @for (r of rec.rows; track r[0]) {
                <tr>
                  <td>{{ r[0] }}</td>
                  <td class="num">{{ m(r[1]) }}</td>
                  <td class="num">{{ m(r[2]) }}</td>
                  <td class="num">{{ n((r[2] / r[1] - 1) * 100) }} %</td>
                </tr>
              }
            </tbody>
          </table>
          <p>{{ rec.note }}</p>
          <p><a [href]="rec.source" target="_blank" rel="noopener">Cuadro 1.2 · AEAT</a></p>
        </details>
        <details class="ca-card ca-detail">
          <summary>
            <span><strong>Explorar el gasto por año y partida</strong><small>Eurostat · gasto de todas las administraciones por funciones</small></span
            ><b>{{ m(total()) }}</b>
          </summary>
          <ca-select label="Año" [options]="anios()" [value]="anioValido()" (valueChange)="anio.set($event)" />
          <ca-bar-chart
            [title]="'Cada 100 euros de gasto público en ' + anioValido()"
            [unit]="'Euros de cada 100 · total ' + m(total())"
            [items]="reparto()"
            suffix=" €"
            [footer]="'Eurostat gov_10a_exp · Observatorio España'"
          />
          <ca-select label="Desglosar un área" [options]="areas()" [value]="area()" (valueChange)="area.set($event)" />
          <div class="ca-scroll">
            <table class="ca-table">
              <thead>
                <tr>
                  <th>Partida</th>
                  <th class="num">Gasto</th>
                  <th class="num">% del área</th>
                </tr>
              </thead>
              <tbody>
                @for (f of subfunciones(); track f.id) {
                  <tr>
                    <td>
                      <button type="button" class="ca-link" (click)="partidaSel.set(f.id)">{{ f.name }}</button>
                    </td>
                    <td class="num">{{ m(f.v) }}</td>
                    <td class="num">{{ f.pct === null ? 'Sin dato' : n(f.pct) + ' %' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <h3 style="margin-top:1rem">Evolución · {{ nombrePartida() }}</h3>
          <div class="ca-grid">
            <ca-select label="Partida" [options]="partidas()" [value]="partidaActual()" (valueChange)="partidaSel.set($event)" />
            <ca-select label="Escala" [options]="modos" [value]="modo()" (valueChange)="modo.set($event)" />
          </div>
          <ca-line-chart
            [title]="'Gasto público · ' + nombrePartida()"
            [unit]="unidad()"
            [digits]="modo() === 'habitante' ? 0 : 1"
            [includeZero]="true"
            [series]="evolucion()"
          />
          <p class="ca-muted">
            Los subgrupos están contenidos en sus categorías principales: no deben sumarse dos veces. Los euros por habitante utilizan la población a 1 de
            enero; la serie real emplea el IPCA medio anual, aproximación al poder de compra, no un deflactor específico del gasto.
          </p>
          <details>
            <summary>Comparar presidencias (años completos)</summary>
            <table class="ca-table">
              <thead>
                <tr>
                  <th>Presidencia</th>
                  <th class="num">Inicio</th>
                  <th class="num">Fin</th>
                </tr>
              </thead>
              <tbody>
                @for (g of presidencias(); track g.n) {
                  <tr>
                    <td>{{ g.n }}</td>
                    <td class="num">{{ g.a }}</td>
                    <td class="num">{{ g.b }}</td>
                  </tr>
                }
              </tbody>
            </table>
            <p class="ca-muted">Comparación descriptiva de ejercicios completos; los cambios no identifican efectos causales.</p>
          </details>
          <ca-sources [sources]="[{ label: 'Eurostat · gasto de las administraciones públicas por funciones (COFOG)', url: c.sourceUrl }]" />
        </details>
      </section>

      <section id="destino">
        @if (detalleGasto.value(); as d) {
          <ca-cuentas-detalle [d]="d" [abierto]="detalle()" />
        } @else {
          <p role="status">Cargando el detalle del gasto…</p>
        }
      </section>

      <section id="deuda">
        @for (s of finanzas('deuda'); track s.s.id) {
          <details class="ca-card ca-detail">
            <summary>
              <span
                ><strong>{{ s.label }}</strong
                ><small>{{ primeraFrase(s.s.note) }}</small></span
              ><b
                >{{ s.valor }} <small>{{ s.s.unit }} · {{ s.periodo }}</small></b
              >
            </summary>
            <ca-line-chart [title]="s.s.name" [unit]="s.s.unit" [digits]="2" [series]="[{ name: 'España', kind: 'oficial', points: puntos(s.s) }]" />
            <p>{{ s.s.note }}</p>
            <ca-sources [sources]="[{ label: s.s.sourceLabel, url: s.s.sourceUrl }]" [updated]="s.s.updated" updatedLabel="Fecha de origen" />
          </details>
        }
      </section>

      <section id="presion" style="margin-top:1rem">
        @for (s of finanzas('ingresos'); track s.s.id) {
          <details class="ca-card ca-detail">
            <summary>
              <span
                ><strong>{{ s.label }}</strong
                ><small>{{ primeraFrase(s.s.note) }}</small></span
              ><b
                >{{ s.valor }} <small>{{ s.s.unit }} · {{ s.periodo }}</small></b
              >
            </summary>
            <ca-line-chart
              [title]="s.s.name"
              [unit]="s.s.unit"
              [digits]="1"
              [series]="[
                { name: 'España', kind: 'oficial', points: puntos(s.s) },
                { name: 'UE-27', kind: 'oficial', points: puntosUe(s.s) },
              ]"
              [gap]="true"
            />
            <p>{{ s.s.note }}</p>
            <ca-sources [sources]="[{ label: s.s.sourceLabel, url: s.s.sourceUrl }]" [updated]="s.s.updated" updatedLabel="Fecha de origen" />
          </details>
        }
      </section>
    } @else {
      <p role="status">Cargando cuentas públicas…</p>
    }
  `,
})
export class CuentasPage {
  /** Desde el buscador: `?partida=GF07` o `?detalle=contratos`. */
  readonly partida = input<string>();
  readonly detalle = input<string>();
  private readonly store = inject(ObservatorioStore);
  protected readonly data = useData(['cuentas']);
  protected readonly detalleGasto = resource({ loader: () => this.store.load<DetalleGasto>('detalle-gasto') });
  protected readonly din = DINERO;
  protected readonly rec = RECAUDACION;
  protected readonly modos: Option<string>[] = [
    { value: 'nominal', label: 'Euros corrientes' },
    { value: 'habitante', label: 'Por habitante' },
    { value: 'real', label: 'Descontando la inflación' },
  ];
  protected readonly todas = computed(() => modelo.series(this.data.value()));
  protected readonly cuentas = computed(() => modelo.cuentasPublicas(this.data.value()));
  private readonly tot = computed(() => this.cuentas()?.series.find((s) => s.id === 'TOTAL'));
  private readonly categorias = computed(() => this.cuentas()?.series.filter((s) => /^GF\d{2}$/.test(s.id)) ?? []);
  protected readonly anios = computed<Option<string>[]>(() => {
    const c = this.cuentas();
    const t = this.tot();
    return c && t
      ? c.labels.filter((_, i) => t.values[i] !== null && this.categorias().every((s) => s.values[i] !== null)).map((y) => ({ value: y, label: y }))
      : [];
  });
  protected readonly anio = signal('');
  protected readonly anioValido = computed(() => (this.anios().some((a) => a.value === this.anio()) ? this.anio() : (this.anios().at(-1)?.value ?? '')));
  private readonly idx = computed(() => this.cuentas()?.labels.indexOf(this.anioValido()) ?? -1);
  protected readonly total = computed(() => this.tot()?.values[this.idx()] ?? 0);
  protected readonly reparto = computed(() =>
    per100(
      this.categorias().map((s) => ({ label: s.name, value: s.values[this.idx()] ?? null })),
      this.total(),
    ).sort((a, b) => b.value - a.value),
  );
  protected readonly areas = computed<Option<string>[]>(() => this.categorias().map((s) => ({ value: s.id, label: s.name })));
  protected readonly area = signal('GF10');
  protected readonly subfunciones = computed(() => {
    const base = this.cuentas()?.series.find((s) => s.id === this.area())?.values[this.idx()] ?? 0;
    return (this.cuentas()?.series.filter((s) => s.id.length === 6 && s.id.startsWith(this.area())) ?? [])
      .map((s) => ({ id: s.id, name: s.name, v: s.values[this.idx()] ?? null }))
      .sort((a, b) => (b.v ?? -1) - (a.v ?? -1))
      .map((s) => ({ ...s, pct: s.v !== null && base > 0 ? (s.v * 100) / base : null }));
  });
  protected readonly partidaSel = signal<string | null>(null);
  protected readonly partidaActual = computed(() => this.partidaSel() ?? this.partida() ?? 'TOTAL');
  protected readonly partidas = computed<Option<string>[]>(() => (this.cuentas()?.series ?? []).map((s) => ({ value: s.id, label: s.name })));
  protected readonly nombrePartida = computed(() => this.cuentas()?.series.find((s) => s.id === this.partidaActual())?.name ?? '');
  protected readonly modo = signal('nominal');
  protected readonly unidad = computed(() =>
    this.modo() === 'habitante'
      ? 'Euros por habitante'
      : this.modo() === 'real'
        ? `Millones de euros a precios de ${this.cuentas()?.labels.at(-1)}`
        : 'Millones de euros corrientes',
  );
  private readonly valores = computed(() => {
    const c = this.cuentas();
    const s = c?.series.find((x) => x.id === this.partidaActual());
    if (!c || !s) return [];
    const mapa = (id: string) => {
      const x = this.serie(id);
      return new Map((x?.labels ?? []).map((l, i) => [l, x?.values[i] ?? null]));
    };
    const vals = escalarGasto(
      c.labels,
      s.values,
      this.modo(),
      mapa('poblacion-residente'),
      mapa('inflacion-armonizada'),
      c.labels.filter((_, i) => this.tot()?.values[i] !== null).at(-1) ?? '',
    );
    return c.labels.map((label, i) => ({ label, value: vals[i] }));
  });
  protected readonly evolucion = computed(() => [
    { name: this.nombrePartida(), kind: this.modo() === 'nominal' ? ('oficial' as const) : ('calculo' as const), points: this.valores() },
  ]);
  protected readonly presidencias = computed(() =>
    GOBIERNOS.map(([n, , , y1, y2]) => {
      const p = this.valores().filter((x) => +x.label >= y1 && +x.label <= y2 && x.value !== null);
      return {
        n,
        a: p[0] ? `${p[0].label} · ${formatNumber(p[0].value, 1)}` : 'Sin dato',
        b: p.at(-1) ? `${p.at(-1)?.label} · ${formatNumber(p.at(-1)?.value, 1)}` : 'Sin dato',
      };
    }),
  );
  protected readonly analisis = computed(() => {
    const d = this.data.value();
    const a = ANALYSES.find((x) => x.id === 'cada-100-euros');
    const result = d && a?.compute ? a.compute(d) : null;
    return a && d && result
      ? {
          ...a,
          result,
          fuentes: sourcesFor(a, d)
            .map((f) => f.label)
            .join(' · '),
        }
      : null;
  });
  protected serie = (id: string) => this.todas().find((s) => s.id === id);
  protected finanzas(grupo: 'deuda' | 'pensiones' | 'ingresos') {
    const ids =
      grupo === 'pensiones'
        ? ['ss-cotizaciones', 'ss-contributivas', 'ss-cobertura']
        : grupo === 'ingresos'
          ? ['presion-fiscal']
          : ['deuda-pib', 'deuda-euros', 'saldo-publico'];
    return FINANZAS.filter(([id]) => ids.includes(id))
      .map(([id, label]) => {
        const s = this.serie(id);
        if (!s) return null;
        const k = ultimoIndice(s.values);
        return { s, label, valor: formatNumber(s.values[k] ?? NaN, 1), periodo: s.labels[k] ?? '' };
      })
      .filter((x) => x !== null);
  }
  protected puntos = (s: Serie) => s.labels.map((label, i) => ({ label, value: s.values[i] ?? null }));
  protected puntosUe = (s: Serie) => s.labels.map((label, i) => ({ label, value: s.euValues?.[i] ?? null }));
  protected primeraFrase = (t: string | undefined) => (t ? t.split('. ')[0].replace(/\.$/, '') + '.' : '');
  protected m = (v: number | null | undefined) => (v === null || v === undefined ? 'Sin dato' : formatNumber(v, 0) + ' M€');
  protected n = (v: number, d = 1) => formatNumber(v, d);
}
