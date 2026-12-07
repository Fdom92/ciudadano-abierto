import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  calcularAutonomo,
  COTIZACION_GENERAL,
  IVA,
  RETA,
  RETA_GASTOS_GENERICOS,
  RETENCION_PROFESIONAL,
  TARIFA_PLANA_AUTONOMOS,
  referenciaFuente,
  salarioEquivalente,
  tarifaHoraria,
  TramoReta,
} from '@ca/calculators';
import { CaAvisoCaducidad, CaBarChart, CaEspera, CaNumber, CaResultHero, CaSelect, CaSiguiente, CaSources, CaTool, Option, Paso } from '@ca/ui';
import { formatEur, formatNumber } from '@ca/utilities';

@Component({
  selector: 'ca-home',
  imports: [CaAvisoCaducidad, CaTool, CaEspera, CaSiguiente, CaResultHero, CaNumber, CaSelect, CaSources, CaBarChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Cuánto me queda de verdad como autónomo?"
      intro="Escribe lo que facturas y tus gastos al mes, sin IVA."
      afinar="Afinar: tipo de autónomo, IRPF, IVA y horas facturables"
      detalle="Reparto, tarifa plana, cómo se calcula y fuentes"
      [nota]="listo() ? 'Orientativo: cuota normal por tramos, sin tarifa plana ni bonificaciones.' : ''"
    >
      <ng-container caCampos>
        <ca-number label="Facturación al mes, sin IVA" unit="€" [min]="0" [vacio]="true" placeholder="Por ejemplo, 3000" [(value)]="facturacion" />
        <ca-number label="Gastos de la actividad al mes, sin IVA" unit="€" [min]="0" [(value)]="gastos" />
      </ng-container>
      <ng-container caAfinar>
        <ca-select label="Para elegir tu tramo se descuenta un" [options]="deducciones" [(value)]="deduccion" [help]="ayudaDeduccion" />
        <ca-number
          label="Reserva para IRPF sobre el beneficio"
          unit="%"
          [min]="0"
          [max]="60"
          [(value)]="provision"
          [help]="'Lo que apartas para la renta. La retención en facturas es del ' + retGeneral + ' % (' + retInicio + ' % al empezar), pero es un adelanto.'"
        />
        <ca-number label="IVA de tus gastos que puedes deducir, al mes" unit="€" [min]="0" [(value)]="ivaSoportado" />
        <ca-number
          label="Tipo de IVA que cobras"
          unit="%"
          [min]="0"
          [max]="21"
          [(value)]="iva"
          [help]="ivaGeneral + ' % es el general. Pon 0 si tu actividad está exenta.'"
        />
        <ca-number label="Horas que facturas al mes" [min]="1" [max]="400" [(value)]="horas" />
      </ng-container>
      <ng-container caResultado>
        <ca-aviso-caducidad [cifras]="cifrasLey" />
        @if (!listo()) {
          <ca-espera><p>Escribe lo que facturas al mes y aquí verás lo que te queda después de cuota, IVA e IRPF.</p></ca-espera>
        } @else {
          <ca-result-hero
            [value]="eur(r().netoMensual)"
            label="te quedan al mes"
            [note]="'Cuota de autónomos: ' + eur(r().cuotaAutonomo) + ' (' + tramo(r().tramo) + '). IVA a ingresar: ' + eur(r().ivaAIngresar) + '.'"
            kind="simulacion"
          />
          <p style="margin:0">
            Para quedarte con esto necesitas cobrar <strong>{{ eurOr(tarifa()) }} la hora</strong> ({{ num(horas()) }} h al mes). Un asalariado con el mismo
            neto tendría un bruto de unos {{ eurOr(equivalente()) }} al año.
          </p>
        }
      </ng-container>
      <div caDetalle>
        @if (listo()) {
          <ca-bar-chart title="A dónde va lo que facturas al mes" unit="Euros al mes" [digits]="0" [items]="reparto()" />
        }
        @if (listo()) {
          <h3>Cómo se elige tu tramo</h3>
          <p>
            Facturas {{ eur(r().facturacion) }} y gastas {{ eur(r().gastos) }}: tu rendimiento es de {{ eur(r().rendimientoNeto) }} al mes. Para elegir el
            tramo, la Seguridad Social le resta un {{ r().deduccionGastosGenericosPct }} % por gastos genéricos y se queda en
            {{ eur(r().rendimientoComputable) }}, que cae en el {{ tramo(r().tramo) }}: {{ rango(r().tramo) }}. Cotizas por la base mínima de ese tramo,
            {{ eur(r().baseCotizacion) }}, al {{ tipoReta }} %. Ese descuento solo sirve para elegir el tramo: lo que te queda se calcula con tu rendimiento
            real.
          </p>
          @if (r().deduccionGastosGenericosPct === 3) {
            <p class="ca-muted">
              Como socio o administrador con control de una sociedad, la ley no te deja cotizar por menos de {{ eur(baseGrupo7) }} al mes (la base mínima del
              grupo 7 del Régimen General), aunque tu tramo tenga una base mínima más baja.
            </p>
          }
        }
        <h3>¿Empiezas? La tarifa plana</h3>
        <p>
          Si te das de alta por primera vez o llevas {{ tp.aniosSinAlta }} años sin estar de alta, pagas una cuota reducida los {{ tp.meses }} primeros meses, y
          otros {{ tp.mesesAdicionales }} si ganas menos del salario mínimo anual ({{ tp.mesesColectivosProtegidos.join(' y ') }} meses con discapacidad del
          {{ tp.discapacidadMinima }} % o más, o siendo víctima de violencia de género o de terrorismo). Se pide al darte de alta.
          @if (tp.cuantiaMensual === null) {
            No hemos encontrado su importe para {{ tp.ejercicio }} en el BOE (de {{ tp.cuantiaAnterior.desde }} a {{ tp.cuantiaAnterior.hasta }} fue de
            {{ eurRedondo(tp.cuantiaAnterior.importe) }} al mes): confírmalo con la Seguridad Social.
          } @else {
            En {{ tp.ejercicio }} es de {{ eurRedondo(tp.cuantiaMensual) }} al mes.
          }
        </p>
        <p class="ca-muted">
          La cuota sale de la tabla de tramos por rendimiento neto de {{ ejercicioReta }}, tras el descuento por gastos genéricos; el IVA cobrado a tus clientes
          no es ingreso tuyo; la reserva de IRPF es el porcentaje que eliges, no el impuesto final. El salario equivalente supone 14 pagas y sin hijos, y no
          incluye vacaciones pagadas ni indemnizaciones.
        </p>
        <ca-sources [sources]="fuentes" updated="2026-11-30" />
      </div>
      <ca-siguiente caSiguiente [pasos]="siguiente" />
    </ca-tool>
  `,
})
export class HomePage {
  /** Cifras de la ley que usa el cálculo: si alguna ha caducado, se avisa. */
  protected readonly cifrasLey = [RETA, RETA_GASTOS_GENERICOS, IVA, RETENCION_PROFESIONAL, TARIFA_PLANA_AUTONOMOS, COTIZACION_GENERAL];
  protected readonly facturacion = signal(0);
  protected readonly listo = computed(() => this.facturacion() > 0);
  protected readonly siguiente: Paso[] = [
    { texto: 'Comparar con un sueldo por cuenta ajena', href: '../mi-nomina/' },
    { texto: 'Organizar tus gastos de casa', href: '../economia-familiar/' },
  ];
  protected readonly gastos = signal(400);
  protected readonly ivaSoportado = signal(60);
  protected readonly iva = signal<number>(IVA.general);
  protected readonly provision = signal(20);
  protected readonly horas = signal(100);
  protected readonly deduccion = signal<number>(RETA_GASTOS_GENERICOS.general);
  protected readonly deducciones: Option<number>[] = [
    { value: RETA_GASTOS_GENERICOS.general, label: `${RETA_GASTOS_GENERICOS.general} %: autónomo persona física (lo general)` },
    { value: RETA_GASTOS_GENERICOS.societario, label: `${RETA_GASTOS_GENERICOS.societario} %: socio o administrador con control de una sociedad` },
  ];
  protected readonly ayudaDeduccion =
    `La ley resta este porcentaje de gastos genéricos a tu rendimiento solo para elegir el tramo de cotización (art. 308 LGSS). ` +
    `Es el ${RETA_GASTOS_GENERICOS.societario} % si eres administrador o socio con control de una sociedad, o socio de una sociedad laboral ` +
    `con al menos el 50 % en familia; en el resto de casos, el ${RETA_GASTOS_GENERICOS.general} %.`;
  protected readonly ivaGeneral = IVA.general;
  protected readonly tp = TARIFA_PLANA_AUTONOMOS;
  protected readonly ejercicioReta = RETA.ejercicio;
  protected readonly tipoReta = formatNumber(RETA.tipoTotal, 2);
  protected readonly baseGrupo7 = COTIZACION_GENERAL.baseMinimaGrupo7;
  protected readonly retGeneral = RETENCION_PROFESIONAL.general;
  protected readonly retInicio = RETENCION_PROFESIONAL.inicioActividad;
  protected readonly r = computed(() =>
    calcularAutonomo({
      facturacionMensual: this.facturacion(),
      gastosMensuales: this.gastos(),
      ivaSoportadoMensual: this.ivaSoportado(),
      ivaPct: this.iva(),
      provisionIrpfPct: this.provision(),
      deduccionGastosGenericosPct: this.deduccion(),
    }),
  );
  protected readonly tarifa = computed(() => tarifaHoraria(this.r().netoMensual, this.gastos(), this.provision(), this.horas(), this.deduccion()));
  protected readonly equivalente = computed(() =>
    salarioEquivalente(this.r().netoAnual, { pagas: 14, duracion: 'indefinido', anioNacimiento: 1990, situacionFamiliar: 3 }),
  );
  protected readonly reparto = computed(() => [
    { label: 'Neto para ti', value: this.r().netoMensual },
    { label: 'Gastos de la actividad', value: this.r().gastos },
    { label: 'Cuota de autónomos', value: this.r().cuotaAutonomo },
    { label: 'Reserva para IRPF', value: this.r().provisionIrpf, kind: 'simulacion' as const },
  ]);
  protected readonly fuentes = [
    ...[RETA.fuente, RETA_GASTOS_GENERICOS.fuente, IVA.fuente, RETENCION_PROFESIONAL.fuente].map(referenciaFuente),
    { label: 'BOE · Ley 20/2007 del Estatuto del Trabajo Autónomo, art. 38 ter', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2007-13409#a3-5' },
    { label: 'BOE · Real Decreto-ley 13/2022, disposición transitoria quinta', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2022-12482#dt-5' },
  ];
  protected eur = (v: number) => formatEur(v);
  /** Importe sin «,00» cuando es redondo, para el texto. */
  protected eurRedondo = (v: number) => formatEur(v, Number.isInteger(v) ? 0 : 2);
  protected eurOr = (v: number | null) => (v === null ? '—' : formatEur(v));
  protected num = (v: number) => formatNumber(v, 0);
  /** Como lo nombra la Orden de cotización: cada tabla numera sus tramos desde 1. */
  protected tramo = (t: TramoReta) => `tramo ${t.numero} de la tabla ${t.tabla}`;
  /** Rango del tramo con los mismos signos que la Orden: el primero de la tabla general empieza en 1.166,70 incluido. */
  protected rango = (t: TramoReta) => {
    if (t.desde === 0) return `hasta ${formatEur(t.hasta)} al mes`;
    const desde = t.tabla === 'general' && t.numero === 1 ? `desde ${formatEur(t.desde)}` : `de más de ${formatEur(t.desde)}`;
    return Number.isFinite(t.hasta) ? `${desde} hasta ${formatEur(t.hasta)} al mes` : `más de ${formatEur(t.desde)} al mes`;
  };
}
