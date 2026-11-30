import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { costeConsumo, simularAutoconsumo } from '@ca/calculators';
import { CaNotice, CaNumber, CaPageHeader, CaStat } from '@ca/ui';
import { formatEur, formatNumber, formatPct } from '@ca/utilities';

@Component({
  selector: 'ca-home',
  imports: [CaPageHeader, CaNotice, CaNumber, CaStat],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Electricidad"
      title="¿Cuánto gasto en luz y me compensan las placas solares?"
      intro="Estima el coste de tu consumo y simula una instalación de autoconsumo. Todos los supuestos son tuyos y se pueden cambiar."
    />
    <h2>Mi consumo</h2>
    <div class="ca-split ca-result-first">
      <section class="ca-card ca-form" aria-label="Consumo">
        <ca-number label="Consumo mensual" unit="kWh" [min]="0" [(value)]="kwhMes" help="Lo encontrarás en tu factura." />
        <ca-number
          label="Precio medio de la energía"
          unit="€/kWh"
          [min]="0"
          [(value)]="precio"
          help="Coste total de la factura dividido entre los kWh consumidos, o el precio del término de energía."
        />
      </section>
      <div class="ca-grid" aria-live="polite">
        <ca-stat label="Coste mensual estimado" [value]="eur(costeConsumo(kwhMes(), precio()))" kind="calculo" />
        <ca-stat label="Consumo anual" [value]="num(kwhMes() * 12) + ' kWh'" />
        <ca-stat label="Coste anual estimado" [value]="eur(costeConsumo(kwhMes() * 12, precio()))" kind="calculo" />
      </div>
    </div>
    <h2>Simulador básico de autoconsumo</h2>
    <ca-notice kind="estimacion"
      ><p>
        Simulación sin degradación de paneles, cambios de precio ni subvenciones. Pide la producción estimada para tu tejado a un instalador o a una herramienta
        oficial de irradiación.
      </p></ca-notice
    >
    <div class="ca-split ca-result-first">
      <section class="ca-card ca-form" aria-label="Instalación">
        <ca-number label="Potencia de la instalación" unit="kWp" [min]="0" [(value)]="kwp" />
        <ca-number
          label="Producción anual por kWp"
          unit="kWh/kWp"
          [min]="0"
          [(value)]="produccion"
          help="Depende de la ubicación, la orientación y la inclinación."
        />
        <ca-number label="Parte de la producción que consumes en el momento" unit="%" [min]="0" [max]="100" [(value)]="autoconsumo" />
        <ca-number label="Compensación por excedentes" unit="€/kWh" [min]="0" [(value)]="excedente" />
        <ca-number label="Inversión" unit="€" [min]="0" [(value)]="inversion" />
        <ca-number label="Mantenimiento anual" unit="€" [min]="0" [(value)]="mantenimiento" />
      </section>
      <div class="ca-grid" aria-live="polite">
        <ca-stat label="Producción anual" [value]="num(s().produccionAnual) + ' kWh'" kind="simulacion" />
        <ca-stat label="Consumo cubierto" [value]="pct(s().cobertura)" kind="simulacion" />
        <ca-stat label="Ahorro anual estimado" [value]="eur(s().ahorroAnual)" kind="simulacion" />
        <ca-stat label="Años para recuperar la inversión" [value]="anios(s().amortizacionAnios)" kind="simulacion" />
      </div>
    </div>
  `,
})
export class HomePage {
  protected readonly kwhMes = signal(270);
  protected readonly precio = signal(0.15);
  protected readonly kwp = signal(3);
  protected readonly produccion = signal(1400);
  protected readonly autoconsumo = signal(40);
  protected readonly excedente = signal(0.05);
  protected readonly inversion = signal(4500);
  protected readonly mantenimiento = signal(0);
  protected readonly costeConsumo = costeConsumo;
  protected readonly s = computed(() =>
    simularAutoconsumo({
      potenciaKwp: this.kwp(),
      produccionKwhPorKwp: this.produccion(),
      consumoAnualKwh: this.kwhMes() * 12,
      porcentajeAutoconsumo: this.autoconsumo(),
      precioCompraKwh: this.precio(),
      precioExcedenteKwh: this.excedente(),
      inversion: this.inversion(),
      mantenimientoAnual: this.mantenimiento(),
    }),
  );
  protected eur = (v: number) => formatEur(v);
  protected num = (v: number, d = 0) => formatNumber(v, d);
  protected pct = (v: number) => formatPct(v);
  protected anios = (v: number | null) => (v === null ? 'No se recupera' : formatNumber(v, 1));
}
