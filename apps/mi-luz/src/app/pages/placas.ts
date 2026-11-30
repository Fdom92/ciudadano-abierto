import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { costeConsumo, simularAutoconsumo } from '@ca/calculators';
import { CaEspera, CaNumber, CaResultHero, CaSiguiente, CaSources, CaStat, CaTool, Paso } from '@ca/ui';
import { formatEur, formatNumber, formatPct } from '@ca/utilities';

@Component({
  selector: 'ca-placas',
  imports: [CaTool, CaEspera, CaSiguiente, CaSources, CaNumber, CaStat, CaResultHero],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Cuánto gasto en luz y me compensan las placas solares?"
      intro="Escribe tu consumo de un mes: viene en tu factura, en kWh."
      afinar="Afinar: tu instalación de placas"
      detalle="Más datos y cómo se calcula"
      [nota]="listo() ? 'Simulación: pide la producción de tu tejado a un instalador.' : ''"
    >
      <ng-container caCampos>
        <ca-number label="Consumo de un mes" unit="kWh" [min]="0" [vacio]="true" placeholder="Por ejemplo, 270" [(value)]="kwhMes" />
        <ca-number
          label="Precio medio de la luz"
          unit="€/kWh"
          [min]="0"
          [(value)]="precio"
          help="El total de tu factura dividido entre los kWh. La pestaña «Mi factura» te lo calcula."
        />
      </ng-container>
      <ng-container caAfinar>
        <ca-number label="Potencia de la instalación" unit="kWp" [min]="0" [(value)]="kwp" help="Viene en el presupuesto del instalador." />
        <ca-number label="Producción al año por kWp" unit="kWh/kWp" [min]="0" [(value)]="produccion" help="Depende de dónde vives y de la orientación." />
        <ca-number
          label="Parte de la producción que gastas en el momento"
          unit="%"
          [min]="0"
          [max]="100"
          [(value)]="autoconsumo"
          help="Más alta si hay gente en casa de día."
        />
        <ca-number label="Lo que te pagan por cada kWh que sobra" unit="€/kWh" [min]="0" [(value)]="excedente" />
        <ca-number label="Precio de la instalación" unit="€" [min]="0" [(value)]="inversion" help="Descontadas las ayudas si las tienes." />
        <ca-number label="Mantenimiento al año" unit="€" [min]="0" [(value)]="mantenimiento" />
      </ng-container>
      <ng-container caResultado>
        @if (!listo()) {
          <ca-espera><p>Escribe tu consumo de un mes y aquí verás lo que pagas por la energía y si te compensan las placas.</p></ca-espera>
        } @else {
          <ca-result-hero
            [value]="eur(costeConsumo(kwhMes(), precio()))"
            label="al mes por la energía que consumes"
            [note]="'Al año: ' + eur(costeConsumo(kwhMes() * 12, precio())) + '.'"
            kind="calculo"
          />
          <p style="margin:0">
            @if (s().amortizacionAnios === null) {
              Con unas placas de {{ num(kwp(), 1) }} kWp y {{ eur(inversion()) }} <strong>no recuperarías la inversión</strong> con estos supuestos.
            } @else {
              Con unas placas de {{ num(kwp(), 1) }} kWp y {{ eur(inversion()) }} ahorrarías unos {{ eur(s().ahorroAnual) }} al año y
              <strong>recuperarías la inversión en {{ num(s().amortizacionAnios ?? 0, 1) }} años</strong>.
            }
          </p>
        }
      </ng-container>
      <div caDetalle>
        @if (listo()) {
          <div class="ca-grid">
            <ca-stat label="Producción de las placas al año" [value]="num(s().produccionAnual) + ' kWh'" kind="simulacion" />
            <ca-stat label="Consumo que cubrirían" [value]="pct(s().cobertura)" kind="simulacion" />
          </div>
        }
        <ul class="ca-muted">
          <li>Coste = kWh × precio medio. No separa potencia, impuestos ni contador: para eso, la pestaña «Mi factura».</li>
          <li>Ahorro = lo que gastas al momento × precio + lo que sobra × compensación − mantenimiento.</li>
          <li>Años para recuperarla = precio ÷ ahorro anual. Sin degradación de paneles, cambios de precio ni subvenciones.</li>
        </ul>
        <ca-sources [sources]="fuentes" />
      </div>
      <ca-siguiente caSiguiente [pasos]="siguiente" />
    </ca-tool>
  `,
})
export class PlacasPage {
  protected readonly kwhMes = signal(0);
  protected readonly listo = computed(() => this.kwhMes() > 0);
  protected readonly siguiente: Paso[] = [{ texto: 'Entender tu factura de la luz', href: '#/' }];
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
