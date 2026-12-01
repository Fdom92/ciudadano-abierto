import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { CaEdicion, CaNumber, CaSelect, Option } from '@ca/ui';
import { formatNumber } from '@ca/utilities';
import { Serie } from './data';

export interface Paga {
  anio: number;
  bruto: number;
  irpf: number;
  ss: number;
}

/** Cambio real del neto entre dos años con el IPCA medio anual (ciudadano.js, `bindSalary`). */
export function cambioReal(a: Paga, b: Paga, inflacion: Record<string, number | null>): { real: number; factor: number; netos: [number, number] } | string {
  if ([a, b].some((p) => [p.bruto, p.irpf, p.ss].some((x) => !Number.isFinite(x) || x < 0) || p.bruto <= p.irpf + p.ss) || b.anio <= a.anio)
    return 'Introduce seis importes válidos y dos años en orden cronológico.';
  let f = 1;
  for (let y = a.anio + 1; y <= b.anio; y++) {
    const x = inflacion[String(y)];
    if (typeof x !== 'number') return 'Faltan datos de inflación.';
    f *= 1 + x / 100;
  }
  const n: [number, number] = [a.bruto - a.irpf - a.ss, b.bruto - b.irpf - b.ss];
  return { real: (n[1] / f / n[0] - 1) * 100, factor: f, netos: n };
}

@Component({
  selector: 'ca-bolsillo',
  imports: [CaNumber, CaSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CaEdicion],
  template: `
    <section class="ca-card" id="bolsillo">
      <h2 style="margin-top:0">¿Cuánto ha cambiado mi sueldo de verdad?</h2>
      <p>Introduce el bruto, el IRPF y las cotizaciones anuales reales de ambos años (están en tu certificado de retenciones). No se guardan los datos.</p>
      <div class="ca-grid">
        @for (p of [a, b]; track $index; let i = $index) {
          <fieldset class="ca-form" style="border:1px solid var(--ca-border);border-radius:10px;padding:.8rem">
            <legend>{{ i === 0 ? 'Año de partida' : 'Año de comparación' }}</legend>
            <ca-select label="Año" [options]="anios()" [value]="p().anio" (valueChange)="set(p, 'anio', $event)" />
            <ca-number label="Bruto anual" unit="€" [min]="0" [value]="p().bruto" (valueChange)="set(p, 'bruto', $event)" />
            <ca-number label="IRPF anual" unit="€" [min]="0" [value]="p().irpf" (valueChange)="set(p, 'irpf', $event)" />
            <ca-number label="Cotizaciones del trabajador" unit="€" [min]="0" [value]="p().ss" (valueChange)="set(p, 'ss', $event)" />
          </fieldset>
        }
      </div>
      <div [class.ca-tool-pendiente]="edicion.pendiente()" [attr.aria-live]="edicion.escribiendo() ? 'off' : 'polite'">
        @if (r(); as x) {
          @if (typeof x === 'string') {
            <p>{{ x }}</p>
          } @else {
            <div class="ca-hero">
              <div class="ca-hero-value">{{ x.real > 0 ? '+' : '' }}{{ n(x.real, 1) }} %</div>
              <div>
                <p class="ca-hero-label">Cambio real de tu salario neto entre {{ a().anio }} y {{ b().anio }}</p>
                <span class="ca-tag ca-kind">Cálculo propio reproducible</span>
              </div>
            </div>
            <table class="ca-table">
              <thead>
                <tr>
                  <th>Concepto</th>
                  <th class="num">{{ a().anio }}</th>
                  <th class="num">{{ b().anio }}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Bruto</td>
                  <td class="num">{{ n(a().bruto) }}</td>
                  <td class="num">{{ n(b().bruto) }}</td>
                </tr>
                <tr>
                  <td>IRPF</td>
                  <td class="num">{{ n(a().irpf) }}</td>
                  <td class="num">{{ n(b().irpf) }}</td>
                </tr>
                <tr>
                  <td>Cotizaciones</td>
                  <td class="num">{{ n(a().ss) }}</td>
                  <td class="num">{{ n(b().ss) }}</td>
                </tr>
                <tr>
                  <td>Neto</td>
                  <td class="num">{{ n(x.netos[0]) }}</td>
                  <td class="num">{{ n(x.netos[1]) }}</td>
                </tr>
                <tr>
                  <td>Neto a precios de {{ a().anio }}</td>
                  <td class="num">{{ n(x.netos[0]) }}</td>
                  <td class="num">{{ n(x.netos[1] / x.factor) }}</td>
                </tr>
              </tbody>
            </table>
            <p>
              Inflación acumulada: {{ n((x.factor - 1) * 100, 1) }} %.
              @if (ipca(); as s) {
                <a [href]="s.sourceUrl" target="_blank" rel="noopener">Eurostat · IPCA</a>
              }
            </p>
          }
        }
      </div>
      <details>
        <summary>Cómo calculamos el resultado</summary>
        <p>Neto = bruto − IRPF − cotizaciones. Ajuste real con el IPCA medio anual acumulado; no incluye IVA, otros impuestos ni transferencias.</p>
      </details>
    </section>
  `,
})
export class Bolsillo {
  /** Estado de edición de los campos: sin anunciar en cada tecla ni dar por bueno un dato a medias. */
  protected readonly edicion = inject(CaEdicion);
  readonly ipca = input<Serie | undefined>();
  protected readonly anios = computed<Option<number>[]>(() => (this.ipca()?.labels ?? []).map((y) => ({ value: +y, label: y })));
  private readonly ult = computed(() => +(this.ipca()?.labels.at(-1) ?? 2025));
  protected readonly a = signal<Paga>({ anio: 2020, bruto: 0, irpf: 0, ss: 0 });
  protected readonly b = signal<Paga>({ anio: 2025, bruto: 0, irpf: 0, ss: 0 });
  protected readonly r = computed(() => {
    const s = this.ipca();
    if (!s) return null;
    if (!this.a().bruto && !this.b().bruto) return 'Introduce tus importes para calcular el cambio real.';
    return cambioReal(
      { ...this.a() },
      { ...this.b(), anio: this.b().anio || this.ult() },
      Object.fromEntries(s.labels.map((l, i) => [l, s.values[i] ?? null])),
    );
  });
  protected set(p: ReturnType<typeof signal<Paga>>, k: keyof Paga, v: number): void {
    p.update((x) => ({ ...x, [k]: v }));
  }
  protected n = (v: number, d = 2) => formatNumber(v, d);
}
