import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { fondoEmergencia } from '@ca/calculators';
import { CaNumber, CaPageHeader, CaStat } from '@ca/ui';
import { formatEur } from '@ca/utilities';

@Component({
  selector: 'ca-emergency',
  imports: [CaPageHeader, CaNumber, CaStat],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Aprende"
      title="Fondo de emergencia"
      intro="Un colchón de dinero disponible para imprevistos (una avería, una baja, perder el empleo) evita endeudarse en el peor momento. Tú decides cuántos meses quieres cubrir."
    />
    <div class="ca-split ca-result-first">
      <section class="ca-card ca-form">
        <ca-number label="Gastos esenciales al mes" unit="€" [min]="0" [(value)]="gastos" help="Vivienda, suministros, comida, transporte y deudas." />
        <ca-number label="Meses que quieres cubrir" [min]="1" [max]="24" [(value)]="meses" />
        <ca-number label="Ahorro disponible hoy" unit="€" [min]="0" [(value)]="ahorro" />
        <ca-number label="Lo que puedes apartar cada mes" unit="€" [min]="0" [(value)]="aporte" />
      </section>
      <div class="ca-grid" aria-live="polite">
        <ca-stat label="Objetivo" [value]="eur(r().objetivo)" kind="calculo" />
        <ca-stat label="Te falta" [value]="eur(r().falta)" kind="calculo" />
        <ca-stat
          label="Meses para reunirlo"
          [value]="r().mesesParaReunirlo === null ? 'Sin aportación mensual no se alcanza' : '' + r().mesesParaReunirlo"
          kind="calculo"
        />
      </div>
    </div>
  `,
})
export class EmergencyPage {
  protected readonly gastos = signal(1500);
  protected readonly meses = signal(6);
  protected readonly ahorro = signal(2000);
  protected readonly aporte = signal(200);
  protected readonly r = computed(() => fondoEmergencia(this.gastos(), this.meses(), this.ahorro(), this.aporte()));
  protected eur = (v: number) => formatEur(v, 0);
}
