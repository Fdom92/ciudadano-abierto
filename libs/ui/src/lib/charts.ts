import { afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { formatNumber, VALUE_KIND_LABEL } from '@ca/utilities';
import { BarItem, barLayout, Box, ChartSeries, endLabels, gapArea, lineLayout, Marker, markerPositions } from './chart-geometry';

const COLORS = ['var(--ca-s1)', 'var(--ca-s2)', 'var(--ca-s3)', 'var(--ca-s4)', 'var(--ca-s5)'];

/**
 * Descarga una gráfica SVG como PNG. Copia los estilos calculados en línea para que el tema y las
 * variables CSS se conserven fuera de la página. Todo ocurre en el navegador.
 */
export function downloadSvgAsPng(svg: SVGSVGElement, filename: string, title: string, footer: string): void {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const src = svg.querySelectorAll<SVGElement>('*');
  clone.querySelectorAll<SVGElement>('*').forEach((el, i) => {
    const cs = getComputedStyle(src[i]);
    el.setAttribute(
      'style',
      `fill:${cs.fill};stroke:${cs.stroke};stroke-width:${cs.strokeWidth};stroke-dasharray:${cs.strokeDasharray};font:${cs.font};opacity:${cs.opacity}`,
    );
  });
  const vb = svg.viewBox.baseVal;
  const w = vb.width || svg.clientWidth;
  const h = vb.height || svg.clientHeight;
  clone.setAttribute('width', String(w));
  clone.setAttribute('height', String(h));
  const data = new XMLSerializer().serializeToString(clone);
  const img = new Image();
  img.onload = () => {
    const scale = 2;
    const head = 40;
    const foot = 28;
    const canvas = document.createElement('canvas');
    canvas.width = w * scale;
    canvas.height = (h + head + foot) * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const page = getComputedStyle(document.documentElement);
    ctx.scale(scale, scale);
    ctx.fillStyle = page.getPropertyValue('--ca-surface') || '#fff';
    ctx.fillRect(0, 0, w, h + head + foot);
    ctx.fillStyle = page.getPropertyValue('--ca-text') || '#000';
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.fillText(title, 12, 26, w - 24);
    ctx.drawImage(img, 0, head, w, h);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = page.getPropertyValue('--ca-muted') || '#555';
    ctx.fillText(footer, 12, head + h + 18, w - 24);
    const a = document.createElement('a');
    a.download = filename;
    a.href = canvas.toDataURL('image/png');
    a.click();
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(data);
}

/** Ancho real del contenedor, para que el texto de las gráficas tenga siempre el mismo tamaño en pantalla. */
function observeWidth(el: HTMLElement, set: (w: number) => void): () => void {
  if (typeof ResizeObserver === 'undefined') return () => undefined;
  const ro = new ResizeObserver((entries) => set(Math.round(entries[0].contentRect.width)));
  ro.observe(el);
  return () => ro.disconnect();
}

/**
 * Líneas comparativas al estilo de una infografía: cada serie se rotula al final de su línea con su último valor,
 * se puede sombrear la brecha entre las dos primeras y marcar hechos fechados neutrales.
 * Los huecos no se rellenan y las series no oficiales se dibujan discontinuas.
 */
@Component({
  selector: 'ca-line-chart',
  host: { style: 'display:block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure class="ca-figure" style="margin:0">
      <svg
        #svg
        class="ca-chart"
        [attr.viewBox]="'0 0 ' + box().width + ' ' + box().height"
        [attr.height]="box().height"
        role="img"
        [attr.aria-label]="title() + '. ' + resumen()"
      >
        @for (t of layout().ticks; track t) {
          <line
            class="grid"
            [attr.x1]="box().left"
            [attr.x2]="box().width - box().right"
            [attr.y1]="layout().y(t)"
            [attr.y2]="layout().y(t)"
            [class.zero]="t === 0"
          />
          <text [attr.x]="box().left - 6" [attr.y]="layout().y(t) + 4" text-anchor="end">{{ fmt(t) }}</text>
        }
        @for (xt of layout().xTicks; track xt.i) {
          <text [attr.x]="layout().x(xt.i)" [attr.y]="box().height - 10" text-anchor="middle">{{ xt.label }}</text>
        }
        @for (m of hitos(); track m.x) {
          <line
            [attr.x1]="m.x"
            [attr.x2]="m.x"
            [attr.y1]="box().top - 4"
            [attr.y2]="box().height - box().bottom"
            stroke="var(--ca-muted)"
            stroke-dasharray="3 3"
          />
          <text [attr.x]="m.textX" [attr.y]="12 + m.row * 13" class="ca-marker">{{ m.text }}</text>
        }
        @if (area()) {
          <path [attr.d]="area()" fill="var(--ca-s1)" fill-opacity="0.12" stroke="none" />
        }
        @for (p of layout().paths; track p.name; let i = $index) {
          <path
            [attr.d]="p.d"
            fill="none"
            [attr.stroke]="color(i)"
            stroke-width="3"
            stroke-linejoin="round"
            [attr.stroke-dasharray]="p.dashed ? '7 5' : null"
          />
          @for (d of p.dots; track d.label) {
            <circle [attr.cx]="d.cx" [attr.cy]="d.cy" [attr.r]="p.dots.length > 40 ? 0 : 3" [attr.fill]="color(i)">
              <title>{{ p.name }} · {{ d.label }}: {{ fmt(d.value) }} {{ unit() }}</title>
            </circle>
          }
        }
        @for (e of etiquetas(); track e.index) {
          <circle [attr.cx]="e.x" [attr.cy]="e.y" r="5" [attr.fill]="color(e.index)" stroke="var(--ca-surface)" stroke-width="2" />
          <text [attr.x]="e.x + 10" [attr.y]="e.ty - 2" class="ca-end-value" [attr.fill]="color(e.index)">{{ fmt(e.value) }}</text>
          <text [attr.x]="e.x + 10" [attr.y]="e.ty + 12" class="ca-end-name">{{ corto(series()[e.index].name) }}</text>
        }
      </svg>
      <figcaption class="ca-muted">
        <ul class="ca-legend" aria-hidden="true">
          @for (p of layout().paths; track p.name; let i = $index) {
            <li><i [style.background]="color(i)" [style.opacity]="p.dashed ? 0.6 : 1"></i>{{ p.name }}{{ p.dashed ? ' (' + kindText(i) + ')' : '' }}</li>
          }
        </ul>
        {{ unit() }}{{ ejeSinCero() ? ' · El eje vertical no empieza en cero.' : '' }}
      </figcaption>
    </figure>
    @if (!compact()) {
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center">
        <button type="button" class="ca-button secondary" (click)="download()">Descargar imagen</button>
        <button type="button" class="ca-button secondary" (click)="csv()">Descargar datos (CSV)</button>
      </p>
    }
    <details [class.ca-sr]="compact()">
      <summary>Ver los valores en una tabla</summary>
      <div class="ca-scroll">
        <table class="ca-table">
          <thead>
            <tr>
              <th>Periodo</th>
              @for (s of series(); track s.name) {
                <th class="num">{{ s.name }}</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of rows(); track row.label) {
              <tr>
                <td>{{ row.label }}</td>
                @for (v of row.values; track $index) {
                  <td class="num">{{ v === null ? 'Sin dato' : fmt(v) }}</td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
    </details>
  `,
})
export class CaLineChart {
  readonly title = input.required<string>();
  readonly series = input.required<ChartSeries[]>();
  readonly unit = input('');
  readonly includeZero = input(false);
  readonly digits = input(1);
  /** Sombrea la diferencia entre las dos primeras series. */
  readonly gap = input(false);
  /** Hechos fechados y neutrales (no implican causalidad). */
  readonly markers = input<Marker[]>([]);
  /** Rotula cada serie al final de su línea. */
  readonly labelEnds = input(true);
  /** Texto de pie para la imagen exportada (fuentes y fecha). */
  readonly footer = input('');
  /** Versión de resumen: sin botones; la tabla queda solo para lectores de pantalla. */
  readonly compact = input(false);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly width = signal(680);
  protected readonly box = computed<Box>(() => {
    const w = Math.max(300, this.width());
    const narrow = w < 520;
    // Margen izquierdo según la etiqueta más larga del eje vertical (12 px ≈ 7 px por carácter).
    const ticks = lineLayout(this.series(), { width: w, height: 320, left: 0, right: 0, top: 0, bottom: 0 }, this.includeZero()).ticks;
    const largo = Math.max(...ticks.map((t) => this.fmt(t).length), 1);
    return {
      width: w,
      height: narrow ? 260 : 320,
      left: Math.max(36, 12 + largo * 7),
      right: this.labelEnds() ? (narrow ? 96 : 150) : 16,
      top: this.markers().length ? 22 + 13 * this.filasHitos() : 16,
      bottom: 30,
    };
  });
  protected readonly layout = computed(() => lineLayout(this.series(), this.box(), this.includeZero(), this.box().width < 520 ? 4 : 8));
  protected readonly etiquetas = computed(() => (this.labelEnds() ? endLabels(this.layout(), this.box(), 30) : []));
  protected readonly area = computed(() => (this.gap() && this.series().length > 1 ? gapArea(this.layout(), this.series()[0], this.series()[1]) : ''));
  /** En pantallas estrechas los textos se apilan: se antepone el año para saber a qué línea corresponde cada uno. */
  private readonly hitosTexto = computed(() => (this.width() < 520 ? this.markers().map((m) => ({ ...m, text: `${m.label} · ${m.text}` })) : this.markers()));
  protected readonly hitos = computed(() => markerPositions(this.layout(), this.hitosTexto(), this.box()));
  /** Filas que ocupan los textos de los hitos (se calcula con el ancho, sin depender del margen superior). */
  private readonly filasHitos = computed(() => {
    const w = this.width();
    const caja = { width: w, height: 320, left: 48, right: this.labelEnds() ? (w < 520 ? 96 : 150) : 16, top: 0, bottom: 0 };
    const l = lineLayout(this.series(), caja, this.includeZero(), w < 520 ? 4 : 8);
    return Math.max(1, ...markerPositions(l, this.hitosTexto(), caja).map((m) => m.row + 1));
  });
  protected readonly ejeSinCero = computed(() => (this.layout().ticks[0] ?? 0) > 0);
  protected readonly rows = computed(() =>
    this.layout().labels.map((label) => ({
      label,
      values: this.series().map((s) => s.points.find((p) => p.label === label)?.value ?? null),
    })),
  );
  /** Texto alternativo: último valor de cada serie. */
  protected readonly resumen = computed(
    () =>
      this.layout()
        .paths.map((p) => {
          const d = p.dots.at(-1);
          return d ? `${p.name}: ${this.fmt(d.value)} en ${d.label}` : '';
        })
        .filter(Boolean)
        .join('; ') + '. La tabla siguiente contiene todos los valores.',
  );
  private readonly svg = viewChild.required<ElementRef<SVGSVGElement>>('svg');
  private readonly destroyRef = inject(DestroyRef);
  constructor() {
    afterNextRender(() => {
      const stop = observeWidth(this.host.nativeElement, (w) => w > 0 && this.width.set(w));
      this.destroyRef.onDestroy(stop);
    });
  }
  protected color = (i: number) => COLORS[i % COLORS.length];
  protected fmt = (v: number) => formatNumber(v, this.digits());
  protected corto = (s: string) => {
    const max = this.box().width < 520 ? 13 : 22;
    return s.length > max ? s.slice(0, max - 1) + '…' : s;
  };
  protected kindText = (i: number) => {
    const k = this.series()[i]?.kind;
    return k ? VALUE_KIND_LABEL[k].toLowerCase() : '';
  };
  protected download(): void {
    downloadSvgAsPng(this.svg().nativeElement, slug(this.title()) + '.png', this.title(), this.footer() || 'Ciudadano Abierto');
  }
  protected csv(): void {
    const head = ['periodo', ...this.series().map((s) => s.name)];
    const lines = [head, ...this.rows().map((r) => [r.label, ...r.values.map((v) => (v === null ? '' : String(v).replace('.', ',')))])];
    const text = '\ufeff' + lines.map((l) => l.map((c) => '"' + String(c).replaceAll('"', '""') + '"').join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    a.download = slug(this.title()) + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 500);
  }
}

/** Barras horizontales con signo (variaciones, repartos). Colores neutros para positivo y negativo. */
@Component({
  selector: 'ca-bar-chart',
  host: { style: 'display:block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      #svg
      class="ca-chart"
      [attr.viewBox]="'0 0 ' + ancho() + ' ' + layout().height"
      [attr.height]="layout().height"
      role="img"
      [attr.aria-label]="title() + '. La tabla siguiente contiene los valores.'"
    >
      @for (b of layout().bars; track b.label) {
        <text x="0" [attr.y]="b.labelY" class="ca-bar-label">
          {{ corto(b.label) }}
          <title>{{ b.label }}</title>
        </text>
        <rect
          [attr.x]="b.x"
          [attr.y]="b.y"
          [attr.width]="b.w"
          [attr.height]="b.h"
          rx="3"
          [attr.fill]="b.negative ? 'var(--ca-s2)' : 'var(--ca-s1)'"
          [attr.fill-opacity]="b.kind && b.kind !== 'oficial' && b.kind !== 'calculo' ? 0.45 : 1"
        />
        <text [attr.x]="b.textX" [attr.y]="b.y + b.h / 2 + 5" [attr.text-anchor]="b.negative ? 'end' : 'start'" class="ca-bar-value">
          {{ fmt(b.value) }}{{ suffix() }}
        </text>
      }
      <line class="zero" [attr.x1]="layout().zero" [attr.x2]="layout().zero" y1="0" [attr.y2]="layout().height" />
    </svg>
    <p class="ca-muted">{{ unit() }}</p>
    @if (!compact()) {
      <p><button type="button" class="ca-button secondary" (click)="download()">Descargar imagen</button></p>
    }
    <details [class.ca-sr]="compact()">
      <summary>Ver los valores en una tabla</summary>
      <table class="ca-table">
        <thead>
          <tr>
            <th>Concepto</th>
            <th class="num">Valor</th>
          </tr>
        </thead>
        <tbody>
          @for (b of items(); track b.label) {
            <tr>
              <td>{{ b.label }}</td>
              <td class="num">{{ fmt(b.value) }}</td>
            </tr>
          }
        </tbody>
      </table>
    </details>
  `,
})
export class CaBarChart {
  readonly title = input.required<string>();
  readonly items = input.required<BarItem[]>();
  readonly unit = input('');
  readonly digits = input(1);
  readonly footer = input('');
  /** Texto tras cada valor, p. ej. « %» o « €». */
  readonly suffix = input('');
  readonly compact = input(false);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly ancho = signal(720);
  /** Ancho de la columna de nombres: el del nombre más largo (≈ 7,2 px por carácter), entre 120 px y el 40 % del gráfico. */
  private readonly etiqueta = computed(() => {
    const largo = Math.max(0, ...this.items().map((i) => i.label.length)) * 7.2 + 12;
    return this.ancho() < 520 ? 120 : Math.round(Math.min(this.ancho() * 0.4, Math.max(120, largo)));
  });
  /** En pantallas estrechas, si algún nombre no cabe al lado, los nombres van encima de las barras. */
  private readonly apilado = computed(() => this.ancho() < 520 && this.items().some((i) => i.label.length > Math.floor(this.etiqueta() / 7.2)));
  protected readonly layout = computed(() => barLayout(this.items(), this.ancho(), this.etiqueta(), 34, this.apilado()));
  private readonly svg = viewChild.required<ElementRef<SVGSVGElement>>('svg');
  constructor() {
    afterNextRender(() => {
      const stop = observeWidth(this.host.nativeElement, (w) => w > 0 && this.ancho.set(Math.max(300, w)));
      this.destroyRef.onDestroy(stop);
    });
  }
  protected corto = (t: string) => {
    const max = Math.floor((this.apilado() ? this.ancho() : this.etiqueta()) / 7.2);
    return t.length > max ? t.slice(0, max - 1) + '…' : t;
  };
  protected fmt = (v: number) => formatNumber(v, this.digits());
  protected download(): void {
    downloadSvgAsPng(this.svg().nativeElement, slug(this.title()) + '.png', this.title(), this.footer() || 'Ciudadano Abierto');
  }
}

function slug(s: string): string {
  return (
    s
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'grafica'
  );
}
