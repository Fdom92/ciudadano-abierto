import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { amortizar, ratioEndeudamiento } from '@ca/calculators';
import { CaEspera, CaNumber, CaResultHero, CaSiguiente, CaTool, Paso } from '@ca/ui';
import { formatEur, formatPct } from '@ca/utilities';

@Component({
  selector: 'ca-debt',
  imports: [CaTool, CaEspera, CaSiguiente, CaResultHero, CaNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Cuánto me cuesta de verdad un préstamo?"
      intro="Para un préstamo personal o una compra a plazos: la cuota, los intereses y qué parte de tus ingresos se lleva."
      afinar="Afinar: tus ingresos y otras deudas"
      [detalle]="''"
    >
      <ng-container caCampos>
        <ca-number label="Lo que te prestan" unit="€" [min]="0" [vacio]="true" placeholder="Por ejemplo, 6000" [(value)]="capital" />
        <ca-number label="Tipo de interés anual" unit="%" [min]="0" [max]="40" [(value)]="tipo" />
        <ca-number label="Plazo" unit="meses" [min]="1" [max]="480" [(value)]="plazo" />
      </ng-container>
      <ng-container caAfinar>
        <ca-number label="Lo que ganas al mes, neto" unit="€" [min]="0" [vacio]="true" [(value)]="ingresos" />
        <ca-number label="Cuotas de otras deudas al mes" unit="€" [min]="0" [(value)]="cuotas" />
      </ng-container>
      <ng-container caResultado>
        @if (capital() <= 0) {
          <ca-espera><p>Escribe cuánto te prestan y aquí verás la cuota y cuánto pagarás en intereses.</p></ca-espera>
        } @else {
          <ca-result-hero
            [value]="eur(p().cuota)"
            label="de cuota al mes"
            [note]="'Pagarás ' + eur(p().totalPagado) + ' por ' + eur(capital()) + ': ' + eur(p().totalIntereses) + ' son intereses.'"
            kind="calculo"
          />
          @if (ratio() !== null) {
            <p style="margin:0">
              Tus deudas se llevarían el <strong>{{ pctOr(ratio()) }}</strong> de lo que ganas. Cuanto más alto, menos margen ante imprevistos.
            </p>
          }
        }
      </ng-container>
      <ca-siguiente caSiguiente [pasos]="siguiente" />
    </ca-tool>
  `,
})
export class DebtPage {
  protected readonly ingresos = signal(0);
  protected readonly siguiente: Paso[] = [{ texto: 'Calcular una hipoteca', href: '../mi-hipoteca/' }];
  protected readonly cuotas = signal(0);
  protected readonly capital = signal(0);
  protected readonly tipo = signal(8);
  protected readonly plazo = signal(48);
  protected readonly p = computed(() => amortizar({ capital: this.capital(), tipoAnual: this.tipo(), plazoMeses: this.plazo() }));
  protected readonly ratio = computed(() => ratioEndeudamiento(this.cuotas() + this.p().cuota, this.ingresos()));
  protected eur = (v: number) => formatEur(v);
  protected pctOr = (v: number | null) => (v === null ? '—' : formatPct(v));
}
