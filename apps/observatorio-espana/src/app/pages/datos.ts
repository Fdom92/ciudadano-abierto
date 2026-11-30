import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CaCheckbox, CaLineChart, CaNotice, CaPageHeader, CaSelect, CaSources, Option } from '@ca/ui';
import { formatDate, formatNumber } from '@ca/utilities';
import { HITOS } from '../core/editorial';
import { GOBIERNOS, ventana } from '../core/gobiernos';
import * as modelo from '../core/modelos';
import { useData } from '../core/use-data';

const FLAGS: Record<string, string> = { p: 'provisional', e: 'estimación', b: 'ruptura de serie', d: 'definición diferente', u: 'poco fiable' };

/** Frase descriptiva de la evolución en el intervalo (ciudadano.js, `interpretation`). Nunca causal. */
export function interpretar(nombre: string, unidad: string, puntos: { label: string; value: number | null }[]): string {
  const v = puntos.filter((p): p is { label: string; value: number } => p.value !== null);
  if (!v.length) return 'No hay observaciones en el intervalo elegido.';
  if (v.length === 1) return `Solo hay un dato en este intervalo: ${formatNumber(v[0].value, 2)} ${unidad} (${v[0].label}).`;
  const a = v[0];
  const b = v[v.length - 1];
  const dir = b.value > a.value ? 'aumentó' : b.value < a.value ? 'disminuyó' : 'se mantuvo';
  return `Entre ${a.label} y ${b.label}, «${nombre}» ${dir}: de ${formatNumber(a.value, 2)} a ${formatNumber(b.value, 2)} ${unidad}. La evolución es descriptiva y no demuestra por sí sola el efecto de una política.`;
}

@Component({
  selector: 'ca-datos',
  imports: [CaPageHeader, CaNotice, CaSelect, CaCheckbox, CaLineChart, CaSources, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Situación de España"
      title="Indicadores históricos"
      intro="Series oficiales de España y, cuando existe, de la UE-27, con su fuente, unidad, notas y marcas de revisión."
    />
    @if (data.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos.</p></ca-notice>
    } @else if (actual(); as s) {
      <div class="ca-grid">
        <ca-select label="Tema" [options]="temas()" [value]="s.topic" (valueChange)="ir({ tema: $event, id: null, desde: null, hasta: null })" />
        <ca-select label="Indicador" [options]="opciones()" [value]="s.id" (valueChange)="ir({ id: $event, desde: null, hasta: null })" />
      </div>
      <section class="ca-card ca-infographic">
        <header class="ca-infographic-head">
          <span class="ca-eyebrow">{{ s.topic }}</span><span class="ca-eyebrow">Último dato · {{ ultimo()?.label }}</span>
        </header>
        <h2 class="ca-infographic-title">{{ s.name }}</h2>
        <div class="ca-hero">
          <div class="ca-hero-value">{{ numOr(ultimo()?.value) }}</div>
          <div>
            <p class="ca-hero-label">{{ s.unit }}</p>
            <span class="ca-tag ca-kind">Dato oficial</span>
          </div>
        </div>
        <div class="ca-grid" style="margin:.4rem 0">
          <ca-select label="Desde" [options]="anios()" [value]="desdeSel()" (valueChange)="ir({ desde: $event })" />
          <ca-select label="Hasta" [options]="anios()" [value]="hastaSel()" (valueChange)="ir({ hasta: $event })" />
          <ca-select label="Escala" [options]="escalas" [value]="escalaSel()" (valueChange)="ir({ escala: $event === 'original' ? null : $event })" />
          <div class="ca-form" style="align-content:end">
            @if (tieneUe()) {
              <ca-checkbox label="Comparar con la UE-27" [value]="ueSel()" (valueChange)="ir({ ue: $event ? null : 'no' })" />
            }
            <ca-checkbox label="Mostrar hitos históricos" [value]="hitosSel()" (valueChange)="ir({ hitos: $event ? 'si' : null })" />
          </div>
        </div>
        @if (base0()) {
          <ca-notice kind="aviso"><p>Para el índice hace falta un primer valor positivo en el intervalo.</p></ca-notice>
        } @else {
          <ca-line-chart
            [title]="s.name"
            [unit]="unidad()"
            [series]="series()"
            [digits]="2"
            [gap]="ueSel()"
            [markers]="hitosSel() ? marcadores : []"
            [footer]="'Fuente: ' + s.sourceLabel + ' · Observatorio España'"
          />
        }
        <div class="ca-notes">
          <h3>Cómo interpretar la gráfica</h3>
          <p style="margin:0">{{ lectura() }}</p>
        </div>
        @if (s.note) {
          <p>{{ s.note }}</p>
        }
        @if (marcas().length) {
          <p class="ca-muted">Marcas de la fuente: {{ marcas().join('; ') }}.</p>
        }
        <ca-sources [sources]="fuentes()" [updated]="s.updated" updatedLabel="Fecha de origen" />
      </section>
      <details class="ca-card" style="margin-top:1rem">
        <summary>Comparar periodos de gobierno</summary>
        <p>
          Años naturales completos dentro de cada presidencia y disponibles en esta serie; se excluyen los años de relevo. La primera y la última observación
          describen el periodo; no estiman el efecto de gobernar.
        </p>
        <div class="ca-scroll">
          <table class="ca-table">
            <thead>
              <tr>
                <th>Presidencia</th>
                <th>Observaciones</th>
                <th class="num">Inicio</th>
                <th class="num">Fin</th>
              </tr>
            </thead>
            <tbody>
              @for (g of gobiernos(); track g.n) {
                <tr>
                  <td>
                    {{ g.n }}<br /><small class="ca-muted">{{ g.fechas }}</small>
                  </td>
                  <td>{{ g.obs }}</td>
                  <td class="num">{{ g.a }}</td>
                  <td class="num">{{ g.b }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        @if (cronologia(); as c) {
          <p>
            <a [href]="c.url" target="_blank" rel="noopener">{{ c.label }}</a>
          </p>
        }
      </details>
      <p>
        <a routerLink="/contraste" [queryParams]="{ tema: s.topic }">Contrastar titulares de {{ s.topic.toLowerCase() }}</a>
      </p>
      <p class="ca-muted">Datos recuperados el {{ fecha(retrieved()) }}. Las series tienen distintas fechas de cierre, periodos y definiciones.</p>
    } @else {
      <p role="status">Cargando indicadores…</p>
    }
  `,
})
export class DatosPage {
  readonly id = input<string>();
  readonly tema = input<string>();
  readonly desde = input<string>();
  readonly hasta = input<string>();
  readonly escala = input<string>();
  readonly ue = input<string>();
  readonly hitos = input<string>();
  private readonly router = inject(Router);
  protected readonly data = useData();
  protected readonly marcadores = HITOS;
  protected readonly escalas: Option<string>[] = [
    { value: 'original', label: 'Unidad original' },
    { value: 'indice', label: 'Índice: primer año = 100' },
  ];
  private readonly all = computed(() => modelo.series(this.data.value()));
  protected readonly temas = computed<Option<string>[]>(() => [...new Set(this.all().map((s) => s.topic))].sort().map((t) => ({ value: t, label: t })));
  protected readonly actual = computed(
    () => this.all().find((s) => s.id === this.id()) ?? this.all().find((s) => s.topic === (this.tema() ?? 'Empleo')) ?? this.all()[0],
  );
  protected readonly opciones = computed<Option<string>[]>(() =>
    this.all()
      .filter((s) => s.topic === this.actual()?.topic)
      .map((s) => ({ value: s.id, label: s.name })),
  );
  protected readonly anios = computed<Option<string>[]>(() =>
    [...new Set((this.actual()?.labels ?? []).map((l) => l.slice(0, 4)))].sort().map((y) => ({ value: y, label: y })),
  );
  protected readonly desdeSel = computed(() => this.desde() ?? this.anios()[0]?.value ?? '');
  protected readonly hastaSel = computed(() => this.hasta() ?? this.anios().at(-1)?.value ?? '');
  protected readonly escalaSel = computed(() => (this.escala() === 'indice' ? 'indice' : 'original'));
  protected readonly tieneUe = computed(() => !!this.actual()?.euValues?.some((v) => v !== null));
  protected readonly ueSel = computed(() => this.tieneUe() && this.ue() !== 'no');
  protected readonly hitosSel = computed(() => this.hitos() === 'si');
  private readonly enRango = (l: string) => l.slice(0, 4) >= this.desdeSel() && l.slice(0, 4) <= this.hastaSel();
  private readonly bruto = computed(() => {
    const s = this.actual();
    if (!s) return { es: [], eu: [] };
    const idx = s.labels.map((l, i) => i).filter((i) => this.enRango(s.labels[i]));
    return {
      es: idx.map((i) => ({ label: s.labels[i], value: s.values[i] ?? null })),
      eu: idx.map((i) => ({ label: s.labels[i], value: s.euValues?.[i] ?? null })),
    };
  });
  protected readonly base0 = computed(() => this.escalaSel() === 'indice' && !((this.bruto().es[0]?.value ?? 0) > 0));
  private readonly indexar = (pts: { label: string; value: number | null }[]) => {
    const b = pts[0]?.value;
    return b && b > 0
      ? pts.map((p) => ({ label: p.label, value: p.value === null ? null : (p.value * 100) / b }))
      : pts.map((p) => ({ label: p.label, value: null }));
  };
  protected readonly unidad = computed(() => (this.escalaSel() === 'indice' ? `Índice ${this.bruto().es[0]?.label ?? ''} = 100` : (this.actual()?.unit ?? '')));
  protected readonly series = computed(() => {
    const f = this.escalaSel() === 'indice' ? this.indexar : (p: { label: string; value: number | null }[]) => p;
    const out = [{ name: 'España', kind: 'oficial' as const, points: f(this.bruto().es) }];
    if (this.ueSel()) out.push({ name: 'UE-27', kind: 'oficial', points: f(this.bruto().eu) });
    return out;
  });
  protected readonly ultimo = computed(() => {
    const s = this.actual();
    if (!s) return null;
    for (let i = s.values.length - 1; i >= 0; i--) if (s.values[i] !== null) return { label: s.labels[i], value: s.values[i] as number };
    return null;
  });
  protected readonly lectura = computed(() => interpretar(this.actual()?.name ?? '', this.actual()?.unit ?? '', this.bruto().es));
  protected readonly marcas = computed(() =>
    Object.entries(this.actual()?.flags ?? {})
      .filter(([y]) => this.enRango(y))
      .map(
        ([y, f]) =>
          `${y}: ${f
            .split('')
            .map((c) => FLAGS[c] ?? c)
            .join(', ')}`,
      ),
  );
  protected readonly fuentes = computed(() => {
    const s = this.actual();
    if (!s) return [];
    const extra = Array.isArray(s.sources) ? (s.sources as { label: string; url: string }[]) : [];
    return [{ label: s.sourceLabel, url: s.sourceUrl }, ...extra];
  });
  protected readonly gobiernos = computed(() => {
    const s = this.actual();
    if (!s) return [];
    return GOBIERNOS.map(([n, ini, fin, y1, y2]) => {
      const v = ventana(s.labels, s.values, y1, y2);
      return {
        n,
        fechas: `${ini} / ${fin}${n === 'Sánchez' ? ' (corte)' : ''}`,
        obs: v.primero && v.ultimo ? `${v.primero.label} — ${v.ultimo.label}` : 'Sin cobertura',
        a: v.primero ? formatNumber(v.primero.value, 2) : 'Sin dato',
        b: v.ultimo ? formatNumber(v.ultimo.value, 2) : 'Sin dato',
      };
    });
  });
  protected readonly cronologia = computed(() => {
    const c = modelo.fuentesContraste(this.data.value())?.['cron'];
    return c ? { label: 'Cronología oficial de los gobiernos', url: c[1] } : null;
  });
  protected readonly retrieved = computed(() => (this.data.value()?.['historico']?.retrieved as string) ?? '');
  protected fecha = formatDate;
  protected numOr = (v: number | undefined) => formatNumber(v, 2);
  protected ir(q: Record<string, string | null>): void {
    this.router.navigate([], { queryParams: q, queryParamsHandling: 'merge' });
  }
}
