import { ChangeDetectionStrategy, Component, computed, inject, resource, signal } from '@angular/core';
import { CaNotice, CaPageHeader, CaSelect, CaSources, Option } from '@ca/ui';
import { DATASETS } from '@ca/data-access';
import { fold, formatNumber, formatPct } from '@ca/utilities';
import { ObservatorioStore } from '../core/data';

interface Territorio {
  key: string;
  name: string;
  parent: string;
  level: string;
  population: Record<string, number>;
}

@Component({
  selector: 'ca-territorios',
  imports: [CaPageHeader, CaNotice, CaSelect, CaSources],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header eyebrow="Territorios" title="Tu comunidad y tu municipio" intro="Población por comunidad autónoma y provincia. Para la ficha completa de un municipio (paro, renta y deuda), usa el Observatorio Municipal." />
    @if (datos.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos territoriales.</p></ca-notice>
    } @else if (datos.hasValue()) {
      <ca-select label="Comunidad o ciudad autónoma" [options]="comunidades()" [(value)]="ccaa" />
      <div class="ca-scroll" style="margin-top:1rem">
        <table class="ca-table">
          <caption class="ca-muted" style="text-align:left;padding:.4rem 0">Población residente a 1 de enero</caption>
          <thead><tr><th>Territorio</th><th class="num">{{ primerAnio() }}</th><th class="num">{{ ultimoAnio() }}</th><th class="num">Variación</th></tr></thead>
          <tbody>
            @for (t of filas(); track t.key) {
              <tr><td>{{ t.name }}</td><td class="num">{{ n(t.population[primerAnio()]) }}</td><td class="num">{{ n(t.population[ultimoAnio()]) }}</td><td class="num">{{ variacion(t) }}</td></tr>
            }
          </tbody>
        </table>
      </div>
      <h2>Buscar un municipio</h2>
      <label class="ca-field" style="max-width:30rem"><span>Nombre del municipio</span>
        <input type="search" autocomplete="off" [value]="q()" (input)="q.set($any($event.target).value)" />
      </label>
      <ul>
        @for (m of municipios(); track m.key) {
          <li><a [href]="'../observatorio-municipal/#/?m=' + m.key">{{ m.name }}</a> · {{ n(m.population[ultimoAnio()]) }} habitantes</li>
        }
      </ul>
      <ca-sources [sources]="fuentes" updated="2026-11-27" updatedLabel="Datos incorporados" />
    } @else {
      <p role="status">Cargando el directorio territorial…</p>
    }
  `,
})
export class TerritoriosPage {
  private readonly store = inject(ObservatorioStore);
  protected readonly datos = resource({ loader: () => this.store.load<Territorio[]>('territorios') });
  private readonly todos = computed(() => this.datos.value() ?? []);
  protected readonly ccaa = signal('ES');
  protected readonly q = signal('');
  protected readonly comunidades = computed<Option<string>[]>(() => [
    { value: 'ES', label: 'España (todas las comunidades)' },
    ...this.todos().filter((t) => t.level.startsWith('Comunidad')).map((t) => ({ value: t.key, label: t.name })),
  ]);
  protected readonly filas = computed(() => {
    const sel = this.todos().find((t) => t.key === this.ccaa());
    return sel ? [sel, ...this.todos().filter((t) => t.parent === sel.key)] : [];
  });
  protected readonly primerAnio = computed(() => Object.keys(this.todos()[0]?.population ?? {}).sort()[0] ?? '');
  protected readonly ultimoAnio = computed(() => Object.keys(this.todos()[0]?.population ?? {}).sort().at(-1) ?? '');
  protected readonly municipios = computed(() => {
    const fq = fold(this.q().trim());
    if (fq.length < 2) return [];
    return this.todos().filter((t) => t.level === 'Municipio' && fold(t.name).startsWith(fq)).slice(0, 15);
  });
  protected readonly fuentes = DATASETS['territorios'].sources;
  protected n = (v: number | undefined) => formatNumber(v, 0);
  protected variacion(t: Territorio): string {
    const a = t.population[this.primerAnio()];
    const b = t.population[this.ultimoAnio()];
    return a && b ? formatPct(((b - a) / a) * 100, 1) : 'Sin dato';
  }
}
