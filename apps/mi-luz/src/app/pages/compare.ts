import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { compararFacturas, IMPUESTO_ELECTRICIDAD, IVA } from '@ca/calculators';
import { CaAvisoCaducidad, CaCheckbox, CaEspera, CaNumber, CaResultHero, CaTool } from '@ca/ui';
import { formatEur, formatNumber } from '@ca/utilities';
import { aFactura, Tarifa, TARIFA_INICIAL, tiposDeTarifa, vulnerableCambiaIva } from './tarifa';

/** Con el mismo consumo, ¿cuánto se pagaría con cada oferta? */
@Component({
  selector: 'ca-compare',
  imports: [CaTool, CaEspera, CaResultHero, CaNumber, CaCheckbox, CaAvisoCaducidad],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Qué tarifa de luz me sale más barata?"
      intro="Escribe tu consumo y los precios de las dos ofertas."
      afinar="Afinar: potencia, días e impuestos"
      [detalle]="''"
      [nota]="listo() ? nota() : ''"
    >
      <ng-container caCampos>
        <label class="ca-field"
          ><span>Fecha de las facturas</span><input type="date" [value]="comun().fecha" (change)="setComun('fecha', $any($event.target).value)"
        /></label>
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
        @if (vulnerableVisible()) {
          <ca-checkbox
            label="Tengo bono social como vulnerable severo"
            [value]="comun().vulnerableSevero"
            (valueChange)="setComun('vulnerableSevero', $event)"
          />
        }
        <ca-checkbox label="Usar los tipos de mi factura (Canarias, Ceuta, Melilla…)" [value]="manuales()" (valueChange)="setComun('tiposManuales', $event)" />
        @if (manuales()) {
          <ca-number
            label="Impuesto eléctrico"
            unit="%"
            [min]="0"
            [max]="100"
            [value]="comun().impuestoElectricoPct"
            (valueChange)="setComun('impuestoElectricoPct', $event)"
          />
          <ca-number label="IVA o impuesto equivalente" unit="%" [min]="0" [max]="21" [value]="comun().ivaPct" (valueChange)="setComun('ivaPct', $event)" />
        }
      </ng-container>
      <ng-container caResultado>
        <ca-aviso-caducidad [cifras]="cifrasLey" />
        @if (tipos().sinDatos) {
          <p class="ca-tool-pendiente-aviso" role="status">No tenemos los tipos de esa fecha: escribe los de tu factura en «Afinar».</p>
        }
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
          @if (tipos().motivo; as motivo) {
            <p class="ca-muted" style="margin:0">{{ motivo }}</p>
          }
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
  /** Lo que comparten las dos facturas: la fecha decide los impuestos de las dos. */
  protected readonly comun = signal({
    fecha: TARIFA_INICIAL.fecha,
    vulnerableSevero: false,
    tiposManuales: false,
    impuestoElectricoPct: TARIFA_INICIAL.impuestoElectricoPct,
    ivaPct: TARIFA_INICIAL.ivaPct,
  });
  private readonly conComun = (t: Tarifa): Tarifa => ({ ...t, ...this.comun(), dias: this.dias(), kwh: this.kwh(), potenciaKw: this.potencia() });
  protected readonly tipos = computed(() => tiposDeTarifa(this.conComun(this.a())));
  protected readonly manuales = computed(() => this.comun().tiposManuales || this.tipos().sinDatos);
  protected readonly vulnerableVisible = computed(() => this.comun().vulnerableSevero || vulnerableCambiaIva(this.conComun(this.a())));
  protected readonly c = computed(() => compararFacturas(aFactura(this.conComun(this.a())), aFactura(this.conComun(this.b()))));
  protected setComun<K extends keyof ReturnType<typeof this.comun>>(k: K, v: ReturnType<typeof this.comun>[K]): void {
    this.comun.update((c) => ({ ...c, [k]: v }));
  }
  protected set(s: typeof this.a, k: keyof Tarifa, v: number): void {
    s.update((t) => ({ ...t, [k]: v }));
  }
  protected readonly nota = computed(() => {
    const t = this.tipos();
    return (
      `Con impuesto eléctrico del ${formatNumber(t.impuestoElectricoPct, 2)} % e IVA del ${formatNumber(t.ivaPct, 0)} % en las dos. ` +
      'El ahorro anual extrapola el periodo a 365 días; compara facturas de varias estaciones.'
    );
  });
  protected abs = Math.abs;
  protected eur = (v: number) => formatEur(v);
}
