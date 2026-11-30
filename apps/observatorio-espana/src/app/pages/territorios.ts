import { ChangeDetectionStrategy, Component, computed, effect, ElementRef, inject, input, linkedSignal, resource } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CaLineChart, CaNotice, CaPageHeader, CaSelect, Option } from '@ca/ui';
import { fold, formatNumber } from '@ca/utilities';
import { ObservatorioStore } from '../core/data';
import { ObsQuestions } from '../core/questions';
import { statusClass } from '../core/refs';
import * as modelo from '../core/modelos';
import { useData } from '../core/use-data';

interface Territorio {
  key: string;
  name: string;
  parent: string;
  level: string;
  population: Record<string, number>;
}
interface Medida {
  key: string;
  name: string;
  unit: string;
  note: string;
  source: string;
  values: Record<string, Record<string, number>>;
}
interface Coleccion {
  territorios: Territorio[];
  deuda: { sources: Record<string, string>; values: Record<string, Record<string, number>> };
  paro: { sources: Record<string, string>; values: Record<string, Record<string, number | string>> };
  renta: Record<string, Record<string, number>>;
  madrid: Medida[];
  mapa: Record<string, { name: string; path: string }>;
}

/** Territorios con compromisos auditados (politicas.js, `territoryNames`). */
const NOMBRES_COMPROMISOS: Record<string, string> = {
  'MU-28148': 'Torrejón de Ardoz · Municipio',
  'MU-08019': 'Barcelona · Municipio',
  ES: 'España · Estado',
  'PR-28': 'Madrid · Provincia',
  'CA-13': 'Comunidad de Madrid',
  'CA-07': 'Castilla y León',
};

/** Busca por nombre, nivel o código INE (politicas.js). Sin texto, propone los ejemplos de la V10. */
export function buscarTerritorios(lista: Territorio[], q: string): Territorio[] {
  const s = fold(q).trim();
  if (!s) return ['ES', 'CA-13', 'PR-28', 'MU-28148'].map((k) => lista.find((t) => t.key === k)).filter((t): t is Territorio => !!t);
  return lista.filter((t) => fold(`${t.name} · ${t.level} · ${t.key}`).includes(s));
}

const puntos = (o: Record<string, number | string> | undefined) =>
  Object.entries(o ?? {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, v]) => ({ label, value: typeof v === 'number' ? v : null }));

@Component({
  selector: 'ca-territorios',
  imports: [CaPageHeader, CaNotice, CaSelect, CaLineChart, RouterLink, ObsQuestions],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Tu territorio"
      title="¿Cómo está mi comunidad o mi municipio?"
      intro="Población, deuda municipal, paro registrado, renta e indicadores autonómicos de cualquier territorio, con su fuente."
    />
    <ca-obs-questions section="territorios" />
    @if (datos.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos territoriales.</p></ca-notice>
    } @else if (datos.value(); as d) {
      @if (item(); as it) {
        <section class="ca-card">
          <h2 style="margin-top:0">Selecciona tu territorio</h2>
          <p class="ca-muted">Pulsa una provincia o elige comunidad, provincia y municipio. Canarias, Ceuta y Melilla aparecen desplazadas.</p>
          <div class="ca-split">
            <svg viewBox="0 0 650 540" class="ca-map" role="group" aria-label="Mapa de provincias españolas">
              @for (p of provinciasMapa(); track p.key) {
                <a [routerLink]="[]" [queryParams]="{ id: p.key }" [attr.aria-label]="p.name">
                  <path [attr.d]="p.path" fill-rule="evenodd" [class.activa]="p.activa">
                    <title>{{ p.name }}</title>
                  </path>
                </a>
              }
              <text x="18" y="525">Canarias</text>
              <text x="268" y="525">Ceuta y Melilla</text>
            </svg>
            <div class="ca-form">
              <ca-select label="Comunidad autónoma" [options]="comunidades()" [value]="ca()?.key ?? 'ES'" (valueChange)="ir($event)" />
              <ca-select label="Provincia" [options]="provincias()" [value]="provincia()?.key ?? ''" (valueChange)="ir($event || ca()?.key || 'ES')" />
              <ca-select
                label="Municipio"
                [options]="municipios()"
                [value]="it.key.startsWith('MU-') ? it.key : ''"
                (valueChange)="ir($event || provincia()?.key || 'ES')"
              />
              <label class="ca-field"
                ><span>O busca por nombre o código INE</span>
                <input type="search" placeholder="Ej.: Torrejón, Barcelona o 28148" [value]="consulta()" (input)="consulta.set($any($event.target).value)"
              /></label>
              <p class="ca-sources-row">
                @for (t of encontrados().slice(0, 30); track t.key) {
                  <a [routerLink]="[]" [queryParams]="{ id: t.key }">{{ t.name }} · {{ t.level }}</a>
                }
              </p>
              @if (consulta().trim()) {
                <p class="ca-muted">{{ encontrados().length }} coincidencias. Se muestran hasta 30.</p>
              }
            </div>
          </div>
          <p class="ca-muted">
            <a href="https://mapas.fomento.gob.es/arcgis/rest/services/SIU/ENTIDADES_TERRITORIALES_EGRN/MapServer/2" target="_blank" rel="noopener"
              >Fuente cartográfica · EGRN / SIU</a
            >
          </p>
        </section>

        <section class="ca-card ca-infographic" style="margin-top:1rem">
          <header class="ca-infographic-head">
            <span class="ca-eyebrow">
              @for (h of jerarquia(); track h.key; let last = $last) {
                <a [routerLink]="[]" [queryParams]="{ id: h.key }">{{ h.name }}</a>{{ last ? '' : ' / ' }}
              }
            </span>
            <span class="ca-eyebrow">{{ it.level }} · {{ it.key }}</span>
          </header>
          <h2 class="ca-infographic-title">{{ it.name }}</h2>
          <div class="ca-hero">
            <div class="ca-hero-value">{{ n(it.population[ultimoAnio()], 0) }}</div>
            <div>
              <p class="ca-hero-label">residentes a 1 de enero de {{ ultimoAnio() }}</p>
              <span class="ca-tag ca-kind">Dato oficial</span>
            </div>
          </div>
          <details>
            <summary>Ver evolución de la población y fuente</summary>
            <ca-line-chart
              [title]="'Población de ' + it.name"
              unit="Personas a 1 de enero"
              [digits]="0"
              [series]="[{ name: 'Población', kind: 'oficial', points: puntos(it.population) }]"
            />
            <p class="ca-muted">
              Faltan observaciones para algunos municipios de creación reciente. Las fronteras administrativas y las competencias de gobierno requieren
              comprobación por separado.
              <a href="https://www.ine.es/dynt3/inebase/es/index.htm?padre=11555" target="_blank" rel="noopener">INE · Censo anual por territorio</a>
            </p>
          </details>
        </section>

        <div class="ca-grid" style="margin-top:1rem;grid-template-columns:repeat(auto-fit,minmax(320px,1fr))">
          @if (renta(); as r) {
            <section class="ca-card" id="ver-renta">
              <h3>Renta neta por habitante · {{ r.at(-1)?.label }}</h3>
              <div class="ca-metric">{{ n(r.at(-1)?.value, 0) }} €</div>
              <p class="ca-muted">Media anual municipal, después de impuestos y transferencias según el Atlas del INE.</p>
              <details [open]="ver() === 'renta'">
                <summary>Ver evolución y fuente</summary>
                <ca-line-chart
                  title="Renta neta media por habitante"
                  unit="Euros al año"
                  [digits]="0"
                  [series]="[{ name: it.name, kind: 'oficial', points: r }]"
                />
                <a href="https://www.ine.es/experimental/atlas/experimental_atlas.htm" target="_blank" rel="noopener">INE · Atlas de distribución de renta</a>
              </details>
            </section>
          }
          @if (deuda(); as de) {
            <section class="ca-card" id="ver-deuda">
              <h3>
                {{ it.key.startsWith('MU-') ? 'Deuda viva del ayuntamiento' : 'Deuda viva de los ayuntamientos del territorio' }} · 31/12/{{ de.ultimo.label }}
              </h3>
              <div class="ca-metric">{{ n(de.ultimo.value / 1e6, 2) }} M€</div>
              <p>{{ de.porHabitante === null ? 'Sin dato por residente' : n(de.porHabitante, 2) + ' € por residente' }}</p>
              <p class="ca-muted">
                {{
                  it.key.startsWith('MU-')
                    ? 'Saldo nominal de deuda financiera municipal a 31 de diciembre.'
                    : 'Suma de las deudas financieras municipales a 31 de diciembre. La deuda propia de las diputaciones y de los gobiernos autonómicos se contabiliza por separado.'
                }}{{ it.key === 'ES' ? ' El total nacional incorpora las diferencias de conciliación publicadas por Hacienda.' : '' }}
              </p>
              <details [open]="ver() === 'deuda'">
                <summary>Evolución, denominador y fuentes</summary>
                <ca-line-chart
                  title="Deuda viva"
                  unit="Millones de euros nominales"
                  [digits]="2"
                  [includeZero]="true"
                  [series]="[{ name: it.name, kind: 'oficial', points: de.serie }]"
                />
                <p>
                  Para el cálculo por habitante se divide el saldo del 31 de diciembre entre la población censada al 1 de enero siguiente. Los importes son
                  nominales.
                </p>
                <p class="ca-sources-row">
                  @for (s of fuentesDeuda(); track s[0]) {
                    <a [href]="s[1]" target="_blank" rel="noopener">Hacienda · {{ s[0] }}</a>
                  }
                </p>
              </details>
            </section>
          }
          @if (paro(); as pa) {
            <section class="ca-card" id="ver-paro">
              <h3>Personas inscritas en el paro · octubre de {{ pa.ultimo[0] }}</h3>
              <div class="ca-metric">{{ paroTexto(pa.ultimo[1]) }}</div>
              <p class="ca-muted">Paro registrado al cierre del mes, según el SEPE.</p>
              <details [open]="ver() === 'paro'">
                <summary>Comparar los meses de octubre</summary>
                <ca-line-chart
                  title="Paro registrado en octubre"
                  unit="Personas · los huecos son recuentos menores de 5"
                  [digits]="0"
                  [includeZero]="true"
                  [series]="[{ name: it.name, kind: 'oficial', points: pa.serie }]"
                />
                <p>
                  Comparación interanual del mismo mes. El SEPE agrupa algunos recuentos pequeños bajo «menos de 5»; la gráfica solo muestra cantidades exactas.
                </p>
                <p class="ca-sources-row">
                  @for (s of fuentesParo(); track s[0]) {
                    <a [href]="s[1]" target="_blank" rel="noopener">SEPE · {{ s[0] }}</a>
                  }
                </p>
              </details>
            </section>
          }
          @for (m of madrid(); track m.key) {
            <section class="ca-card">
              <h3>{{ m.name }} · {{ m.ultimo?.label }}</h3>
              <div class="ca-metric">{{ n(m.ultimo?.value, 2) }}</div>
              <p class="ca-muted">{{ m.unit }}</p>
              @if (m.compara) {
                <p>
                  Comunidad de Madrid, mismo año: <strong>{{ n(m.regionalUltimo, 2) }}</strong>
                </p>
              }
              <details>
                <summary>Serie histórica y fuente</summary>
                <p>{{ m.note }}</p>
                <ca-line-chart [title]="m.name" [unit]="m.unit" [digits]="2" [series]="m.series" [gap]="m.compara" />
                <a [href]="m.source" target="_blank" rel="noopener">Instituto de Estadística de la Comunidad de Madrid</a>
              </details>
            </section>
          }
        </div>

        <h2 id="ver-compromisos">Políticas documentadas en este ámbito</h2>
        @for (c of compromisos(); track c.title) {
          <article class="ca-card" style="margin-bottom:.6rem">
            <p>
              <span [class]="cls(c.status)">{{ c.status }}</span> <span class="ca-muted">{{ c.territory }} · {{ c.party }}</span>
            </p>
            <h3>{{ c.title }}</h3>
            <p>{{ c.result }}</p>
            <details>
              <summary>Objetivo, plazo y pruebas fechadas</summary>
              <p><strong>Origen.</strong> {{ c.origin }}<br /><strong>Objetivo.</strong> {{ c.target }}<br /><strong>Plazo.</strong> {{ c.deadline }}</p>
              <ol>
                @for (h of c.milestones; track $index) {
                  <li>
                    <time>{{ h.date }}</time> · {{ h.text }} <a [href]="h.url" target="_blank" rel="noopener">Documento</a>
                  </li>
                }
              </ol>
            </details>
          </article>
        } @empty {
          <p class="ca-muted">Hay cobertura censal. Todavía no se han auditado políticas específicas de este territorio.</p>
        }
        @if (ver() && sinDato()) {
          <ca-notice
            ><p>No hay datos de este indicador para {{ it.name }}. Selecciona otro territorio para consultar la cobertura disponible.</p></ca-notice
          >
        }
        <p class="ca-muted">
          Para la ficha municipal completa también puedes usar el <a [href]="'../observatorio-municipal/#/?m=' + it.key">Observatorio Municipal</a>.
        </p>
      }
    } @else {
      <p role="status">Cargando el directorio territorial…</p>
    }
  `,
})
export class TerritoriosPage {
  readonly id = input<string>();
  /** Pregunta contextual de la V10: deuda, paro, renta o compromisos. */
  readonly ver = input<string>();
  private readonly store = inject(ObservatorioStore);
  private readonly router = inject(Router);
  private readonly host = inject(ElementRef<HTMLElement>);
  protected readonly base = useData();
  protected readonly datos = resource({
    loader: async (): Promise<Coleccion> => {
      const [territorios, deuda, paro, renta, madrid, mapa] = await Promise.all([
        this.store.load<Territorio[]>('territorios'),
        this.store.load<Coleccion['deuda']>('deuda-municipal'),
        this.store.load<Coleccion['paro']>('paro-municipal'),
        this.store.load<Coleccion['renta']>('renta-municipal'),
        this.store.load<Medida[]>('indicadores-madrid'),
        this.store.load<Coleccion['mapa']>('mapa-provincias'),
      ]);
      return { territorios, deuda, paro, renta, madrid, mapa };
    },
  });
  private readonly porClave = computed(() => new Map((this.datos.value()?.territorios ?? []).map((t) => [t.key, t])));
  protected readonly item = computed(() => this.porClave().get(this.id() ?? 'ES') ?? this.porClave().get('ES'));
  protected readonly jerarquia = computed(() => {
    const out: Territorio[] = [];
    for (let x = this.item(); x; x = this.porClave().get(x.parent)) out.unshift(x);
    return out;
  });
  protected readonly ca = computed(() => this.jerarquia().find((x) => x.key.startsWith('CA-')));
  protected readonly provincia = computed(() => this.jerarquia().find((x) => x.key.startsWith('PR-')));
  private readonly todos = computed(() => this.datos.value()?.territorios ?? []);
  protected readonly comunidades = computed<Option<string>[]>(() => [
    { value: 'ES', label: 'Toda España' },
    ...this.todos()
      .filter((t) => t.key.startsWith('CA-'))
      .map((t) => ({ value: t.key, label: t.name })),
  ]);
  protected readonly provincias = computed<Option<string>[]>(() => [
    { value: '', label: 'Seleccionar provincia' },
    ...this.todos()
      .filter((t) => t.key.startsWith('PR-') && (!this.ca() || t.parent === this.ca()?.key))
      .map((t) => ({ value: t.key, label: t.name })),
  ]);
  protected readonly municipios = computed<Option<string>[]>(() => [
    { value: '', label: 'Seleccionar municipio' },
    ...(this.provincia()
      ? this.todos()
          .filter((t) => t.parent === this.provincia()?.key && t.key.startsWith('MU-'))
          .map((t) => ({ value: t.key, label: t.name }))
      : []),
  ]);
  /** Texto de búsqueda; puede venir de la portada (`?q=`). */
  readonly q = input<string>();
  protected readonly consulta = linkedSignal(() => this.q() ?? '');
  protected readonly encontrados = computed(() => buscarTerritorios(this.todos(), this.consulta()));
  protected readonly provinciasMapa = computed(() =>
    Object.entries(this.datos.value()?.mapa ?? {}).flatMap(([code, f]) => {
      const key = 'PR-' + code;
      const region = this.porClave().get(key);
      return region ? [{ key, name: region.name, path: f.path, activa: key === this.provincia()?.key || region.parent === this.ca()?.key }] : [];
    }),
  );
  protected readonly ultimoAnio = computed(
    () =>
      Object.keys(this.item()?.population ?? {})
        .sort()
        .at(-1) ?? '',
  );
  protected readonly renta = computed(() => {
    const r = this.datos.value()?.renta[(this.item()?.key ?? '').replace(/^MU-/, '')];
    return r ? puntos(r) : null;
  });
  protected readonly deuda = computed(() => {
    const it = this.item();
    const v = it ? this.datos.value()?.deuda.values[it.key] : undefined;
    if (!it || !v) return null;
    const serie = puntos(v);
    const ultimo = serie.filter((p) => p.value !== null).at(-1) as { label: string; value: number } | undefined;
    if (!ultimo) return null;
    const pob = it.population[String(Number(ultimo.label) + 1)];
    return {
      serie: serie.map((p) => ({ label: p.label, value: p.value === null ? null : p.value / 1e6 })),
      ultimo,
      porHabitante: pob > 0 ? ultimo.value / pob : null,
    };
  });
  protected readonly fuentesDeuda = computed(() => Object.entries(this.datos.value()?.deuda.sources ?? {}));
  protected readonly paro = computed(() => {
    const v = this.datos.value()?.paro.values[this.item()?.key ?? ''];
    if (!v) return null;
    const entries = Object.entries(v).sort(([a], [b]) => a.localeCompare(b));
    return { ultimo: entries[entries.length - 1], serie: puntos(v) };
  });
  protected readonly fuentesParo = computed(() => Object.entries(this.datos.value()?.paro.sources ?? {}));
  protected readonly madrid = computed(() => {
    const it = this.item();
    if (!it) return [];
    return (this.datos.value()?.madrid ?? []).flatMap((m) => {
      const serie = m.values[it.key];
      if (!serie) return [];
      const regional = m.values['CA-13'] ?? {};
      const compara = it.key.startsWith('MU-');
      const pts = puntos(serie);
      const ultimo = pts.filter((p) => p.value !== null).at(-1);
      return [
        {
          ...m,
          compara,
          ultimo,
          regionalUltimo: ultimo ? regional[ultimo.label] : undefined,
          series: [
            { name: it.name, kind: 'oficial' as const, points: pts },
            ...(compara ? [{ name: 'Comunidad de Madrid', kind: 'oficial' as const, points: puntos(regional) }] : []),
          ],
        },
      ];
    });
  });
  protected readonly compromisos = computed(() => {
    const nombre = NOMBRES_COMPROMISOS[this.item()?.key ?? ''];
    return modelo.compromisos(this.base.value()).filter((r) => nombre && r.territory === nombre);
  });
  protected readonly sinDato = computed(() => {
    const v = this.ver();
    return (
      (v === 'deuda' && !this.deuda()) ||
      (v === 'paro' && !this.paro()) ||
      (v === 'renta' && !this.renta()) ||
      (v === 'compromisos' && !this.compromisos().length)
    );
  });
  constructor() {
    effect(() => {
      const v = this.ver();
      if (v && this.datos.hasValue())
        setTimeout(() => (this.host.nativeElement as HTMLElement).querySelector('#ver-' + v)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    });
  }
  protected puntos = puntos;
  protected cls = statusClass;
  protected n = (v: number | undefined | null, d: number) => formatNumber(v ?? NaN, d);
  protected paroTexto = (v: number | string) => (typeof v === 'number' ? formatNumber(v, 0) : 'Menos de 5');
  protected ir(id: string): void {
    this.router.navigate([], { queryParams: { id, ver: this.ver() ?? null } });
  }
}
