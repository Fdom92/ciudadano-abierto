import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { Router } from '@angular/router';
import { dataBaseUrl, DATASETS, fetchDataset } from '@ca/data-access';
import { CaLineChart, CaNotice, CaSources, CaStat } from '@ca/ui';
import { formatEur, formatNumber } from '@ca/utilities';
import {
  buscarMunicipios,
  comparar,
  DeudaMunicipal,
  deudaPorHabitante,
  municipiosDe,
  ParoMunicipal,
  puntos,
  rentaMedia,
  RentaMunicipal,
  Territorio,
  ultimo,
} from './municipios';

@Component({
  selector: 'ca-home',
  imports: [CaNotice, CaStat, CaLineChart, CaSources],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="ca-tool-head">
      <h1>¿Cómo está mi municipio?</h1>
      <p class="ca-muted">Población, paro, renta y deuda del ayuntamiento, comparados con tu provincia y con España.</p>
    </header>
    @if (territorios.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos de municipios. Comprueba la conexión y recarga la página.</p></ca-notice>
    }
    <label class="ca-field" style="max-width:32rem">
      <span>Nombre del municipio</span>
      <input
        type="search"
        autocomplete="off"
        placeholder="Ej.: Talavera de la Reina"
        [value]="q()"
        (input)="q.set($any($event.target).value)"
        [disabled]="!territorios.hasValue()"
      />
    </label>
    @if (!territorios.hasValue() && !territorios.error()) {
      <p role="status">Cargando el directorio de municipios…</p>
    }
    @if (resultados().length) {
      <ul class="ca-grid" style="list-style:none;padding:0;margin-top:.8rem" aria-label="Resultados">
        @for (r of resultados(); track r.t.key) {
          <li>
            <button type="button" class="ca-card" style="width:100%;text-align:left;cursor:pointer" (click)="elegir(r.t.key)">
              <strong>{{ r.t.name }}</strong><br /><span class="ca-muted">{{ r.provincia }}</span>
            </button>
          </li>
        }
      </ul>
    } @else if (q().trim().length > 1 && territorios.hasValue()) {
      <p class="ca-muted">No hay municipios con ese nombre.</p>
    } @else if (!municipio() && masPoblados().length) {
      <p class="ca-muted" style="margin-bottom:.3rem">Para empezar, prueba con uno de los municipios más poblados:</p>
      <p class="ca-questions" style="gap:.4rem;border:0;padding:0">
        @for (t of masPoblados(); track t.key) {
          <button type="button" class="ca-button secondary" (click)="elegir(t.key)">{{ t.name }}</button>
        }
      </p>
    }

    @if (municipio(); as m) {
      <section aria-live="polite" style="margin-top:1.5rem">
        <h2>
          {{ m.name }} <span class="ca-muted" style="font-weight:400">· {{ provincia() }}, {{ comunidad() }}</span>
        </h2>
        <div class="ca-grid">
          <ca-stat [label]="'Población a 1 de enero de ' + (pob()?.[0] ?? '')" [value]="num(pob()?.[1])" kind="oficial" />
          <ca-stat [label]="'Paro registrado · octubre de ' + (paroUlt()?.[0] ?? '')" [value]="paroTexto()" kind="oficial" />
          <ca-stat [label]="'Renta neta media por habitante · ' + (rentaUlt()?.[0] ?? '')" [value]="eurOr(rentaUlt()?.[1])" kind="oficial" />
          <ca-stat
            [label]="'Deuda viva del ayuntamiento · 31/12/' + (deudaUlt()?.[0] ?? '')"
            [value]="eurOr(deudaUlt()?.[1])"
            [note]="notaDeuda()"
            kind="oficial"
          />
        </div>
        @if (comparacion().length) {
          <div class="ca-card" style="margin:1rem 0">
            <h3 style="margin-top:0">Comparado con la provincia de {{ provincia() }} y con España</h3>
            <div class="ca-scroll">
              <table class="ca-table ca-tabla-compacta">
                <thead>
                  <tr>
                    <th scope="col">Por habitante</th>
                    <th scope="col" class="num">Aquí</th>
                    <th scope="col" class="num">Provincia</th>
                    <th scope="col" class="num">España</th>
                  </tr>
                </thead>
                <tbody>
                  @for (c of comparacion(); track c.nombre) {
                    <tr>
                      <th scope="row">{{ c.nombre }}</th>
                      <td class="num">{{ eurOr(c.municipio) }}</td>
                      <td class="num">{{ eurOr(c.provincia ?? undefined) }}</td>
                      <td class="num">{{ eurOr(c.espana ?? undefined) }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            @for (c of comparacion(); track c.nombre) {
              @if (c.frase) {
                <p style="margin:.4rem 0">{{ c.frase }}</p>
              }
            }
            <p class="ca-muted" style="margin-bottom:0">
              Cálculo propio: las medias suman los municipios con dato y dividen entre su población. Una deuda más alta no es por sí sola mala gestión: depende
              de las inversiones y de los ingresos del ayuntamiento.
            </p>
          </div>
        }
        @if (!otros.hasValue() && !otros.error()) {
          <p role="status">Cargando paro, renta y deuda…</p>
        }
        <details class="ca-tool-detalle">
          <summary>Ver la evolución y qué significan estos datos</summary>
          <div class="ca-grid" style="grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))">
            <div class="ca-card">
              <h3>Población</h3>
              <ca-line-chart
                [title]="'Población de ' + m.name"
                unit="Personas a 1 de enero"
                [digits]="0"
                [series]="[{ name: 'Población', kind: 'oficial', points: puntosPob() }]"
              />
            </div>
            @if (puntosParo().length) {
              <div class="ca-card">
                <h3>Paro registrado (octubre)</h3>
                <ca-line-chart
                  [title]="'Paro registrado en ' + m.name"
                  unit="Personas inscritas en octubre · los huecos son recuentos menores de 5"
                  [digits]="0"
                  [includeZero]="true"
                  [series]="[{ name: 'Paro registrado', kind: 'oficial', points: puntosParo() }]"
                />
              </div>
            }
            @if (puntosDeuda().length) {
              <div class="ca-card">
                <h3>Deuda viva del ayuntamiento</h3>
                <ca-line-chart
                  [title]="'Deuda viva del ayuntamiento de ' + m.name"
                  unit="Euros a 31 de diciembre"
                  [digits]="0"
                  [includeZero]="true"
                  [series]="[{ name: 'Deuda viva', kind: 'oficial', points: puntosDeuda() }]"
                />
              </div>
            }
          </div>
          <ul class="ca-muted">
            <li>{{ ds['paro-municipal'].limitations }}</li>
            <li>{{ ds['renta-municipal'].limitations }}</li>
            <li>
              {{ ds['deuda-municipal'].limitations }} La deuda por habitante divide la deuda a 31 de diciembre entre la población a 1 de enero del año
              siguiente.
            </li>
          </ul>
        </details>
      </section>
    }
    <ca-sources [sources]="fuentes" updated="2026-11-27" updatedLabel="Datos incorporados" />
  `,
})
export class HomePage {
  /** Código del municipio en la URL (`?m=MU-28079`) para poder compartir la ficha. */
  readonly m = input<string>();
  private readonly router = inject(Router);
  protected readonly ds = DATASETS;
  protected readonly q = signal('');
  protected readonly territorios = resource({ loader: () => fetchDataset<Territorio[]>('territorios', dataBaseUrl()) });
  protected readonly otros = resource({
    params: () => (this.m() ? true : undefined),
    loader: async () => {
      const [paro, deuda, renta] = await Promise.all([
        fetchDataset<ParoMunicipal>('paro-municipal', dataBaseUrl()),
        fetchDataset<DeudaMunicipal>('deuda-municipal', dataBaseUrl()),
        fetchDataset<RentaMunicipal>('renta-municipal', dataBaseUrl()),
      ]);
      return { paro, deuda, renta };
    },
  });
  private readonly porClave = computed(() => new Map((this.territorios.value() ?? []).map((t) => [t.key, t])));
  protected readonly resultados = computed(() => buscarMunicipios(this.territorios.value() ?? [], this.q()));
  /** Seis municipios con más población según el último censo: atajos para quien llega sin un municipio en mente. */
  protected readonly masPoblados = computed(() =>
    (this.territorios.value() ?? [])
      .filter((t) => t.level === 'Municipio')
      .map((t) => ({ t, p: ultimo(t.population)?.[1] ?? 0 }))
      .sort((a, b) => b.p - a.p)
      .slice(0, 6)
      .map(({ t }) => t),
  );
  protected readonly municipio = computed(() => {
    const k = this.m();
    return k ? this.porClave().get(k) : undefined;
  });
  private readonly prov = computed(() => this.porClave().get(this.municipio()?.parent ?? ''));
  protected readonly provincia = computed(() => this.prov()?.name ?? '');
  protected readonly comunidad = computed(() => this.porClave().get(this.prov()?.parent ?? '')?.name ?? '');
  protected readonly pob = computed(() => ultimo(this.municipio()?.population));
  protected readonly puntosPob = computed(() => puntos(this.municipio()?.population));
  private readonly paro = computed(() => this.otros.value()?.paro.values[this.m() ?? '']);
  protected readonly paroUlt = computed(() => ultimo(this.paro()));
  protected readonly paroTexto = computed(() => {
    const v = this.paroUlt()?.[1];
    return v === undefined ? 'Sin dato' : typeof v === 'number' ? formatNumber(v, 0) : 'Menos de 5';
  });
  protected readonly puntosParo = computed(() => puntos(this.paro()));
  private readonly deuda = computed(() => this.otros.value()?.deuda.values[this.m() ?? '']);
  protected readonly deudaUlt = computed(() => ultimo(this.deuda()));
  protected readonly puntosDeuda = computed(() => puntos(this.deuda()));
  protected readonly deudaHab = computed(() => {
    const d = this.deudaUlt();
    const p = d ? this.municipio()?.population[String(Number(d[0]) + 1)] : undefined;
    return d && p ? d[1] / p : null;
  });
  /** Renta y deuda por habitante del municipio frente a la media de su provincia y de España, en el mismo año. */
  protected readonly comparacion = computed(() => {
    const o = this.otros.value();
    const m = this.municipio();
    const todos = this.territorios.value() ?? [];
    if (!o || !m) return [];
    const prov = municipiosDe(todos, m.parent);
    const es = municipiosDe(todos, 'ES');
    const filas: { nombre: string; municipio: number; provincia: number | null; espana: number | null; frase: string }[] = [];
    const r = this.rentaUlt();
    if (r) {
      const provincia = rentaMedia(prov, o.renta, r[0]);
      const espana = rentaMedia(es, o.renta, r[0]);
      filas.push({ nombre: `Renta media (${r[0]})`, municipio: r[1], provincia, espana, frase: this.frase('La renta media', r[1], provincia, espana) });
    }
    const d = this.deudaUlt();
    const h = this.deudaHab();
    if (d && h !== null) {
      const provincia = deudaPorHabitante(prov, o.deuda, d[0]);
      const espana = deudaPorHabitante(es, o.deuda, d[0]);
      filas.push({
        nombre: `Deuda municipal (${d[0]})`,
        municipio: h,
        provincia,
        espana,
        frase: this.frase('La deuda por habitante', h, provincia, espana),
      });
    }
    return filas;
  });
  private frase(que: string, v: number, provincia: number | null, espana: number | null): string {
    const partes = [provincia ? `${comparar(v, provincia)} la media de la provincia` : '', espana ? `${comparar(v, espana)} la de España` : ''].filter(Boolean);
    return partes.length ? `${que} es ${partes.join(' y ')}.` : '';
  }
  protected readonly rentaUlt = computed(() => ultimo(this.otros.value()?.renta[(this.m() ?? '').replace(/^MU-/, '')]));
  protected readonly fuentes = (['territorios', 'paro-municipal', 'renta-municipal', 'deuda-municipal'] as const).flatMap((id) => DATASETS[id].sources);
  protected elegir(key: string): void {
    this.q.set('');
    this.router.navigate([], { queryParams: { m: key } });
  }
  protected num = (v: number | undefined) => formatNumber(v, 0);
  protected readonly notaDeuda = computed(() => {
    const h = this.deudaHab();
    return h === null ? '' : formatEur(h, 0) + ' por habitante (cálculo propio)';
  });
  protected eurOr = (v: number | undefined) => (v === undefined ? 'Sin dato' : formatEur(v, 0));
}
