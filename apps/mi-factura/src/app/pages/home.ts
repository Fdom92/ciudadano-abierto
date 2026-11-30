import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { calcularFactura, IVA_2026, referenciaFuente } from '@ca/calculators';
import { CaBarChart, CaNotice, CaPageHeader, CaSources, CaStat } from '@ca/ui';
import { formatEur, formatNumber } from '@ca/utilities';
import { aFactura, Tarifa, TARIFA_INICIAL, TarifaForm } from './tarifa';

@Component({
  selector: 'ca-home',
  imports: [CaPageHeader, CaNotice, CaStat, CaBarChart, CaSources, TarifaForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Factura eléctrica"
      title="¿Qué pago exactamente en mi factura de la luz?"
      intro="Copia los datos de tu factura y verás cada concepto por separado. Nada sale de tu navegador."
    />
    <ca-notice
      ><p>
        Los precios cambian según la comercializadora y el contrato. Esta herramienta no consulta tarifas comerciales: usa los importes de tu propia factura.
      </p></ca-notice
    >
    <div class="ca-split ca-result-first">
      <section class="ca-card" aria-label="Datos de la factura"><ca-tarifa-form [(t)]="tarifa" /></section>
      <section aria-live="polite">
        <div class="ca-grid">
          <ca-stat label="Total de la factura" [value]="eur(f().total)" kind="calculo" />
          <ca-stat label="Coste medio por kWh, todo incluido" [value]="f().costeMedioKwh === null ? '—' : num(f().costeMedioKwh) + ' €'" kind="calculo" />
        </div>
        <ca-bar-chart title="Desglose de la factura" unit="Euros" [digits]="2" [items]="desglose()" />
      </section>
    </div>
    <ca-sources [sources]="[iva]" updated="2026-11-27" />
  `,
})
export class HomePage {
  protected readonly tarifa = signal<Tarifa>(TARIFA_INICIAL);
  protected readonly f = computed(() => calcularFactura(aFactura(this.tarifa())));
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
