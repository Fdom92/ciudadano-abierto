import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { Router } from '@angular/router';
import { dataBaseUrl, DATASETS, fetchDataset } from '@ca/data-access';
import { CaLineChart, CaNotice, CaSources, CaStat } from '@ca/ui';
import { formatEur, formatNumber } from '@ca/utilities';
import {
  buscarMunicipios,
  comparar,
  compararMunicipios,
  deudaHabitante,
  FichaMunicipio,
  IndiceMunicipios,
  MediasMunicipales,
  ParteProvincia,
  puntos,
  ultimo,
} from './municipios';

/** Código de provincia de una clave de municipio (`MU-28079` → `28`): los dos primeros dígitos del código INE. */
const provinciaDe = (key: string | undefined) => (key && /^MU-\d{5}$/.test(key) ? key.slice(3, 5) : undefined);

@Component({
  selector: 'ca-home',
  imports: [CaNotice, CaStat, CaLineChart, CaSources],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="ca-tool-head">
      <h1>¿Cómo está mi municipio?</h1>
      <p class="ca-muted">Población, paro, renta y deuda del ayuntamiento, comparados con tu provincia y con España.</p>
    </header>
    @if (indice.error()) {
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
        [disabled]="!indice.hasValue()"
      />
    </label>
    @if (!indice.hasValue() && !indice.error()) {
      <p role="status">Cargando el directorio de municipios…</p>
    }
    @if (resultados().length) {
      <ul class="ca-grid" style="list-style:none;padding:0;margin-top:.8rem" aria-label="Resultados">
        @for (r of resultados(); track r.key) {
          <li>
            <button type="button" class="ca-card" style="width:100%;text-align:left;cursor:pointer" (click)="elegir(r.key)">
              <strong>{{ r.name }}</strong><br /><span class="ca-muted">{{ r.provincia }}</span>
            </button>
          </li>
        }
      </ul>
    } @else if (q().trim().length > 1 && indice.hasValue()) {
      <p class="ca-muted">No hay municipios con ese nombre.</p>
    } @else if (m() && !municipio()) {
      @if (parteA.error()) {
        <ca-notice kind="aviso"><p>No se pudieron cargar los datos de este municipio. Comprueba la conexión y recarga la página.</p></ca-notice>
      } @else if (parteA.hasValue()) {
        <p role="status">No encontramos ese municipio. Búscalo por su nombre.</p>
      } @else {
        <p role="status">Cargando el municipio…</p>
      }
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
        @if (parteA.error() || medias.error()) {
          <ca-notice kind="aviso"><p>No se pudieron cargar los datos de este municipio. Comprueba la conexión y recarga la página.</p></ca-notice>
        }
        <section class="ca-card" style="margin:1rem 0" aria-labelledby="titulo-comparar">
          <h3 id="titulo-comparar" style="margin-top:0">Comparar con otro municipio</h3>
          @if (otro(); as o) {
            <div class="ca-scroll">
              <table class="ca-table ca-tabla-compacta">
                <caption class="ca-muted" style="text-align:left">
                  Cada cifra lleva su año: el último con dato de cada municipio.
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Dato</th>
                    <th scope="col" class="num">{{ nombres()[0] }}</th>
                    <th scope="col" class="num">{{ nombres()[1] }}</th>
                  </tr>
                </thead>
                <tbody>
                  @for (f of filasComparacion(); track f.nombre) {
                    <tr>
                      <th scope="row">{{ f.nombre }}</th>
                      <td class="num">{{ celda(f.a, f.unidad) }}</td>
                      <td class="num">{{ celda(f.b, f.unidad) }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
            @if (puntosRentaComparada().length) {
              <ca-line-chart
                [title]="'Renta neta media por habitante: ' + nombres()[0] + ' y ' + nombres()[1]"
                unit="Euros por habitante"
                [digits]="0"
                [series]="puntosRentaComparada()"
              />
            }
            <p class="ca-muted">
              Población a 1 de enero; paro registrado en octubre; deuda del ayuntamiento a 31 de diciembre entre la población a 1 de enero siguiente (cálculo
              propio). Un municipio más grande tiene más paro y más deuda en total: compáralos por habitante.
            </p>
            <button type="button" class="ca-button secondary" (click)="quitarComparacion()">Quitar la comparación</button>
          } @else {
            @if (c() && !parteB.hasValue() && !parteB.error()) {
              <p role="status">Cargando el otro municipio…</p>
            }
            <label class="ca-field" style="max-width:32rem">
              <span>Nombre del otro municipio</span>
              <input type="search" autocomplete="off" placeholder="Ej.: Getafe" [value]="q2()" (input)="q2.set($any($event.target).value)" />
            </label>
            @if (resultados2().length) {
              <ul class="ca-grid" style="list-style:none;padding:0;margin-top:.8rem" aria-label="Municipios para comparar">
                @for (r of resultados2(); track r.key) {
                  <li>
                    <button type="button" class="ca-card" style="width:100%;text-align:left;cursor:pointer" (click)="compararCon(r.key)">
                      <strong>{{ r.name }}</strong><br /><span class="ca-muted">{{ r.provincia }}</span>
                    </button>
                  </li>
                }
              </ul>
            } @else if (q2().trim().length > 1) {
              <p class="ca-muted">No hay municipios con ese nombre.</p>
            }
          }
        </section>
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
  /** Municipio con el que se compara (`&c=MU-08019`). */
  readonly c = input<string>();
  private readonly router = inject(Router);
  protected readonly ds = DATASETS;
  protected readonly q = signal('');
  protected readonly q2 = signal('');
  /** Índice ligero para buscar; la ficha de cada municipio se descarga con su provincia. */
  protected readonly indice = resource({ loader: () => fetchDataset<IndiceMunicipios>('municipios/indice', dataBaseUrl()) });
  protected readonly parteA = resource({
    params: () => provinciaDe(this.m()),
    loader: ({ params }) => fetchDataset<ParteProvincia>(`municipios/pr-${params}`, dataBaseUrl()),
  });
  protected readonly parteB = resource({
    params: () => provinciaDe(this.c()),
    loader: ({ params }) => fetchDataset<ParteProvincia>(`municipios/pr-${params}`, dataBaseUrl()),
  });
  protected readonly medias = resource({
    params: () => (this.m() ? true : undefined),
    loader: () => fetchDataset<MediasMunicipales>('municipios/medias', dataBaseUrl()),
  });
  private readonly buscar = (q: string) => {
    const i = this.indice.value();
    return i ? buscarMunicipios(i, q) : [];
  };
  protected readonly resultados = computed(() => this.buscar(this.q()));
  protected readonly resultados2 = computed(() => this.buscar(this.q2()).filter((r) => r.key !== this.m()));
  /** Seis municipios con más población según el último censo: atajos para quien llega sin un municipio en mente. */
  protected readonly masPoblados = computed(() =>
    [...(this.indice.value()?.municipios ?? [])]
      .sort((a, b) => b[3] - a[3])
      .slice(0, 6)
      .map(([cod, name]) => ({ key: `MU-${cod}`, name })),
  );
  protected readonly municipio = computed<FichaMunicipio | undefined>(() => this.parteA.value()?.municipios[this.m() ?? '']);
  protected readonly otro = computed<FichaMunicipio | undefined>(() => this.parteB.value()?.municipios[this.c() ?? '']);
  private readonly codProv = computed(() => provinciaDe(this.m()) ?? '');
  protected readonly provincia = computed(() => this.indice.value()?.provincias[this.codProv()]?.[0] ?? '');
  protected readonly comunidad = computed(() => this.indice.value()?.provincias[this.codProv()]?.[1] ?? '');
  protected readonly pob = computed(() => ultimo(this.municipio()?.population));
  protected readonly puntosPob = computed(() => puntos(this.municipio()?.population));
  protected readonly paroUlt = computed(() => ultimo(this.municipio()?.paro));
  protected readonly paroTexto = computed(() => {
    const v = this.paroUlt()?.[1];
    return v === undefined ? 'Sin dato' : typeof v === 'number' ? formatNumber(v, 0) : 'Menos de 5';
  });
  protected readonly puntosParo = computed(() => puntos(this.municipio()?.paro));
  protected readonly deudaUlt = computed(() => ultimo(this.municipio()?.deuda));
  protected readonly puntosDeuda = computed(() => puntos(this.municipio()?.deuda));
  protected readonly deudaHab = computed(() => {
    const m = this.municipio();
    const d = m && deudaHabitante(m);
    return d ? (d.valor as number) : null;
  });
  protected readonly rentaUlt = computed(() => ultimo(this.municipio()?.renta));
  /** Renta y deuda por habitante del municipio frente a la media de su provincia y de España, en el mismo año (medias precalculadas). */
  protected readonly comparacion = computed(() => {
    const md = this.medias.value();
    if (!md || !this.municipio()) return [];
    const prov = this.codProv();
    const filas: { nombre: string; municipio: number; provincia: number | null; espana: number | null; frase: string }[] = [];
    const r = this.rentaUlt();
    if (r) {
      const provincia = md.renta[prov]?.[r[0]] ?? null;
      const espana = md.renta['ES']?.[r[0]] ?? null;
      filas.push({ nombre: `Renta media (${r[0]})`, municipio: r[1], provincia, espana, frase: this.frase('La renta media', r[1], provincia, espana) });
    }
    const d = this.deudaUlt();
    const h = this.deudaHab();
    if (d && h !== null) {
      const provincia = md.deudaHab[prov]?.[d[0]] ?? null;
      const espana = md.deudaHab['ES']?.[d[0]] ?? null;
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
  protected readonly filasComparacion = computed(() => {
    const a = this.municipio();
    const b = this.otro();
    return a && b ? compararMunicipios(a, b) : [];
  });
  /** Nombres de los dos municipios comparados; si se llaman igual, con su provincia para distinguirlos. */
  protected readonly nombres = computed((): [string, string] => {
    const a = this.municipio()?.name ?? '';
    const b = this.otro()?.name ?? '';
    if (a !== b) return [a, b];
    const prov = (key: string | null | undefined) => this.indice.value()?.provincias[provinciaDe(key ?? undefined) ?? '']?.[0] ?? '';
    return [`${a} (${prov(this.m())})`, `${b} (${prov(this.c())})`];
  });
  protected readonly puntosRentaComparada = computed(() => {
    const a = this.municipio();
    const b = this.otro();
    if (!a?.renta || !b?.renta) return [];
    return [
      { name: this.nombres()[0], kind: 'oficial' as const, points: puntos(a.renta) },
      { name: this.nombres()[1], kind: 'oficial' as const, points: puntos(b.renta) },
    ];
  });
  private frase(que: string, v: number, provincia: number | null, espana: number | null): string {
    const partes = [provincia ? `${comparar(v, provincia)} la media de la provincia` : '', espana ? `${comparar(v, espana)} la de España` : ''].filter(Boolean);
    return partes.length ? `${que} es ${partes.join(' y ')}.` : '';
  }
  protected readonly fuentes = (['territorios', 'paro-municipal', 'renta-municipal', 'deuda-municipal'] as const).flatMap((id) => DATASETS[id].sources);
  protected elegir(key: string): void {
    this.q.set('');
    this.router.navigate([], { queryParams: { m: key, c: null }, queryParamsHandling: 'merge' });
  }
  protected compararCon(key: string): void {
    this.q2.set('');
    this.router.navigate([], { queryParams: { c: key }, queryParamsHandling: 'merge' });
  }
  protected quitarComparacion(): void {
    this.router.navigate([], { queryParams: { c: null }, queryParamsHandling: 'merge' });
  }
  protected celda(x: { valor: number | string; anio: string } | undefined, unidad: 'personas' | 'euros'): string {
    if (!x) return 'Sin dato';
    const v = typeof x.valor === 'string' ? x.valor : unidad === 'euros' ? formatEur(x.valor, 0) : formatNumber(x.valor, 0);
    return `${v} (${x.anio})`;
  }
  protected num = (v: number | undefined) => formatNumber(v, 0);
  protected readonly notaDeuda = computed(() => {
    const h = this.deudaHab();
    return h === null ? '' : formatEur(h, 0) + ' por habitante (cálculo propio)';
  });
  protected eurOr = (v: number | undefined) => (v === undefined ? 'Sin dato' : formatEur(v, 0));
}
