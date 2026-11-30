import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { CaLineChart } from '@ca/ui';
import { fold, formatNumber } from '@ca/utilities';
import { DINERO, RECAUDACION } from '../core/editorial';

export interface DetalleGasto {
  execution: {
    source: string;
    contrast: string;
    rows: [string, number, number | null, number | null][];
    months: [string, number, number, number][];
    initial: {
      source: string;
      year: string;
      values: number[];
      financial: number;
      total: number;
      years: string[];
      nonFinancial: number[];
      transfers: [string, number][];
    };
  };
  personnel: { source: string; headcountSource: string; headcount: [string, number][]; total: number; rows: [string, number, number][] };
  contracts: {
    source: string;
    rows: [string, number, number][];
    examples: [string, string, string, string, number, string][];
    quarterly: {
      source: string;
      years: number[];
      tenders: number[][];
      awards: number[][];
      sectors: [string, number, number][];
      concurrence: [string, number][];
    };
  };
  cooperation: { source: string; rows: [string, number][] };
  grantGroups: { name: string; source: string; rows: [string, string, number][] }[];
}

const M = (v: number | null | undefined) => (v === null || v === undefined ? 'Sin dato' : formatNumber(v, 1) + ' M€');
const E = (v: number) => formatNumber(v, 2) + ' €';

/** «El detalle del dinero» de la V10 (cuentas.js, `audit`): cada bloque se despliega con sus fuentes. */
@Component({
  selector: 'ca-cuentas-detalle',
  imports: [CaLineChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let a = d();
    @let e = a.execution;
    @let i = e.initial;
    <details class="ca-card ca-detail" [open]="abierto() === 'ejecucion'">
      <summary>
        <span><strong>Ejecución real del Estado</strong><small>Pagos no financieros · 2025 (aprox.)</small></span
        ><b>{{ m(din.pagado) }}</b>
      </summary>
      <p>
        Estado, capítulos 1–7. Cierre de diciembre de 2025. Crédito de partida según la SEPG y ejecución aproximada redondeada a partir de los cuadros de la
        IGAE.
      </p>
      <div class="ca-grid">
        <div class="ca-card">
          <span class="ca-muted">Crédito de partida prorrogado</span>
          <div class="ca-metric">{{ m(i.values.at(-1)) }}</div>
        </div>
        <div class="ca-card">
          <span class="ca-muted">Crédito definitivo</span>
          <div class="ca-metric">{{ m(din.creditoDefinitivo) }}</div>
        </div>
        <div class="ca-card">
          <span class="ca-muted">Pagado</span>
          <div class="ca-metric">{{ m(din.pagado) }}</div>
        </div>
      </div>
      <p class="ca-muted">
        El crédito disponible aumentó aproximadamente un {{ n((din.creditoDefinitivo / (i.values.at(-1) ?? 1) - 1) * 100) }} % sobre la prórroga. Se
        reconocieron obligaciones por unos {{ m(din.obligaciones) }} (96,7 % del crédito definitivo).
      </p>
      <div class="ca-scroll">
        <table class="ca-table">
          <thead>
            <tr>
              <th>Partida</th>
              <th class="num">Prórroga</th>
              <th class="num">Crédito definitivo</th>
              <th class="num">Obligaciones</th>
              <th class="num">Pagos</th>
              <th class="num">% obligación</th>
            </tr>
          </thead>
          <tbody>
            @for (r of e.rows; track r[0]; let j = $index) {
              <tr>
                <td>{{ r[0] }}</td>
                <td class="num">{{ m(i.values[j]) }}</td>
                <td class="num">{{ m(r[1]) }}</td>
                <td class="num">{{ m(r[2]) }}</td>
                <td class="num">{{ m(r[3]) }}</td>
                <td class="num">{{ r[2] === null ? 'Sin dato' : n((r[2] * 100) / r[1]) + ' %' }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <p class="ca-muted">
        Los importes excluyen operaciones financieras y no deben sumarse al gasto consolidado COFOG. El presupuesto de partida se ha transcrito de la SEPG; una
        fuente secundaria reproduce los datos de ejecución de la IGAE.
      </p>
      <p class="ca-sources-row">
        <a [href]="i.source" target="_blank" rel="noopener">SEPG · presupuesto del Estado, cuadro 2.1</a>
        <a [href]="e.source" target="_blank" rel="noopener">IGAE · cuadro original XLSX</a>
        <a [href]="e.contrast" target="_blank" rel="noopener">Contraste y transcripción</a>
      </p>
    </details>

    <details class="ca-card ca-detail">
      <summary>
        <span><strong>Presupuestos y prórrogas</strong><small>Estado · presupuesto prorrogado 2025 · incluye capítulos 8 y 9</small></span
        ><b>{{ m(i.total) }}</b>
      </summary>
      <p>
        La prórroga automática mantiene el presupuesto previo hasta la aprobación de uno nuevo, con las adaptaciones que procedan. La autorización de crédito no
        prueba cuánto se ha gastado. En 2025, el total presupuestado comprende {{ m(i.values.at(-1)) }} no financieros y {{ m(i.financial) }} financieros.
      </p>
      <ca-line-chart
        title="Crédito no financiero según el presupuesto de partida"
        unit="Millones de euros corrientes · P = presupuesto prorrogado"
        [digits]="0"
        [includeZero]="true"
        [series]="[{ name: 'Crédito no financiero', kind: 'oficial', points: presupuestos() }]"
      />
      <p class="ca-muted">
        Las columnas 2018-P y 2023-P identifican la versión prorrogada del presupuesto de esos años, no nuevos ejercicios. No sumar estos créditos como gasto.
      </p>
      <details>
        <summary>Transferencias del Estado por destino en la prórroga de 2025</summary>
        <table class="ca-table">
          <thead>
            <tr>
              <th>Destino</th>
              <th class="num">Crédito autorizado</th>
            </tr>
          </thead>
          <tbody>
            @for (t of i.transfers; track t[0]) {
              <tr>
                <td>{{ t[0] }}</td>
                <td class="num">{{ m(t[1]) }}</td>
              </tr>
            }
          </tbody>
        </table>
        <p>
          Son partidas presupuestadas corrientes y de capital, no pagos. Las transferencias al exterior incluyen distintos compromisos, entre ellos aportaciones
          internacionales; no equivalen a presupuestos de cooperación.
        </p>
      </details>
      <p class="ca-sources-row">
        <a [href]="i.source" target="_blank" rel="noopener">SEPG · cuadros 2.1 y 2.2.1</a>
        <a [href]="din.prorroga2025" target="_blank" rel="noopener">Documentación de la prórroga 2025</a>
      </p>
    </details>

    <details class="ca-card ca-detail">
      <summary>
        <span><strong>Modificaciones y tesorería</strong><small>Aumento del crédito vigente entre enero y diciembre de 2025 (aprox.)</small></span
        ><b>{{ m(din.aumentoCredito) }}</b>
      </summary>
      <p>Crédito vigente y ejecución acumulada durante el año. El cambio entre cortes no identifica cada modificación de crédito.</p>
      <div class="ca-scroll">
        <table class="ca-table">
          <thead>
            <tr>
              <th>Mes 2025</th>
              <th class="num">Crédito vigente</th>
              <th class="num">Obligación neta</th>
              <th class="num">Pago corriente</th>
            </tr>
          </thead>
          <tbody>
            @for (r of e.months; track r[0]) {
              <tr>
                <td>{{ r[0] }}</td>
                <td class="num">{{ m(r[1]) }}</td>
                <td class="num">{{ m(r[2]) }}</td>
                <td class="num">{{ m(r[3]) }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <p class="ca-sources-row">
        <a [href]="e.source" target="_blank" rel="noopener">IGAE · diciembre</a>
        <a [href]="e.contrast" target="_blank" rel="noopener">Serie mensual reproducida</a>
      </p>
    </details>

    <details class="ca-card ca-detail" [open]="abierto() === 'subvenciones'">
      <summary>
        <span><strong>Subvenciones y destinatarios</strong><small>Selección de normas de 2026 · límites autorizados</small></span
        ><b>{{ totalPartidas() }} partidas reguladas</b>
      </summary>
      <p>
        Importes máximos regulados; los pagos requieren justificantes adicionales. Selección de normas, no ranking nacional. Una norma posterior puede modificar
        otra: no se deben sumar automáticamente importes repetidos.
      </p>
      <div class="ca-grid">
        <label class="ca-field"
          ><span>Norma</span>
          <select (change)="grupo.set($any($event.target).value); limite.set(20)">
            <option value="all">Todas</option>
            @for (g of a.grantGroups; track g.name; let j = $index) {
              <option [value]="j">{{ g.name }}</option>
            }
          </select></label
        >
        <label class="ca-field"
          ><span>Buscar beneficiario o finalidad</span
          ><input type="search" placeholder="Madrid, vivienda, DANA…" (input)="qSub.set($any($event.target).value); limite.set(20)"
        /></label>
      </div>
      <p class="ca-muted">Mostrando {{ subvenciones().slice(0, limite()).length }} de {{ subvenciones().length }} partidas documentadas</p>
      <div class="ca-scroll">
        <table class="ca-table">
          <thead>
            <tr>
              <th>Beneficiario</th>
              <th>Finalidad</th>
              <th class="num">Importe regulado</th>
              <th>Norma</th>
            </tr>
          </thead>
          <tbody>
            @for (r of subvenciones().slice(0, limite()); track $index) {
              <tr>
                <td>{{ r[0] }}</td>
                <td>{{ r[1] }}</td>
                <td class="num">{{ eur(r[2]) }}</td>
                <td>
                  <a [href]="r[4]" target="_blank" rel="noopener">{{ r[3] }}</a>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      @if (subvenciones().length > limite()) {
        <button type="button" class="ca-button secondary" (click)="limite.set(limite() + 20)">Mostrar 20 más</button>
      }
      <p class="ca-sources-row"><a [href]="din.bdns" target="_blank" rel="noopener">BDNS · registro de concesiones</a></p>
    </details>

    <details class="ca-card ca-detail" [open]="abierto() === 'contratos'">
      <summary>
        <span><strong>Contratos públicos</strong><small>Adjudicado · últimos 4 trimestres hasta septiembre de 2026</small></span
        ><b>{{ m(din.contratosAdjudicados4T) }}</b>
      </summary>
      @let q = a.contracts.quarterly;
      <p>
        La OIReScon recopila datos de plataformas estatales y autonómicas. Adjudicar un contrato no acredita que se haya pagado. Los importes agregados de
        contratación excluyen impuestos.
      </p>
      <div class="ca-grid">
        <div class="ca-card">
          <span class="ca-muted">Licitado · 3T 2026</span>
          <div class="ca-metric">{{ m(din.licitado3T) }}</div>
          <small>+{{ n(din.licitado3TVar, 2) }} % frente al 3T 2025</small>
        </div>
        <div class="ca-card">
          <span class="ca-muted">Adjudicado · 3T 2026</span>
          <div class="ca-metric">{{ m(din.adjudicado3T) }}</div>
          <small>{{ n(din.adjudicado3TVar, 2) }} % frente al 3T 2025</small>
        </div>
        <div class="ca-card">
          <span class="ca-muted">Licitadores por contrato</span>
          <div class="ca-metric">{{ n(din.licitadores3T, 2) }}</div>
          <small>{{ n(din.licitadores2T, 2) }} en el 2T 2026</small>
        </div>
      </div>
      <table class="ca-table">
        <thead>
          <tr>
            <th>Sector · 3T 2026</th>
            <th class="num">Licitado</th>
            <th class="num">Adjudicado</th>
          </tr>
        </thead>
        <tbody>
          @for (r of q.sectors; track r[0]) {
            <tr>
              <td>{{ r[0] }}</td>
              <td class="num">{{ m(r[1]) }}</td>
              <td class="num">{{ m(r[2]) }}</td>
            </tr>
          }
        </tbody>
      </table>
      <ca-line-chart
        title="Contratación pública por trimestre"
        unit="Millones de euros sin impuestos · OIReScon"
        [digits]="0"
        [includeZero]="true"
        [series]="trimestral()"
      />
      <details>
        <summary>Concurrencia por tipo de contrato · 3T 2026</summary>
        <table class="ca-table">
          <thead>
            <tr>
              <th>Tipo</th>
              <th class="num">Licitadores por contrato</th>
            </tr>
          </thead>
          <tbody>
            @for (r of q.concurrence; track r[0]) {
              <tr>
                <td>{{ r[0] }}</td>
                <td class="num">{{ n(r[1], 2) }}</td>
              </tr>
            }
          </tbody>
        </table>
        <p class="ca-muted">El número de ofertas puede ayudar a detectar mercados con menor competencia; no demuestra irregularidad por sí solo.</p>
      </details>
      <details>
        <summary>Cierre de 2025 según la publicación de diciembre</summary>
        <table class="ca-table">
          <thead>
            <tr>
              <th>Sector</th>
              <th class="num">Licitado</th>
              <th class="num">Adjudicado</th>
            </tr>
          </thead>
          <tbody>
            @for (r of a.contracts.rows; track r[0]) {
              <tr>
                <td>{{ r[0] }}</td>
                <td class="num">{{ m(r[1]) }}</td>
                <td class="num">{{ m(r[2]) }}</td>
              </tr>
            }
          </tbody>
        </table>
        <p>
          La publicación de septiembre de 2026 revisa algunos importes de 2025, por lo que los totales pueden diferir.
          <a [href]="a.contracts.source" target="_blank" rel="noopener">OIReScon · informe 4T 2025</a>
        </p>
      </details>
      <h3>Ejemplos de expedientes formalizados</h3>
      <label class="ca-field"
        ><span>Buscar contrato</span><input type="search" placeholder="Seguro, sanidad, proveedor…" (input)="qCon.set($any($event.target).value)"
      /></label>
      <div class="ca-scroll">
        <table class="ca-table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Organismo</th>
              <th>Adjudicatario</th>
              <th>Objeto</th>
              <th class="num">Importe</th>
              <th>Expediente</th>
            </tr>
          </thead>
          <tbody>
            @for (r of contratos(); track $index) {
              <tr>
                <td>{{ r[0] }}</td>
                <td>{{ r[1] }}</td>
                <td>{{ r[2] }}</td>
                <td>{{ r[3] }}</td>
                <td class="num">{{ eur(r[4]) }}</td>
                <td><a [href]="r[5]" target="_blank" rel="noopener">BOE</a></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <p class="ca-sources-row">
        <a [href]="q.source" target="_blank" rel="noopener">OIReScon · último informe</a>
        <a [href]="din.contratacion" target="_blank" rel="noopener">Plataforma de contratación</a>
      </p>
    </details>

    <details class="ca-card ca-detail">
      <summary>
        <span><strong>Altos cargos y personal eventual</strong><small>Pagos de personal eventual del Estado · 2025</small></span
        ><b>{{ m(din.eventuales2025) }}</b>
      </summary>
      @let p = a.personnel;
      <div class="ca-grid">
        <div class="ca-card">
          <span class="ca-muted">Personal eventual (ministerios, julio de 2025)</span>
          <div class="ca-metric">{{ n(din.eventualesMinisterios, 0) }}</div>
        </div>
        <div class="ca-card">
          <span class="ca-muted">Pagos a altos cargos · 2025</span>
          <div class="ca-metric">{{ m(din.altosCargos2025) }}</div>
        </div>
        <div class="ca-card">
          <span class="ca-muted">Pagos a personal eventual · 2025</span>
          <div class="ca-metric">{{ m(din.eventuales2025) }}</div>
        </div>
      </div>
      <table class="ca-table">
        <thead>
          <tr>
            <th>Concepto</th>
            <th class="num">Pagos 2024</th>
            <th class="num">Pagos 2025</th>
          </tr>
        </thead>
        <tbody>
          @for (r of p.rows; track r[0]) {
            <tr>
              <td>{{ r[0] }}</td>
              <td class="num">{{ m(r[1]) }}</td>
              <td class="num">{{ m(r[2]) }}</td>
            </tr>
          }
        </tbody>
      </table>
      <p class="ca-muted">
        IGAE: pagos corrientes y de ejercicios cerrados. Los pagos y el recuento estadístico tienen perímetros distintos. El personal eventual excluye
        funcionarios de carrera que ocupan puestos de confianza; no representa todos los asesores.
      </p>
      <h3>Personal eventual por ministerio</h3>
      <label class="ca-field"
        ><span>Buscar ministerio</span><input type="search" placeholder="Presidencia, Sanidad…" (input)="qMin.set($any($event.target).value)"
      /></label>
      <table class="ca-table">
        <thead>
          <tr>
            <th>Ministerio</th>
            <th class="num">Personas</th>
          </tr>
        </thead>
        <tbody>
          @for (r of ministerios(); track r[0]) {
            <tr>
              <td>{{ r[0] }}</td>
              <td class="num">{{ n(r[1], 0) }}</td>
            </tr>
          }
        </tbody>
      </table>
      <details>
        <summary>Retribución por puesto del Gobierno · 2025</summary>
        <p>
          Cuantías anuales de la tabla retributiva de Hacienda tras el RDL 14/2025. Son importes por puesto; la percepción de una persona puede incluir otros
          conceptos o periodos de servicio.
        </p>
        <table class="ca-table">
          <thead>
            <tr>
              <th>Puesto</th>
              <th class="num">Cuantía anual</th>
            </tr>
          </thead>
          <tbody>
            @for (r of din.retribuciones.rows; track r[0]) {
              <tr>
                <td>{{ r[0] }}</td>
                <td class="num">{{ eur(r[1]) }}</td>
              </tr>
            }
          </tbody>
        </table>
        <p><a [href]="din.retribuciones.source" target="_blank" rel="noopener">Hacienda · tabla del artículo 21</a></p>
      </details>
      <p class="ca-sources-row">
        <a [href]="p.source" target="_blank" rel="noopener">IGAE · página 3</a>
        <a [href]="p.headcountSource" target="_blank" rel="noopener">Registro Central de Personal · tabla 2.3</a>
        <a [href]="din.retribucionesIndividuales" target="_blank" rel="noopener">Retribuciones individuales publicadas</a>
      </p>
    </details>

    <details class="ca-card ca-detail" [open]="abierto() === 'cooperacion'">
      <summary>
        <span><strong>Cooperación internacional</strong><small>Principales receptores bilaterales · 2024</small></span
        ><b>{{ a.cooperation.rows.length }} destinos</b>
      </summary>
      <p>
        Desembolsos brutos bilaterales aproximados en millones de dólares estadounidenses corrientes, leídos de la gráfica de la OCDE. No incluyen toda la ayuda
        multilateral ni representan el total de la cooperación.
      </p>
      <table class="ca-table">
        <thead>
          <tr>
            <th>Receptor</th>
            <th class="num">Desembolso (aprox. M USD)</th>
          </tr>
        </thead>
        <tbody>
          @for (r of a.cooperation.rows; track r[0]) {
            <tr>
              <td>{{ r[0] }}</td>
              <td class="num">{{ n(r[1]) }}</td>
            </tr>
          }
        </tbody>
      </table>
      <p>Para conocer la finalidad de proyectos y beneficiarios concretos, consulta los ejemplos de subvenciones.</p>
      <p class="ca-sources-row">
        <a [href]="a.cooperation.source" target="_blank" rel="noopener">OCDE · perfil de España, gráfica de destinatarios, pág. 13</a>
      </p>
    </details>
    <p class="ca-muted">
      Cobertura de expedientes: ejemplos verificados. No es un listado exhaustivo de toda la contratación, subvenciones o nóminas; los periodos y perímetros son
      distintos.
    </p>
  `,
})
export class CuentasDetalle {
  readonly d = input.required<DetalleGasto>();
  /** Bloque que se abre al llegar desde el buscador (`?detalle=`). */
  readonly abierto = input<string | undefined>();
  protected readonly din = DINERO;
  protected readonly recaudacion = RECAUDACION;
  protected readonly grupo = signal('all');
  protected readonly qSub = signal('');
  protected readonly qCon = signal('');
  protected readonly qMin = signal('');
  protected readonly limite = signal(20);
  protected readonly totalPartidas = computed(() => this.d().grantGroups.reduce((n, g) => n + g.rows.length, 0));
  protected readonly subvenciones = computed(() => {
    const q = fold(this.qSub());
    return this.d()
      .grantGroups.flatMap((g, j) =>
        (this.grupo() === 'all' || this.grupo() === String(j) ? g.rows : [])
          .filter((r) => fold(r[0] + ' ' + r[1] + ' ' + g.name).includes(q))
          .map((r) => [r[0], r[1], r[2], g.name, g.source] as [string, string, number, string, string]),
      )
      .sort((a, b) => b[2] - a[2]);
  });
  protected readonly contratos = computed(() => this.d().contracts.examples.filter((r) => fold(r.slice(0, 4).join(' ')).includes(fold(this.qCon()))));
  protected readonly ministerios = computed(() => this.d().personnel.headcount.filter((r) => fold(r[0]).includes(fold(this.qMin()))));
  protected readonly presupuestos = computed(() =>
    this.d().execution.initial.years.map((label, j) => ({ label, value: this.d().execution.initial.nonFinancial[j] ?? null })),
  );
  protected readonly trimestral = computed(() => {
    const q = this.d().contracts.quarterly;
    const labels = q.years.flatMap((y) => [1, 2, 3, 4].map((t) => `${y} T${t}`));
    const flat = (m: number[][]) => q.years.flatMap((_, j) => [0, 1, 2, 3].map((k) => m[j]?.[k] ?? null));
    const lic = flat(q.tenders);
    const adj = flat(q.awards);
    return [
      { name: 'Licitado', kind: 'oficial' as const, points: labels.map((label, i) => ({ label, value: lic[i] })) },
      { name: 'Adjudicado', kind: 'oficial' as const, points: labels.map((label, i) => ({ label, value: adj[i] })) },
    ];
  });
  protected m = M;
  protected eur = E;
  protected n = (v: number, d = 1) => formatNumber(v, d);
}
