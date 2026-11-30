import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { amortizar, AmortizacionAnticipada, resumenAnual } from '@ca/calculators';
import { CaCheckbox, CaLineChart, CaMethod, CaNotice, CaNumber, CaPageHeader, CaSelect, CaStat, Option } from '@ca/ui';
import { formatEur } from '@ca/utilities';

@Component({
  selector: 'ca-home',
  imports: [CaPageHeader, CaNotice, CaNumber, CaSelect, CaCheckbox, CaStat, CaLineChart, CaMethod],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Préstamo de cuota constante"
      title="¿Cuánto me costará la hipoteca?"
      intro="Calcula la cuota mensual, los intereses totales y cómo se amortiza el préstamo mes a mes. Puedes simular una amortización anticipada."
    />
    <ca-notice kind="estimacion"
      ><p>
        Simulación con tipo fijo durante todo el plazo. No incluye comisiones, seguros, gastos de compraventa ni revisiones de un tipo variable.
      </p></ca-notice
    >
    <div class="ca-split ca-result-first">
      <section class="ca-card ca-form" aria-label="Datos del préstamo">
        <ca-number label="Importe del préstamo" unit="€" [min]="0" [(value)]="capital" />
        <ca-number label="Tipo de interés nominal anual" unit="%" [min]="0" [max]="30" [(value)]="tipo" />
        <ca-number label="Plazo" unit="años" [min]="1" [max]="50" [(value)]="anios" />
        <ca-checkbox label="Simular una amortización anticipada" [(value)]="anticipar" />
        @if (anticipar()) {
          <ca-number label="Año en que amortizas" [min]="1" [max]="anios()" [(value)]="anioAnticipo" />
          <ca-number label="Importe que adelantas" unit="€" [min]="0" [(value)]="importeAnticipo" />
          <ca-select label="Qué quieres reducir" [options]="modos" [(value)]="modo" />
        }
      </section>
      <section aria-live="polite">
        <div class="ca-grid">
          <ca-stat label="Cuota mensual" [value]="eur(r().cuota)" kind="calculo" />
          <ca-stat label="Intereses totales" [value]="eur(r().totalIntereses)" kind="calculo" />
          <ca-stat label="Total pagado" [value]="eur(r().totalPagado)" [note]="r().meses + ' cuotas'" kind="calculo" />
          @if (anticipar()) {
            <ca-stat label="Ahorro de intereses por adelantar" [value]="eur(sinAnticipo().totalIntereses - r().totalIntereses)" kind="calculo" />
          }
        </div>
        <ca-line-chart title="Capital pendiente al final de cada año" unit="Euros" [digits]="0" [includeZero]="true" [series]="serie()" />
      </section>
    </div>
    <h2>Resumen por años</h2>
    <div class="ca-scroll">
      <table class="ca-table">
        <thead>
          <tr>
            <th>Año</th>
            <th class="num">Intereses</th>
            <th class="num">Capital amortizado</th>
            <th class="num">Pendiente</th>
          </tr>
        </thead>
        <tbody>
          @for (a of anual(); track a.anio) {
            <tr>
              <td>{{ a.anio }}</td>
              <td class="num">{{ eur(a.intereses) }}</td>
              <td class="num">{{ eur(a.amortizacion) }}</td>
              <td class="num">{{ eur(a.pendiente) }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
    <details>
      <summary>Ver la tabla de amortización mensual completa</summary>
      <div class="ca-scroll">
        <table class="ca-table">
          <thead>
            <tr>
              <th>Mes</th>
              <th class="num">Cuota</th>
              <th class="num">Intereses</th>
              <th class="num">Amortización</th>
              <th class="num">Anticipada</th>
              <th class="num">Pendiente</th>
            </tr>
          </thead>
          <tbody>
            @for (f of r().tabla; track f.mes) {
              <tr>
                <td>{{ f.mes }}</td>
                <td class="num">{{ eur(f.cuota) }}</td>
                <td class="num">{{ eur(f.intereses) }}</td>
                <td class="num">{{ eur(f.amortizacion) }}</td>
                <td class="num">{{ f.anticipada ? eur(f.anticipada) : '' }}</td>
                <td class="num">{{ eur(f.pendiente) }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </details>
    <ca-method [sources]="fuentes">
      <p>
        Préstamo de cuota constante (sistema francés). Cuota = C × i ÷ (1 − (1 + i)<sup>−n</sup>), donde C es el capital, i el tipo de interés anual ÷ 12 y n el
        número de cuotas. Cada mes, intereses = capital pendiente × i, y el resto de la cuota amortiza capital.
      </p>
      <p>
        Una amortización anticipada resta capital pendiente: si reduce cuota, se recalcula la cuota con los meses que quedan; si reduce plazo, se mantiene la
        cuota y el préstamo termina antes. No incluye comisiones, seguros, vinculaciones ni gastos de constitución, ni cambios del tipo en préstamos variables.
      </p>
    </ca-method>
  `,
})
export class HomePage {
  protected readonly fuentes = [{ label: 'Cálculo propio con fórmulas financieras estándar (código abierto en libs/calculators)' }];
  protected readonly capital = signal(150000);
  protected readonly tipo = signal(3);
  protected readonly anios = signal(30);
  protected readonly anticipar = signal(false);
  protected readonly anioAnticipo = signal(5);
  protected readonly importeAnticipo = signal(10000);
  protected readonly modo = signal<'plazo' | 'cuota'>('plazo');
  protected readonly modos: Option<'plazo' | 'cuota'>[] = [
    { value: 'plazo', label: 'El plazo (mantengo la cuota)' },
    { value: 'cuota', label: 'La cuota (mantengo el plazo)' },
  ];
  private readonly entrada = computed(() => ({ capital: this.capital(), tipoAnual: this.tipo(), plazoMeses: Math.round(this.anios() * 12) }));
  protected readonly sinAnticipo = computed(() => amortizar(this.entrada()));
  protected readonly r = computed(() => {
    const ant: AmortizacionAnticipada[] = this.anticipar()
      ? [{ mes: Math.round(this.anioAnticipo()) * 12, importe: this.importeAnticipo(), modo: this.modo() }]
      : [];
    return amortizar(this.entrada(), ant);
  });
  protected readonly anual = computed(() => resumenAnual(this.r().tabla));
  protected readonly serie = computed(() => {
    const s = [
      {
        name: this.anticipar() ? 'Con amortización anticipada' : 'Capital pendiente',
        kind: 'calculo' as const,
        points: this.anual().map((a) => ({ label: String(a.anio), value: a.pendiente })),
      },
    ];
    if (this.anticipar())
      s.push({
        name: 'Sin amortización anticipada',
        kind: 'calculo',
        points: resumenAnual(this.sinAnticipo().tabla).map((a) => ({ label: String(a.anio), value: a.pendiente })),
      });
    return s;
  });
  protected eur = (v: number) => formatEur(v);
}
