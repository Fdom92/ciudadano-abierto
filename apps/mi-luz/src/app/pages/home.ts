import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { calcularFactura, IMPUESTO_ELECTRICIDAD, IVA_2026, referenciaFuente } from '@ca/calculators';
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
          help="El general es 5,11269632 %. Fue del 0,5 % del 22 de marzo al 31 de mayo de 2026, y puede serlo en agosto, noviembre o diciembre de 2026 si la luz sube mucho: copia el de tu factura. Pon 0 para verla sin este impuesto."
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
          <ca-result-hero [value]="eur(f().total)" [label]="'de factura por ' + t().dias + ' días'" [note]="nota()" kind="calculo" />
          <p style="margin:0">
            La energía que gastas es <strong>{{ eur(f().energia) }}</strong>; la potencia contratada, {{ eur(f().potencia) }}; impuestos y otros, el resto.
          </p>
        }
      </ng-container>
      <div caDetalle>
        @if (listo()) {
          <ca-bar-chart title="Desglose de la factura" unit="Euros" [digits]="2" [items]="desglose()" />
        }
        <p class="ca-muted">
          El impuesto eléctrico se calcula sobre la energía y la potencia, y nunca baja de 1 € por cada 1.000 kWh. El IVA se aplica a todo lo demás, incluido el
          impuesto eléctrico y el alquiler del contador.
        </p>
        <ca-sources [sources]="fuentes" updated="2026-12-01" />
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
    { texto: '¿Me compensan las placas solares?', href: '#/placas' },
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
  protected readonly fuentes = [IMPUESTO_ELECTRICIDAD.fuente, IVA_2026.fuente].map(referenciaFuente);
  /** Qué incluye el total: «todo incluido» solo si lleva impuesto eléctrico e IVA. */
  protected readonly nota = computed(() => {
    const { costeMedioKwh } = this.f();
    if (costeMedioKwh === null) return '';
    const t = this.t();
    const incluye =
      t.impuestoElectricoPct > 0 && t.ivaPct > 0
        ? `con impuesto eléctrico del ${formatNumber(t.impuestoElectricoPct, 2)} % e IVA del ${formatNumber(t.ivaPct, 0)} %`
        : t.impuestoElectricoPct > 0
          ? `con impuesto eléctrico del ${formatNumber(t.impuestoElectricoPct, 2)} %, sin IVA`
          : t.ivaPct > 0
            ? `sin impuesto eléctrico, con IVA del ${formatNumber(t.ivaPct, 0)} %`
            : 'sin impuesto eléctrico ni IVA';
    return `Te sale a ${this.num(costeMedioKwh)} € cada kWh, ${incluye}. Si tu factura dice otros tipos, cámbialos en «Afinar».`;
  });
  protected eur = (v: number) => formatEur(v);
  protected num = (v: number | null) => formatNumber(v, 4);
}
