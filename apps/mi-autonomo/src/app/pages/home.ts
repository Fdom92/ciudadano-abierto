import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { calcularAutonomo, IVA_2026, RETA_2026, RETENCION_PROFESIONAL_2026, referenciaFuente, salarioEquivalente, tarifaHoraria } from '@ca/calculators';
import { CaBarChart, CaNotice, CaNumber, CaPageHeader, CaSources, CaStat } from '@ca/ui';
import { formatEur, formatNumber } from '@ca/utilities';

@Component({
  selector: 'ca-home',
  imports: [CaPageHeader, CaNotice, CaNumber, CaStat, CaSources, CaBarChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Estimación directa · 2026"
      title="¿Cuánto me queda de verdad como autónomo?"
      intro="Separa lo que facturas de lo que es tuyo: el IVA no es ingreso, la cuota depende de tu rendimiento y conviene reservar para el IRPF."
    />
    <ca-notice kind="estimacion"
      ><p>
        <strong>Orientativo.</strong> Calcula la cuota normal por tramos: no aplica la cuota reducida de inicio («tarifa plana»; ver abajo), otras
        bonificaciones ni gastos de difícil justificación. La reserva para IRPF es un porcentaje que eliges tú; el impuesto real depende de tu declaración.
      </p></ca-notice
    >
    <div class="ca-split ca-result-first">
      <section class="ca-card ca-form" aria-label="Datos">
        <ca-number label="Facturación mensual sin IVA" unit="€" [min]="0" [(value)]="facturacion" />
        <ca-number label="Gastos deducibles mensuales sin IVA" unit="€" [min]="0" [(value)]="gastos" />
        <ca-number
          label="Reserva para IRPF sobre el beneficio"
          unit="%"
          [min]="0"
          [max]="60"
          [(value)]="provision"
          [help]="
            'Referencia: la retención en facturas profesionales es del ' +
            retGeneral +
            ' % (' +
            retInicio +
            ' % en el inicio de actividad), pero es un pago a cuenta, no el impuesto final.'
          "
        />
        <details class="ca-more">
          <summary>Más opciones: IVA y horas facturables</summary>
          <ca-number label="IVA soportado deducible al mes" unit="€" [min]="0" [(value)]="ivaSoportado" />
          <ca-number
            label="Tipo de IVA que repercutes"
            unit="%"
            [min]="0"
            [max]="21"
            [(value)]="iva"
            help="21 % es el tipo general. Pon 0 si tu actividad está exenta."
          />
          <ca-number label="Horas facturables al mes" [min]="1" [max]="400" [(value)]="horas" />
        </details>
      </section>
      <section aria-live="polite">
        <div class="ca-grid">
          <ca-stat label="Neto mensual estimado" [value]="eur(r().netoMensual)" [note]="'Anual: ' + eur(r().netoAnual)" kind="simulacion" />
          <ca-stat
            label="Cuota de autónomos"
            [value]="eur(r().cuotaAutonomo)"
            [note]="'Tramo ' + r().tramo.indice + ' · base ' + eur(r().baseCotizacion)"
            kind="calculo"
          />
          <ca-stat label="IVA a ingresar a Hacienda" [value]="eur(r().ivaAIngresar)" note="Cobrado a tus clientes; no es tuyo" kind="calculo" />
          <ca-stat label="Tarifa por hora para este neto" [value]="eurOr(tarifa())" [note]="'Con ' + num(horas()) + ' h facturables'" kind="calculo" />
        </div>
        <ca-bar-chart title="A dónde va lo que facturas al mes" unit="Euros al mes" [digits]="0" [items]="reparto()" />
        <p>
          Un salario por cuenta ajena con el mismo neto anual (14 pagas, sin hijos) sería de unos <strong>{{ eurOr(equivalente()) }} brutos al año</strong>.
          <span class="ca-muted">Orientativo: el asalariado tiene además vacaciones pagadas, indemnizaciones y otra protección.</span>
        </p>
      </section>
    </div>
    <h2>¿Empiezas como autónomo? La cuota reducida («tarifa plana»)</h2>
    <p>
      Según el artículo 38 ter de la Ley del Estatuto del Trabajo Autónomo, si te das de alta por primera vez o no has estado de alta en los dos años
      anteriores:
    </p>
    <ul>
      <li>Pagas una <strong>cuota reducida durante los 12 primeros meses</strong> naturales completos, sea cual sea tu rendimiento.</li>
      <li>
        Puedes seguir con ella <strong>otros 12 meses</strong> si tus rendimientos netos van a ser inferiores al salario mínimo interprofesional anual. Si al
        final lo superas, se regulariza.
      </li>
      <li>Con una discapacidad del 33 % o más, o si eres víctima de violencia de género o de terrorismo, los periodos son de 24 y 36 meses.</li>
      <li>
        Hay que <strong>pedirla al darte de alta</strong> (y, para el segundo periodo, antes de que empiece, con una declaración de rendimientos previstos).
      </li>
      <li>
        Si ya la disfrutaste en un alta anterior, hacen falta tres años sin estar de alta para volver a tenerla. No la tienen los familiares del autónomo hasta
        segundo grado que se incorporan a su negocio.
      </li>
    </ul>
    <p>
      <strong>¿Cuánto es?</strong> La fija la Ley de Presupuestos de cada año: de 2023 a 2025 fue de 80 € al mes. Para 2026, con los presupuestos prorrogados,
      no hemos encontrado la cuantía publicada en el BOE, así que no la mostramos: confírmala con la Seguridad Social al darte de alta.
    </p>
    <ca-sources [sources]="fuentes" updated="2026-11-30" />
  `,
})
export class HomePage {
  protected readonly facturacion = signal(3000);
  protected readonly gastos = signal(400);
  protected readonly ivaSoportado = signal(60);
  protected readonly iva = signal<number>(IVA_2026.general);
  protected readonly provision = signal(20);
  protected readonly horas = signal(100);
  protected readonly retGeneral = RETENCION_PROFESIONAL_2026.general;
  protected readonly retInicio = RETENCION_PROFESIONAL_2026.inicioActividad;
  protected readonly r = computed(() =>
    calcularAutonomo({
      facturacionMensual: this.facturacion(),
      gastosMensuales: this.gastos(),
      ivaSoportadoMensual: this.ivaSoportado(),
      ivaPct: this.iva(),
      provisionIrpfPct: this.provision(),
    }),
  );
  protected readonly tarifa = computed(() => tarifaHoraria(this.r().netoMensual, this.gastos(), this.provision(), this.horas()));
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
    ...[RETA_2026.fuente, IVA_2026.fuente, RETENCION_PROFESIONAL_2026.fuente].map(referenciaFuente),
    { label: 'BOE · Ley 20/2007 del Estatuto del Trabajo Autónomo, art. 38 ter', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2007-13409#a3-5' },
    { label: 'BOE · Real Decreto-ley 13/2022, disposición transitoria quinta', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-2022-12482#dt-5' },
  ];
  protected eur = (v: number) => formatEur(v);
  protected eurOr = (v: number | null) => (v === null ? '—' : formatEur(v));
  protected num = (v: number) => formatNumber(v, 0);
}
