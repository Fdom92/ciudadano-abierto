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
  templateUrl: './cuentas-detalle.html',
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
