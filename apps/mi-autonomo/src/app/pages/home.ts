import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { calcularAutonomo, IVA_2026, RETA_2026, RETENCION_PROFESIONAL_2026, referenciaFuente, salarioEquivalente, tarifaHoraria } from '@ca/calculators';
import { CaBarChart, CaEspera, CaNumber, CaResultHero, CaSiguiente, CaSources, CaTool, Paso } from '@ca/ui';
import { formatEur, formatNumber } from '@ca/utilities';

@Component({
  selector: 'ca-home',
  imports: [CaTool, CaEspera, CaSiguiente, CaResultHero, CaNumber, CaSources, CaBarChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-tool
      titulo="¿Cuánto me queda de verdad como autónomo?"
      intro="Escribe lo que facturas y tus gastos al mes, sin IVA."
      afinar="Afinar: IRPF, IVA y horas facturables"
      detalle="Reparto, tarifa plana, cómo se calcula y fuentes"
      [nota]="listo() ? 'Orientativo: cuota normal por tramos, sin tarifa plana ni bonificaciones.' : ''"
    >
      <ng-container caCampos>
        <ca-number label="Facturación al mes, sin IVA" unit="€" [min]="0" [vacio]="true" placeholder="Por ejemplo, 3000" [(value)]="facturacion" />
        <ca-number label="Gastos de la actividad al mes, sin IVA" unit="€" [min]="0" [(value)]="gastos" />
      </ng-container>
      <ng-container caAfinar>
        <ca-number
          label="Reserva para IRPF sobre el beneficio"
          unit="%"
          [min]="0"
          [max]="60"
          [(value)]="provision"
          [help]="'Lo que apartas para la renta. La retención en facturas es del ' + retGeneral + ' % (' + retInicio + ' % al empezar), pero es un adelanto.'"
        />
        <ca-number label="IVA de tus gastos que puedes deducir, al mes" unit="€" [min]="0" [(value)]="ivaSoportado" />
        <ca-number label="Tipo de IVA que cobras" unit="%" [min]="0" [max]="21" [(value)]="iva" help="21 % es el general. Pon 0 si tu actividad está exenta." />
        <ca-number label="Horas que facturas al mes" [min]="1" [max]="400" [(value)]="horas" />
      </ng-container>
      <ng-container caResultado>
        @if (!listo()) {
          <ca-espera><p>Escribe lo que facturas al mes y aquí verás lo que te queda después de cuota, IVA e IRPF.</p></ca-espera>
        } @else {
          <ca-result-hero
            [value]="eur(r().netoMensual)"
            label="te quedan al mes"
            [note]="'Cuota de autónomos: ' + eur(r().cuotaAutonomo) + ' (tramo ' + r().tramo.indice + '). IVA a ingresar: ' + eur(r().ivaAIngresar) + '.'"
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
        <h3>¿Empiezas? La tarifa plana</h3>
        <p>
          Si te das de alta por primera vez o llevas dos años sin estar de alta, pagas una cuota reducida los 12 primeros meses, y otros 12 si ganas menos del
          salario mínimo anual (24 y 36 meses con discapacidad del 33 % o más, o siendo víctima de violencia de género o de terrorismo). Se pide al darte de
          alta. No hemos encontrado su importe para 2026 en el BOE (de 2023 a 2025 fue de 80 € al mes): confírmalo con la Seguridad Social.
        </p>
        <p class="ca-muted">
          La cuota sale de la tabla de tramos por rendimiento neto de 2026; el IVA cobrado a tus clientes no es ingreso tuyo; la reserva de IRPF es el
          porcentaje que eliges, no el impuesto final. El salario equivalente supone 14 pagas y sin hijos, y no incluye vacaciones pagadas ni indemnizaciones.
        </p>
        <ca-sources [sources]="fuentes" updated="2026-11-30" />
      </div>
      <ca-siguiente caSiguiente [pasos]="siguiente" />
    </ca-tool>
  `,
})
export class HomePage {
  protected readonly facturacion = signal(0);
  protected readonly listo = computed(() => this.facturacion() > 0);
  protected readonly siguiente: Paso[] = [
    { texto: 'Comparar con un sueldo por cuenta ajena', href: '../mi-nomina/' },
    { texto: 'Organizar tus gastos de casa', href: '../economia-familiar/' },
  ];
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
