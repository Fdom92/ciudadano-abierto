import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { fondoEmergencia } from '@ca/calculators';
import { CaEspera, CaNumber, CaResultHero, CaSiguiente, CaTool, Paso } from '@ca/ui';
import { formatEur } from '@ca/utilities';

@Component({
  selector: 'ca-emergency',
  imports: [CaTool, CaEspera, CaSiguiente, CaResultHero, CaNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Cuánto dinero debería tener para imprevistos?"
      intro="Un colchón para una avería, una baja o perder el empleo evita endeudarse en el peor momento."
      afinar="Afinar: meses que quieres cubrir y lo que ya tienes"
      [detalle]="''"
    >
      <ng-container caCampos>
        <ca-number
          label="Tus gastos imprescindibles al mes"
          unit="€"
          [min]="0"
          [vacio]="true"
          placeholder="Por ejemplo, 1200"
          [(value)]="gastos"
          help="Vivienda, luz y agua, comida, transporte y deudas."
        />
        <ca-number label="Lo que puedes apartar cada mes" unit="€" [min]="0" [(value)]="aporte" />
      </ng-container>
      <ng-container caAfinar>
        <ca-number label="Meses que quieres cubrir" [min]="1" [max]="24" [(value)]="meses" />
        <ca-number label="Lo que ya tienes ahorrado" unit="€" [min]="0" [(value)]="ahorro" />
      </ng-container>
      <ng-container caResultado>
        @if (gastos() <= 0) {
          <ca-espera><p>Escribe tus gastos imprescindibles y aquí verás cuánto deberías tener y en cuánto tiempo lo reúnes.</p></ca-espera>
        } @else {
          <ca-result-hero
            [value]="eur(r().objetivo)"
            [label]="'para cubrir ' + meses() + ' meses de gastos'"
            [note]="
              r().falta <= 0
                ? 'Ya lo tienes.'
                : r().mesesParaReunirlo === null
                  ? 'Te faltan ' + eur(r().falta) + '. Sin apartar nada al mes no se alcanza.'
                  : 'Te faltan ' + eur(r().falta) + ': lo reúnes en ' + r().mesesParaReunirlo + ' meses.'
            "
            kind="calculo"
          />
        }
      </ng-container>
      <ca-siguiente caSiguiente [pasos]="siguiente" />
    </ca-tool>
  `,
})
export class EmergencyPage {
  protected readonly gastos = signal(0);
  protected readonly siguiente: Paso[] = [{ texto: 'Ver en qué se va tu dinero', href: '../economia-familiar/' }];
  protected readonly meses = signal(6);
  protected readonly ahorro = signal(0);
  protected readonly aporte = signal(100);
  protected readonly r = computed(() => fondoEmergencia(this.gastos(), this.meses(), this.ahorro(), this.aporte()));
  protected eur = (v: number) => formatEur(v, 0);
}
