import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { calcularFactura, IMPUESTO_ELECTRICIDAD, IVA, referenciaFuente } from '@ca/calculators';
import { CaAvisoCaducidad, CaBarChart, CaEspera, CaNumber, CaResultHero, CaSiguiente, CaSources, CaTool, Paso } from '@ca/ui';
import { formatEur, formatNumber } from '@ca/utilities';
import { aFactura, Tarifa, TARIFA_INICIAL } from './tarifa';

/** «2026-03-22» → «22/03/2026». */
const fecha = (iso: string) => iso.split('-').reverse().join('/');
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

function ayudaImpuestoElectrico(): string {
  const { tipoGeneral, rebajas, rebajasCondicionadas } = IMPUESTO_ELECTRICIDAD;
  const partes = [`El general es ${formatNumber(tipoGeneral, 8)} %.`];
  for (const r of rebajas) partes.push(`Fue del ${formatNumber(r.tipo, 1)} % del ${fecha(r.desde)} al ${fecha(r.hasta)}.`);
  if (rebajasCondicionadas.length) {
    // «agosto, noviembre y diciembre de 2026»: los meses de cada año juntos.
    const porAnio = new Map<string, string[]>();
    for (const r of rebajasCondicionadas) porAnio.set(r.mes.slice(0, 4), [...(porAnio.get(r.mes.slice(0, 4)) ?? []), MESES[Number(r.mes.slice(5, 7)) - 1]]);
    const y = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0]);
    partes.push(`Puede ser menor en ${y([...porAnio].map(([anio, meses]) => `${y(meses)} de ${anio}`))} si la luz sube mucho.`);
  }
  partes.push('Copia el de tu factura; pon 0 para verla sin este impuesto.');
  return partes.join(' ');
}

@Component({
  selector: 'ca-home',
  imports: [CaAvisoCaducidad, CaTool, CaEspera, CaSiguiente, CaResultHero, CaNumber, CaBarChart, CaSources],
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
          [help]="ayudaImpuesto"
        />
        <ca-number label="Alquiler del contador y otros" unit="€" [value]="t().alquilerContador" (valueChange)="set('alquilerContador', $event)" />
        <ca-number label="IVA" unit="%" [min]="0" [max]="21" [value]="t().ivaPct" (valueChange)="set('ivaPct', $event)" [help]="ayudaIva" />
      </ng-container>
      <ng-container caResultado>
        <ca-aviso-caducidad [cifras]="cifrasLey" />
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
  /** Cifras de la ley que usa el cálculo: si alguna ha caducado, se avisa. */
  protected readonly cifrasLey = [IMPUESTO_ELECTRICIDAD, IVA];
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
  protected readonly fuentes = [IMPUESTO_ELECTRICIDAD.fuente, IVA.fuente].map(referenciaFuente);
  /** Ayudas de los campos, construidas con los tipos y rebajas de la capa de datos. */
  protected readonly ayudaImpuesto = ayudaImpuestoElectrico();
  protected readonly ayudaIva = (() => {
    const r = IVA.electricidadReducido;
    return `General: ${IVA.general} %; ${r.tipo} % del ${fecha(r.desde)} al ${fecha(r.hasta)} con potencia de hasta ${r.potenciaMaximaKw} kW.`;
  })();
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
