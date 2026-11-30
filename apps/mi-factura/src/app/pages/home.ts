import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { calcularFactura, IVA_2026, referenciaFuente } from '@ca/calculators';
import { CaBarChart, CaEspera, CaNumber, CaResultHero, CaSiguiente, CaSources, CaTool, Paso } from '@ca/ui';
import { formatEur, formatNumber } from '@ca/utilities';
import { aFactura, Tarifa, TARIFA_INICIAL } from './tarifa';

@Component({
  selector: 'ca-home',
  imports: [CaTool, CaEspera, CaSiguiente, CaResultHero, CaNumber, CaBarChart, CaSources],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Qué pago exactamente en mi factura de la luz?"
      intro="Copia estos cuatro datos de tu factura y verás cada concepto por separado."
      afinar="Afinar: días, impuesto eléctrico, contador e IVA"
      detalle="Desglose y fuentes"
      [nota]="listo() ? 'Con los precios de tu factura: no consulta ofertas de comercializadoras.' : ''"
    >
      <ng-container caCampos>
        <ca-number label="Consumo" unit="kWh" [min]="0" [vacio]="true" placeholder="Por ejemplo, 270" [value]="t().kwh" (valueChange)="set('kwh', $event)" />
        <ca-number label="Precio de la energía" unit="€/kWh" [min]="0" [value]="t().precioKwh" (valueChange)="set('precioKwh', $event)" />
        <ca-number label="Potencia contratada" unit="kW" [min]="0" [value]="t().potenciaKw" (valueChange)="set('potenciaKw', $event)" />
        <ca-number label="Precio de la potencia" unit="€/kW y día" [min]="0" [value]="t().precioKwDia" (valueChange)="set('precioKwDia', $event)" />
      </ng-container>
      <ng-container caAfinar>
        <ca-number label="Días facturados" [min]="1" [max]="366" [value]="t().dias" (valueChange)="set('dias', $event)" />
        <ca-number
          label="Impuesto eléctrico"
          unit="%"
          [min]="0"
          [max]="100"
          [value]="t().impuestoElectricoPct"
          (valueChange)="set('impuestoElectricoPct', $event)"
          help="Copia el porcentaje de tu factura."
        />
        <ca-number label="Alquiler del contador y otros" unit="€" [value]="t().alquilerContador" (valueChange)="set('alquilerContador', $event)" />
        <ca-number
          label="IVA"
          unit="%"
          [min]="0"
          [max]="21"
          [value]="t().ivaPct"
          (valueChange)="set('ivaPct', $event)"
          help="En 2026: 21 %; 10 % del 22/03 al 31/05 con potencia de hasta 10 kW."
        />
      </ng-container>
      <ng-container caResultado>
        @if (!listo()) {
          <ca-espera><p>Escribe los kWh que has consumido y aquí verás el total y en qué se va cada euro.</p></ca-espera>
        } @else {
          <ca-result-hero
            [value]="eur(f().total)"
            [label]="'de factura por ' + t().dias + ' días'"
            [note]="f().costeMedioKwh === null ? '' : 'Te sale a ' + num(f().costeMedioKwh) + ' € cada kWh, todo incluido.'"
            kind="calculo"
          />
          <p style="margin:0">
            La energía que gastas es <strong>{{ eur(f().energia) }}</strong>; la potencia contratada, {{ eur(f().potencia) }}; impuestos y otros, el resto.
          </p>
        }
      </ng-container>
      <div caDetalle>
        @if (listo()) {
          <ca-bar-chart title="Desglose de la factura" unit="Euros" [digits]="2" [items]="desglose()" />
        }
        <ca-sources [sources]="[iva]" updated="2026-11-27" />
      </div>
      <ca-siguiente caSiguiente [pasos]="siguiente" />
    </ca-tool>
  `,
})
export class HomePage {
  protected readonly t = signal<Tarifa>({ ...TARIFA_INICIAL, kwh: 0 });
  protected readonly listo = computed(() => this.t().kwh > 0);
  protected readonly f = computed(() => calcularFactura(aFactura(this.t())));
  protected readonly siguiente: Paso[] = [
    { texto: 'Comparar dos tarifas', href: '#/comparar' },
    { texto: '¿Me compensan las placas solares?', href: '../mi-energia/' },
  ];
  protected set<K extends keyof Tarifa>(k: K, v: number): void {
    this.t.update((t) => ({ ...t, [k]: v }));
  }
  protected readonly desglose = computed(() => [
    { label: 'Energía consumida', value: this.f().energia },
    { label: 'Potencia contratada', value: this.f().potencia },
    { label: 'Impuesto eléctrico', value: this.f().impuestoElectrico },
    { label: 'Otros conceptos', value: this.f().otros },
    { label: 'IVA', value: this.f().iva },
  ]);
  protected readonly iva = referenciaFuente(IVA_2026.fuente);
  protected eur = (v: number) => formatEur(v);
  protected num = (v: number | null) => formatNumber(v, 4);
}
