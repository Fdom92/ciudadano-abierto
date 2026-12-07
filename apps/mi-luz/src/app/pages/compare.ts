import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { compararFacturas, IMPUESTO_ELECTRICIDAD, IVA } from '@ca/calculators';
import { CaAvisoCaducidad, CaEspera, CaNumber, CaResultHero, CaTool } from '@ca/ui';
import { formatEur, formatNumber } from '@ca/utilities';
import { aFactura, Tarifa, TARIFA_INICIAL } from './tarifa';

/** Con el mismo consumo, ¿cuánto se pagaría con cada oferta? */
@Component({
  selector: 'ca-compare',
  imports: [CaTool, CaEspera, CaResultHero, CaNumber, CaAvisoCaducidad],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Qué tarifa de luz me sale más barata?"
      intro="Escribe tu consumo y los precios de las dos ofertas."
      afinar="Afinar: potencia contratada y días"
      [detalle]="''"
      [nota]="listo() ? nota : ''"
    >
      <ng-container caCampos>
        <ca-number label="Consumo" unit="kWh" [min]="0" [vacio]="true" placeholder="Por ejemplo, 270" [(value)]="kwh" />
        <fieldset class="ca-par">
          <legend>Tarifa A</legend>
          <ca-number label="Energía" unit="€/kWh" [min]="0" [value]="a().precioKwh" (valueChange)="set(a, 'precioKwh', $event)" />
          <ca-number label="Potencia" unit="€/kW y día" [min]="0" [value]="a().precioKwDia" (valueChange)="set(a, 'precioKwDia', $event)" />
        </fieldset>
        <fieldset class="ca-par">
          <legend>Tarifa B</legend>
          <ca-number label="Energía" unit="€/kWh" [min]="0" [value]="b().precioKwh" (valueChange)="set(b, 'precioKwh', $event)" />
          <ca-number label="Potencia" unit="€/kW y día" [min]="0" [value]="b().precioKwDia" (valueChange)="set(b, 'precioKwDia', $event)" />
        </fieldset>
      </ng-container>
      <ng-container caAfinar>
        <ca-number label="Potencia contratada" unit="kW" [min]="0" [(value)]="potencia" />
        <ca-number label="Días del periodo" [min]="1" [max]="366" [(value)]="dias" />
      </ng-container>
      <ng-container caResultado>
        <ca-aviso-caducidad [cifras]="cifrasLey" />
        @if (!listo()) {
          <ca-espera><p>Escribe tu consumo y aquí verás cuánto pagarías con cada tarifa.</p></ca-espera>
        } @else {
          @let ahorro = c().ahorroAnual;
          <ca-result-hero
            [value]="eur(abs(ahorro))"
            [label]="ahorro === 0 ? 'de diferencia al año: cuestan lo mismo' : 'al año de ahorro con la tarifa ' + (ahorro > 0 ? 'B' : 'A')"
            [note]="'Esta factura: ' + eur(c().a.total) + ' con A y ' + eur(c().b.total) + ' con B.'"
            kind="calculo"
          />
        }
      </ng-container>
    </ca-tool>
  `,
})
export class ComparePage {
  /** Cifras de la ley que usa el cálculo: si alguna ha caducado, se avisa. */
  protected readonly cifrasLey = [IMPUESTO_ELECTRICIDAD, IVA];
  protected readonly dias = signal(30);
  protected readonly kwh = signal(0);
  protected readonly potencia = signal(4.6);
  protected readonly a = signal<Tarifa>(TARIFA_INICIAL);
  protected readonly b = signal<Tarifa>({ ...TARIFA_INICIAL, precioKwh: 0.11, precioKwDia: 0.12 });
  protected readonly listo = computed(() => this.kwh() > 0);
  protected readonly c = computed(() => {
    const comun = { dias: this.dias(), kwh: this.kwh(), potenciaKw: this.potencia() };
    return compararFacturas(aFactura({ ...this.a(), ...comun }), aFactura({ ...this.b(), ...comun }));
  });
  protected set(s: typeof this.a, k: keyof Tarifa, v: number): void {
    s.update((t) => ({ ...t, [k]: v }));
  }
  protected readonly nota =
    `Con impuesto eléctrico del ${formatNumber(TARIFA_INICIAL.impuestoElectricoPct, 2)} % e IVA del ${formatNumber(TARIFA_INICIAL.ivaPct, 0)} % en las dos. ` +
    'El ahorro anual extrapola el periodo a 365 días; compara facturas de varias estaciones.';
  protected abs = Math.abs;
  protected eur = (v: number) => formatEur(v);
}
