import { ChangeDetectionStrategy, Component, computed, ElementRef, input, viewChild } from '@angular/core';
import { formatNumber } from '@ca/utilities';
import { BarItem, barLayout, ChartSeries, DEFAULT_BOX, lineLayout } from './chart-geometry';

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
    el.setAttribute('style', `fill:${cs.fill};stroke:${cs.stroke};stroke-width:${cs.strokeWidth};stroke-dasharray:${cs.strokeDasharray};font:${cs.font};opacity:${cs.opacity}`);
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

/** Líneas comparativas. Los huecos no se rellenan y las series no oficiales se dibujan discontinuas. */
@Component({
  selector: 'ca-line-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure class="ca-figure" style="margin:0">
      <ul class="ca-legend">
        @for (p of layout().paths; track p.name; let i = $index) {
          <li><i [style.background]="color(i)" [style.opacity]="p.dashed ? 0.6 : 1"></i>{{ p.name }}{{ p.dashed ? ' (no oficial)' : '' }}</li>
        }
      </ul>
      <svg #svg class="ca-chart" [attr.viewBox]="'0 0 ' + box.width + ' ' + box.height" role="img" [attr.aria-label]="title() + '. La tabla siguiente contiene los valores.'">
        @for (t of layout().ticks; track t) {
          <line class="grid" [attr.x1]="box.left" [attr.x2]="box.width - box.right" [attr.y1]="layout().y(t)" [attr.y2]="layout().y(t)" [class.zero]="t === 0" />
          <text [attr.x]="box.left - 6" [attr.y]="layout().y(t) + 4" text-anchor="end">{{ fmt(t) }}</text>
        }
        @for (xt of layout().xTicks; track xt.i) {
          <text [attr.x]="layout().x(xt.i)" [attr.y]="box.height - 12" text-anchor="middle">{{ xt.label }}</text>
        }
        @for (p of layout().paths; track p.name; let i = $index) {
          <path [attr.d]="p.d" fill="none" [attr.stroke]="color(i)" stroke-width="2.5" [attr.stroke-dasharray]="p.dashed ? '6 4' : null" />
          @for (d of p.dots; track d.label) {
            <circle [attr.cx]="d.cx" [attr.cy]="d.cy" r="2.6" [attr.fill]="color(i)"><title>{{ p.name }} · {{ d.label }}: {{ fmt(d.value) }} {{ unit() }}</title></circle>
          }
        }
      </svg>
      <figcaption class="ca-muted">{{ unit() }}{{ ejeSinCero() ? ' · El eje vertical no empieza en cero.' : '' }}</figcaption>
    </figure>
    <p><button type="button" class="ca-button secondary" (click)="download()">Descargar imagen</button></p>
    <details>
      <summary>Ver los valores en una tabla</summary>
      <div class="ca-scroll">
        <table class="ca-table">
          <thead><tr><th>Periodo</th>@for (s of series(); track s.name) {<th class="num">{{ s.name }}</th>}</tr></thead>
          <tbody>
            @for (row of rows(); track row.label) {
              <tr><td>{{ row.label }}</td>@for (v of row.values; track $index) {<td class="num">{{ v === null ? 'Sin dato' : fmt(v) }}</td>}</tr>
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
  /** Texto de pie para la imagen exportada (fuentes y fecha). */
  readonly footer = input('');
  protected readonly box = DEFAULT_BOX;
  protected readonly layout = computed(() => lineLayout(this.series(), this.box, this.includeZero()));
  protected readonly ejeSinCero = computed(() => (this.layout().ticks[0] ?? 0) > 0);
  protected readonly rows = computed(() =>
    this.layout().labels.map((label) => ({
      label,
      values: this.series().map((s) => s.points.find((p) => p.label === label)?.value ?? null),
    })),
  );
  private readonly svg = viewChild.required<ElementRef<SVGSVGElement>>('svg');
  protected color = (i: number) => COLORS[i % COLORS.length];
  protected fmt = (v: number) => formatNumber(v, this.digits());
  protected download(): void {
    downloadSvgAsPng(this.svg().nativeElement, slug(this.title()) + '.png', this.title(), this.footer() || 'Ciudadano Abierto');
  }
}

/** Barras horizontales con signo (variaciones, repartos). Colores neutros para positivo y negativo. */
@Component({
  selector: 'ca-bar-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg #svg class="ca-chart" [attr.viewBox]="'0 0 720 ' + layout().height" role="img" [attr.aria-label]="title() + '. La tabla siguiente contiene los valores.'">
      @for (b of layout().bars; track b.label) {
        <text x="0" [attr.y]="b.y + b.h / 2 + 4">{{ b.label }}</text>
        <rect [attr.x]="b.x" [attr.y]="b.y" [attr.width]="b.w" [attr.height]="b.h" rx="3"
          [attr.fill]="b.negative ? 'var(--ca-s2)' : 'var(--ca-s1)'" [attr.fill-opacity]="b.kind && b.kind !== 'oficial' && b.kind !== 'calculo' ? 0.45 : 1" />
        <text [attr.x]="b.textX" [attr.y]="b.y + b.h / 2 + 4" [attr.text-anchor]="b.negative ? 'end' : 'start'">{{ fmt(b.value) }}</text>
      }
      <line class="zero" [attr.x1]="layout().zero" [attr.x2]="layout().zero" y1="0" [attr.y2]="layout().height" />
    </svg>
    <p class="ca-muted">{{ unit() }}</p>
    <p><button type="button" class="ca-button secondary" (click)="download()">Descargar imagen</button></p>
    <details>
      <summary>Ver los valores en una tabla</summary>
      <table class="ca-table">
        <thead><tr><th>Concepto</th><th class="num">Valor</th></tr></thead>
        <tbody>
          @for (b of items(); track b.label) {
            <tr><td>{{ b.label }}</td><td class="num">{{ fmt(b.value) }}</td></tr>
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
  protected readonly layout = computed(() => barLayout(this.items()));
  private readonly svg = viewChild.required<ElementRef<SVGSVGElement>>('svg');
  protected fmt = (v: number) => formatNumber(v, this.digits());
  protected download(): void {
    downloadSvgAsPng(this.svg().nativeElement, slug(this.title()) + '.png', this.title(), this.footer() || 'Ciudadano Abierto');
  }
}

function slug(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'grafica';
}
