import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { compararFacturas } from '@ca/calculators';
import { CaNotice, CaNumber, CaPageHeader, CaStat } from '@ca/ui';
import { formatEur } from '@ca/utilities';
import { aFactura, Tarifa, TARIFA_INICIAL, TarifaForm } from './tarifa';

@Component({
  selector: 'ca-compare',
  imports: [CaPageHeader, CaNotice, CaNumber, CaStat, TarifaForm],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header title="Comparar dos tarifas" intro="Con el mismo consumo, ¿cuánto pagarías con cada oferta? Introduce los precios de ambas." />
    <ca-notice kind="estimacion"
      ><p>El ahorro anual extrapola el periodo indicado a 365 días: si tu consumo varía mucho por estaciones, compara varias facturas.</p></ca-notice
    >
    <section class="ca-card ca-grid" aria-label="Consumo común">
      <ca-number label="Días del periodo" [min]="1" [max]="366" [(value)]="dias" />
      <ca-number label="Consumo" unit="kWh" [min]="0" [(value)]="kwh" />
      <ca-number label="Potencia contratada" unit="kW" [min]="0" [(value)]="potencia" />
    </section>
    <div class="ca-grid" aria-live="polite">
      <ca-stat label="Tarifa A" [value]="eur(c().a.total)" kind="calculo" />
      <ca-stat label="Tarifa B" [value]="eur(c().b.total)" kind="calculo" />
      <ca-stat label="Ahorro mensual con B" [value]="eur(c().ahorroMensual)" kind="calculo" />
      <ca-stat label="Ahorro anual con B" [value]="eur(c().ahorroAnual)" kind="calculo" />
    </div>
    <div class="ca-grid">
      <section class="ca-card">
        <h2 style="margin-top:0">Tarifa A</h2>
        <ca-tarifa-form [(t)]="a" [soloPrecios]="true" />
      </section>
      <section class="ca-card">
        <h2 style="margin-top:0">Tarifa B</h2>
        <ca-tarifa-form [(t)]="b" [soloPrecios]="true" />
      </section>
    </div>
  `,
})
export class ComparePage {
  protected readonly dias = signal(30);
  protected readonly kwh = signal(270);
  protected readonly potencia = signal(4.6);
  protected readonly a = signal<Tarifa>(TARIFA_INICIAL);
  protected readonly b = signal<Tarifa>({ ...TARIFA_INICIAL, precioKwh: 0.11, precioKwDia: 0.12 });
  protected readonly c = computed(() => {
    const comun = { dias: this.dias(), kwh: this.kwh(), potenciaKw: this.potencia() };
    return compararFacturas(aFactura({ ...this.a(), ...comun }), aFactura({ ...this.b(), ...comun }));
  });
  protected eur = (v: number) => formatEur(v);
}
