import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { EntradaFactura } from '@ca/calculators';
import { CaNumber } from '@ca/ui';

/** Datos de una factura tal como aparecen en el recibo. */
export interface Tarifa {
  dias: number;
  kwh: number;
  precioKwh: number;
  potenciaKw: number;
  precioKwDia: number;
  impuestoElectricoPct: number;
  alquilerContador: number;
  ivaPct: number;
}

export const TARIFA_INICIAL: Tarifa = {
  dias: 30,
  kwh: 270,
  precioKwh: 0.13,
  potenciaKw: 4.6,
  precioKwDia: 0.1,
  impuestoElectricoPct: 0,
  alquilerContador: 0.8,
  ivaPct: 21,
};

export function aFactura(t: Tarifa): EntradaFactura {
  return {
    dias: t.dias,
    energia: [{ periodo: 'Energía', kwh: t.kwh, precioKwh: t.precioKwh }],
    potencia: [{ periodo: 'Potencia', kw: t.potenciaKw, precioKwDia: t.precioKwDia }],
    impuestoElectricoPct: t.impuestoElectricoPct,
    otros: t.alquilerContador ? [{ concepto: 'Alquiler del contador', importe: t.alquilerContador }] : [],
    ivaPct: t.ivaPct,
  };
}

@Component({
  selector: 'ca-tarifa-form',
  imports: [CaNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ca-form">
      @if (!soloPrecios()) {
        <ca-number label="Días facturados" [min]="1" [max]="366" [value]="t().dias" (valueChange)="set('dias', $event)" />
        <ca-number label="Consumo" unit="kWh" [min]="0" [value]="t().kwh" (valueChange)="set('kwh', $event)" />
        <ca-number label="Potencia contratada" unit="kW" [min]="0" [value]="t().potenciaKw" (valueChange)="set('potenciaKw', $event)" />
      }
      <ca-number label="Precio de la energía" unit="€/kWh" [min]="0" [value]="t().precioKwh" (valueChange)="set('precioKwh', $event)" />
      <ca-number label="Precio de la potencia" unit="€/kW y día" [min]="0" [value]="t().precioKwDia" (valueChange)="set('precioKwDia', $event)" />
      <details class="ca-more">
        <summary>Más opciones: impuesto eléctrico, contador e IVA</summary>
        <ca-number
          label="Impuesto eléctrico"
          unit="%"
          [min]="0"
          [max]="100"
          [value]="t().impuestoElectricoPct"
          (valueChange)="set('impuestoElectricoPct', $event)"
          help="Copia el porcentaje que figura en tu factura. No lo rellenamos porque su tipo aún no está verificado."
        />
        <ca-number label="Alquiler del contador y otros conceptos" unit="€" [value]="t().alquilerContador" (valueChange)="set('alquilerContador', $event)" />
        <ca-number
          label="IVA"
          unit="%"
          [min]="0"
          [max]="21"
          [value]="t().ivaPct"
          (valueChange)="set('ivaPct', $event)"
          help="En 2026: 21 % con carácter general; 10 % del 22/03 al 31/05 con potencia de hasta 10 kW (AEAT)."
        />
      </details>
    </div>
  `,
})
export class TarifaForm {
  readonly t = model.required<Tarifa>();
  /** En la comparación, el consumo es común y solo cambian los precios. */
  readonly soloPrecios = model(false);
  protected set<K extends keyof Tarifa>(k: K, v: number): void {
    this.t.update((t) => ({ ...t, [k]: v }));
  }
}
