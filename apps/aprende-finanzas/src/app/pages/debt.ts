import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { amortizar, ratioEndeudamiento } from '@ca/calculators';
import { CaNumber, CaPageHeader, CaStat } from '@ca/ui';
import { formatEur, formatPct } from '@ca/utilities';

@Component({
  selector: 'ca-debt',
  imports: [CaPageHeader, CaNumber, CaStat],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Aprende"
      title="Endeudamiento: cuánto cuesta de verdad un préstamo"
      intro="Comprueba qué parte de tus ingresos se va en cuotas y cuánto pagas en total por un préstamo personal o una compra a plazos."
    />
    <div class="ca-split ca-result-first">
      <section class="ca-card ca-form">
        <ca-number label="Ingresos netos mensuales" unit="€" [min]="0" [(value)]="ingresos" />
        <ca-number label="Cuotas de deudas que ya pagas al mes" unit="€" [min]="0" [(value)]="cuotas" />
        <h3>Nuevo préstamo</h3>
        <ca-number label="Importe" unit="€" [min]="0" [(value)]="capital" />
        <ca-number label="Tipo de interés nominal anual" unit="%" [min]="0" [max]="40" [(value)]="tipo" />
        <ca-number label="Plazo" unit="meses" [min]="1" [max]="480" [(value)]="plazo" />
      </section>
      <div class="ca-grid" aria-live="polite">
        <ca-stat label="Cuota del nuevo préstamo" [value]="eur(p().cuota)" kind="calculo" />
        <ca-stat
          label="Intereses totales"
          [value]="eur(p().totalIntereses)"
          [note]="'Pagarás ' + eur(p().totalPagado) + ' por ' + eur(capital())"
          kind="calculo"
        />
        <ca-stat label="Ingresos que irían a deudas" [value]="pctOr(ratio())" kind="calculo" note="Cuanto más alto, menos margen ante imprevistos." />
      </div>
    </div>
  `,
})
export class DebtPage {
  protected readonly ingresos = signal(1800);
  protected readonly cuotas = signal(0);
  protected readonly capital = signal(6000);
  protected readonly tipo = signal(8);
  protected readonly plazo = signal(48);
  protected readonly p = computed(() => amortizar({ capital: this.capital(), tipoAnual: this.tipo(), plazoMeses: this.plazo() }));
  protected readonly ratio = computed(() => ratioEndeudamiento(this.cuotas() + this.p().cuota, this.ingresos()));
  protected eur = (v: number) => formatEur(v);
  protected pctOr = (v: number | null) => (v === null ? '—' : formatPct(v));
}
