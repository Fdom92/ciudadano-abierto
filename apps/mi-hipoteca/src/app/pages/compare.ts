import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { amortizar } from '@ca/calculators';
import { CaNotice, CaNumber, CaPageHeader, CaStat } from '@ca/ui';
import { formatEur } from '@ca/utilities';

interface Oferta {
  capital: number;
  tipo: number;
  anios: number;
}

@Component({
  selector: 'ca-compare',
  imports: [CaPageHeader, CaNotice, CaNumber, CaStat],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      title="Comparar dos hipotecas"
      intro="Pon dos ofertas lado a lado: un plazo más largo baja la cuota, pero suele subir el total de intereses."
    />
    <ca-notice kind="estimacion"
      ><p>Compara solo cuota e intereses con tipo fijo. Revisa también comisiones, vinculaciones y seguros de cada oferta.</p></ca-notice
    >
    <div class="ca-grid">
      @for (o of [a, b]; track $index; let i = $index) {
        <section class="ca-card ca-form">
          <h2 style="margin:0">Oferta {{ i === 0 ? 'A' : 'B' }}</h2>
          <ca-number label="Importe" unit="€" [min]="0" [value]="o().capital" (valueChange)="upd(o, 'capital', $event)" />
          <ca-number label="Tipo nominal anual" unit="%" [min]="0" [max]="30" [value]="o().tipo" (valueChange)="upd(o, 'tipo', $event)" />
          <ca-number label="Plazo" unit="años" [min]="1" [max]="50" [value]="o().anios" (valueChange)="upd(o, 'anios', $event)" />
          <p>
            <strong>Cuota: {{ eur(res()[i].cuota) }}</strong
            ><br />Intereses: {{ eur(res()[i].totalIntereses) }}
          </p>
        </section>
      }
    </div>
    <div class="ca-grid" aria-live="polite">
      <ca-stat label="Diferencia de cuota (B − A)" [value]="eur(res()[1].cuota - res()[0].cuota)" kind="calculo" />
      <ca-stat label="Diferencia de intereses totales (B − A)" [value]="eur(res()[1].totalIntereses - res()[0].totalIntereses)" kind="calculo" />
    </div>
  `,
})
export class ComparePage {
  protected readonly a = signal<Oferta>({ capital: 150000, tipo: 3, anios: 25 });
  protected readonly b = signal<Oferta>({ capital: 150000, tipo: 2.8, anios: 30 });
  protected readonly res = computed(() =>
    [this.a(), this.b()].map((o) => amortizar({ capital: o.capital, tipoAnual: o.tipo, plazoMeses: Math.round(o.anios * 12) })),
  );
  protected upd(s: ReturnType<typeof signal<Oferta>>, k: keyof Oferta, v: number): void {
    s.update((o) => ({ ...o, [k]: v }));
  }
  protected eur = (v: number) => formatEur(v);
}
