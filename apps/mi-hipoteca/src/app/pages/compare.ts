import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { amortizar } from '@ca/calculators';
import { CaEspera, CaNumber, CaResultHero, CaTool } from '@ca/ui';
import { formatEur } from '@ca/utilities';

/** Dos ofertas por el mismo importe: cuota y total de intereses de cada una. */
@Component({
  selector: 'ca-compare',
  imports: [CaTool, CaEspera, CaResultHero, CaNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Qué oferta de hipoteca me sale mejor?"
      intro="Escribe el importe y el interés y el plazo de cada banco."
      [detalle]="''"
      [nota]="listo() ? 'Solo cuota e intereses con tipo fijo: revisa también comisiones, seguros y vinculaciones.' : ''"
    >
      <ng-container caCampos>
        <ca-number label="Importe del préstamo" unit="€" [min]="0" [vacio]="true" placeholder="Por ejemplo, 150000" [(value)]="capital" />
        <fieldset class="ca-par">
          <legend>Oferta A</legend>
          <ca-number label="Interés anual" unit="%" [min]="0" [max]="30" [(value)]="tipoA" />
          <ca-number label="Plazo" unit="años" [min]="1" [max]="50" [(value)]="aniosA" />
        </fieldset>
        <fieldset class="ca-par">
          <legend>Oferta B</legend>
          <ca-number label="Interés anual" unit="%" [min]="0" [max]="30" [(value)]="tipoB" />
          <ca-number label="Plazo" unit="años" [min]="1" [max]="50" [(value)]="aniosB" />
        </fieldset>
      </ng-container>
      <ng-container caResultado>
        @if (!listo()) {
          <ca-espera><p>Escribe el importe y aquí verás la cuota y los intereses de cada oferta.</p></ca-espera>
        } @else {
          @let a = r()[0];
          @let b = r()[1];
          @let mejor = a.totalIntereses <= b.totalIntereses ? 'A' : 'B';
          <ca-result-hero
            [value]="eur(diffIntereses())"
            [label]="'menos de intereses con la oferta ' + mejor"
            [note]="'Cuota: ' + eur(a.cuota) + ' con A y ' + eur(b.cuota) + ' con B.'"
            kind="calculo"
          />
          <p style="margin:0">
            Intereses en total: {{ eur(a.totalIntereses) }} con A y {{ eur(b.totalIntereses) }} con B. Un plazo más largo baja la cuota, pero suele subir los
            intereses.
          </p>
        }
      </ng-container>
    </ca-tool>
  `,
})
export class ComparePage {
  protected readonly capital = signal(0);
  protected readonly tipoA = signal(3);
  protected readonly aniosA = signal(25);
  protected readonly tipoB = signal(2.8);
  protected readonly aniosB = signal(30);
  protected readonly listo = computed(() => this.capital() > 0);
  protected readonly r = computed(() =>
    [
      [this.tipoA(), this.aniosA()],
      [this.tipoB(), this.aniosB()],
    ].map(([tipo, anios]) => amortizar({ capital: this.capital(), tipoAnual: tipo, plazoMeses: Math.round(anios * 12) })),
  );
  protected readonly diffIntereses = computed(() => Math.abs(this.r()[0].totalIntereses - this.r()[1].totalIntereses));
  protected eur = (v: number) => formatEur(v);
}
