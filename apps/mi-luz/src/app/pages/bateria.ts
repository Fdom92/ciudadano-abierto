import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { bateriaRespaldo } from '@ca/calculators';
import { CaEspera, CaNumber, CaResultHero, CaSiguiente, CaSources, CaTool, Paso } from '@ca/ui';
import { formatNumber } from '@ca/utilities';

/** Batería para cubrir lo imprescindible durante un corte de luz (modo respaldo o isla de una instalación con placas). */
@Component({
  selector: 'ca-bateria',
  imports: [CaTool, CaEspera, CaNumber, CaResultHero, CaSiguiente, CaSources],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Qué batería necesito si se va la luz?"
      intro="Suma lo imprescindible que quieres mantener encendido y durante cuántas horas."
      afinar="Afinar: la ficha de tu batería"
      detalle="Cómo se calcula"
      [nota]="listo() ? 'Estimación: confirma con tu instalador que el inversor tiene modo respaldo (o isla).' : ''"
    >
      <ng-container caCampos>
        <ca-number
          label="Lo imprescindible encendido a la vez"
          unit="W"
          [min]="0"
          [vacio]="true"
          placeholder="Por ejemplo, nevera, luces y router"
          [(value)]="consumo"
          help="Suma los vatios de cada aparato: vienen en su etiqueta o en su manual."
        />
        <ca-number label="Horas que quieres cubrir" [min]="1" [max]="72" [(value)]="horas" />
      </ng-container>
      <ng-container caAfinar>
        <ca-number
          label="Descarga útil de la batería"
          unit="%"
          [min]="1"
          [max]="100"
          [(value)]="descarga"
          help="La parte de su capacidad que se puede usar. Viene en la ficha técnica; si no la sabes, déjalo en 100."
        />
      </ng-container>
      <ng-container caResultado>
        @if (!listo()) {
          <ca-espera><p>Escribe los vatios de lo imprescindible y aquí verás qué batería necesitas.</p></ca-espera>
        } @else {
          <ca-result-hero
            [value]="num(r().capacidadKwh, 1) + ' kWh'"
            label="de batería, como mínimo"
            [note]="
              'Para ' +
              num(consumo()) +
              ' W durante ' +
              num(horas()) +
              ' horas (' +
              num(r().energiaKwh, 1) +
              ' kWh). El inversor debe dar al menos ' +
              num(r().potenciaInversorW) +
              ' W en modo respaldo.'
            "
            kind="calculo"
          />
        }
      </ng-container>
      <div caDetalle>
        <ul class="ca-muted">
          <li>Energía = vatios × horas ÷ 1.000 (kWh).</li>
          <li>Capacidad de la batería = energía ÷ descarga útil: si solo se puede usar el 80 %, hace falta una batería mayor.</li>
          <li>
            No incluye las pérdidas del inversor ni los picos de arranque de algunos aparatos (como la nevera), ni lo que las placas produzcan durante el corte:
            con sol, la batería dura más.
          </li>
        </ul>
        <ca-sources [sources]="fuentes" />
      </div>
      <ca-siguiente caSiguiente [pasos]="siguiente" />
    </ca-tool>
  `,
})
export class BateriaPage {
  protected readonly consumo = signal(0);
  protected readonly horas = signal(8);
  protected readonly descarga = signal(100);
  protected readonly listo = computed(() => this.consumo() > 0);
  protected readonly r = computed(() => bateriaRespaldo({ consumoW: this.consumo(), horas: this.horas(), descargaUtilPct: this.descarga() }));
  protected readonly siguiente: Paso[] = [
    { texto: '¿Me compensan las placas solares?', href: '#/placas' },
    { texto: 'Prepararte para un apagón', href: '../hogar-preparado/' },
  ];
  protected readonly fuentes = [{ label: 'Cálculo propio con los datos que introduces (código abierto en libs/calculators)' }];
  protected num = (v: number, d = 0) => formatNumber(v, d);
}
