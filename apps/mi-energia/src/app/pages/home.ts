import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { costeConsumo, simularAutoconsumo } from '@ca/calculators';
import { CaMethod, CaNotice, CaNumber, CaPageHeader, CaResultHero, CaStat } from '@ca/ui';
import { formatEur, formatNumber, formatPct } from '@ca/utilities';

@Component({
  selector: 'ca-home',
  imports: [CaPageHeader, CaNotice, CaNumber, CaStat, CaResultHero, CaMethod],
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
          help="Coste total de la factura dividido entre los kWh consumidos. Mi Factura lo calcula a partir de tu factura."
        />
      </section>
      <div aria-live="polite">
        <ca-result-hero
          [value]="eur(costeConsumo(kwhMes(), precio()))"
          label="al mes por la energía que consumes"
          [note]="'Al año: ' + eur(costeConsumo(kwhMes() * 12, precio())) + ' por ' + num(kwhMes() * 12) + ' kWh.'"
          kind="calculo"
        />
        <p class="ca-muted">¿No sabes tu precio por kWh? <a href="../mi-factura/">Calcúlalo con Mi Factura</a>.</p>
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
        <ca-number label="Potencia de la instalación" unit="kWp" [min]="0" [(value)]="kwp" help="Viene en el presupuesto del instalador." />
        <ca-number
          label="Producción anual por kWp"
          unit="kWh/kWp"
          [min]="0"
          [(value)]="produccion"
          help="Depende de la ubicación, la orientación y la inclinación."
        />
        <ca-number
          label="Parte de la producción que consumes en el momento"
          unit="%"
          [min]="0"
          [max]="100"
          [(value)]="autoconsumo"
          help="Es mayor si consumes de día (teletrabajo, electrodomésticos programados) y menor si casi no hay nadie en casa con sol."
        />
        <ca-number
          label="Compensación por excedentes"
          unit="€/kWh"
          [min]="0"
          [(value)]="excedente"
          help="Lo que te descuenta tu comercializadora por cada kWh que viertes a la red."
        />
        <ca-number label="Inversión" unit="€" [min]="0" [(value)]="inversion" help="Precio final de la instalación, descontadas las ayudas si las tienes." />
        <ca-number label="Mantenimiento anual" unit="€" [min]="0" [(value)]="mantenimiento" />
      </section>
      <div aria-live="polite">
        <ca-result-hero
          [value]="s().amortizacionAnios === null ? 'No' : num(s().amortizacionAnios ?? 0, 1) + ' años'"
          [label]="s().amortizacionAnios === null ? 'se recupera la inversión con estos supuestos' : 'para recuperar la inversión con estos supuestos'"
          [note]="'Ahorro estimado: ' + eur(s().ahorroAnual) + ' al año.'"
          kind="simulacion"
        />
        <div class="ca-grid">
          <ca-stat label="Producción anual" [value]="num(s().produccionAnual) + ' kWh'" kind="simulacion" />
          <ca-stat label="Consumo cubierto" [value]="pct(s().cobertura)" kind="simulacion" />
          <ca-stat label="Ahorro anual estimado" [value]="eur(s().ahorroAnual)" kind="simulacion" />
        </div>
      </div>
    </div>
    <ca-method [sources]="fuentes">
      <ul>
        <li>Coste de la energía = kWh × precio medio por kWh. No separa potencia, impuestos ni alquiler del contador: para eso, usa Mi Factura.</li>
        <li>Producción anual = potencia (kWp) × producción por kWp.</li>
        <li>Energía autoconsumida = producción × parte que consumes en el momento, sin superar tu consumo anual. El resto son excedentes.</li>
        <li>Ahorro anual = autoconsumida × precio de compra + excedentes × compensación − mantenimiento.</li>
        <li>Años para recuperar la inversión = inversión ÷ ahorro anual (sin descontar el valor del dinero en el tiempo).</li>
      </ul>
    </ca-method>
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
  protected readonly fuentes = [{ label: 'Cálculo propio con los supuestos que introduces (código abierto en libs/calculators)' }];
}
