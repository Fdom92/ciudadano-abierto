import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { per100, toPoints } from '@ca/analysis';
import { CaBarChart, CaLineChart, CaNotice, CaNumber, CaPageHeader, CaSources } from '@ca/ui';
import { formatEur } from '@ca/utilities';
import { useData } from '../core/use-data';

interface Cuentas {
  sourceUrl: string;
  labels: string[];
  series: { id: string; name: string; values: (number | null)[] }[];
}

@Component({
  selector: 'ca-cuentas',
  imports: [CaPageHeader, CaNotice, CaBarChart, CaLineChart, CaNumber, CaSources],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header eyebrow="Dinero público" title="¿En qué se gasta el dinero público?"
      intro="Gasto de todas las administraciones públicas por funciones, según Eurostat. Elige un año y una función para ver su evolución." />
    @if (data.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos.</p></ca-notice>
    } @else if (cuentas(); as c) {
      <ca-number label="Año" [min]="anios()[0]" [max]="ultimoAnio()" [(value)]="anio" [help]="'Años con dato: ' + anios()[0] + '–' + ultimoAnio()" />
      <h2>Cada 100 euros de gasto público en {{ anioValido() }}</h2>
      <ca-bar-chart [title]="'Cada 100 euros de gasto público en ' + anioValido()" [unit]="'Euros de cada 100 · total ' + eur(total()) + ' millones'" [items]="reparto()" [footer]="'Eurostat gov_10a_exp · Observatorio España'" />
      <h2>Detalle por subfunción</h2>
      <details class="ca-card">
        <summary>Ver las {{ subfunciones().length }} subfunciones de {{ anioValido() }}</summary>
        <div class="ca-scroll">
          <table class="ca-table">
            <thead><tr><th>Función</th><th class="num">Millones de euros</th><th class="num">De cada 100 €</th></tr></thead>
            <tbody>
              @for (f of subfunciones(); track f.id) {
                <tr><td>{{ f.name }}</td><td class="num">{{ eur(f.v) }}</td><td class="num">{{ eur((f.v / total()) * 100, 2) }}</td></tr>
              }
            </tbody>
          </table>
        </div>
      </details>
      <h2>Evolución del gasto total</h2>
      <ca-line-chart title="Gasto total de las administraciones públicas" unit="Millones de euros corrientes (sin descontar la inflación)" [digits]="0" [includeZero]="true" [series]="[{ name: 'Gasto total', kind: 'oficial', points: totalSerie() }]" />
      <ca-sources [sources]="[{ label: 'Eurostat · gov_10a_exp (gasto de las administraciones públicas por funciones)', url: c.sourceUrl }]" updated="2026-11-27" updatedLabel="Datos incorporados" />
    } @else {
      <p role="status">Cargando cuentas públicas…</p>
    }
  `,
})
export class CuentasPage {
  protected readonly data = useData(['cuentas']);
  protected readonly cuentas = computed(() => this.data.value()?.['cuentas'] as Cuentas | undefined);
  private readonly tot = computed(() => this.cuentas()?.series.find((s) => s.id === 'TOTAL'));
  protected readonly anios = computed(() => {
    const c = this.cuentas();
    const t = this.tot();
    return c && t ? c.labels.filter((_, i) => t.values[i] !== null).map(Number) : [2024];
  });
  protected readonly ultimoAnio = computed(() => this.anios().at(-1) ?? 2024);
  protected readonly anio = signal(2024);
  protected readonly anioValido = computed(() => (this.anios().includes(this.anio()) ? this.anio() : (this.anios().at(-1) ?? 2024)));
  private readonly idx = computed(() => this.cuentas()?.labels.indexOf(String(this.anioValido())) ?? -1);
  protected readonly total = computed(() => (this.tot()?.values[this.idx()] as number) ?? 0);
  protected readonly reparto = computed(() => {
    const funcs = this.cuentas()?.series.filter((s) => /^GF\d{2}$/.test(s.id)) ?? [];
    return per100(funcs.map((s) => ({ label: s.name, value: s.values[this.idx()] ?? null })), this.total()).sort((a, b) => b.value - a.value);
  });
  protected readonly subfunciones = computed(() =>
    (this.cuentas()?.series.filter((s) => /^GF\d{4}$/.test(s.id)) ?? [])
      .map((s) => ({ id: s.id, name: s.name, v: s.values[this.idx()] ?? 0 }))
      .filter((s) => s.v > 0)
      .sort((a, b) => b.v - a.v),
  );
  protected readonly totalSerie = computed(() => {
    const c = this.cuentas();
    const t = this.tot();
    return c && t ? toPoints(c.labels, t.values) : [];
  });
  protected eur = (v: number, d = 0) => formatEur(v, d).replace(/\s?€/, '');
}
