import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { per100 } from '@ca/analysis';
import { CaBarChart, CaLineChart, CaNotice, CaSelect, CaSources, Option } from '@ca/ui';
import { formatNumber } from '@ca/utilities';
import { DATOS_ANALISIS } from '@ca/observatorio';
import { HallazgosView, VistazoView } from '../core/hallazgos-view';
import { VerificacionesView } from '../core/verificaciones-view';
import { PercepcionView } from '../core/percepcion-view';
import { ObservatorioStore, Serie, ultimoIndice } from '../core/data';
import { DINERO, RECAUDACION } from '@ca/observatorio';
import { GOBIERNOS } from '../core/gobiernos';
import { ObsQuestions } from '../core/questions';
import * as modelo from '@ca/observatorio';
import { useData } from '../core/use-data';
import { CuentasDetalle, DetalleGasto } from './cuentas-detalle';

const FINANZAS: [string, string][] = [
  ['presion-fiscal', 'Impuestos y cotizaciones'],
  ['deuda-pib', 'Deuda sobre PIB'],
  ['deuda-euros', 'Deuda en euros'],
  ['saldo-publico', 'Saldo presupuestario'],
  ['ss-cotizaciones', 'Cotizaciones sociales'],
  ['ss-contributivas', 'Pensiones contributivas'],
  ['ss-cobertura', 'Cobertura de pensiones'],
];

/** Gasto en euros corrientes, por habitante o descontando la inflación (IPCA) hasta el último año (cuentas.js, `trend`). */
export function escalarGasto(
  labels: string[],
  values: (number | null)[],
  modo: string,
  poblacion: Map<string, number | null>,
  inflacion: Map<string, number | null>,
  base: string,
): (number | null)[] {
  return labels.map((y, i) => {
    const v = values[i];
    if (v === null || v === undefined) return null;
    if (modo === 'habitante') {
      const p = poblacion.get(y);
      return p && p > 0 ? (v * 1e6) / p : null;
    }
    if (modo === 'real') {
      let f = 1;
      for (let a = +y + 1; a <= +base; a++) {
        const x = inflacion.get(String(a));
        if (typeof x !== 'number') return null;
        f *= 1 + x / 100;
      }
      return v * f;
    }
    return v;
  });
}

@Component({
  selector: 'ca-cuentas',
  imports: [
    VistazoView,
    RouterLink,
    CaNotice,
    CaBarChart,
    CaLineChart,
    CaSelect,
    CaSources,
    ObsQuestions,
    CuentasDetalle,
    HallazgosView,
    VerificacionesView,
    PercepcionView,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cuentas.html',
})
export class CuentasPage {
  /** `?vista=fondo` muestra todo; sin él, el vistazo de una pantalla. */
  readonly vista = input<string>();
  protected readonly aFondo = computed(() => this.vista() === 'fondo');
  /** Desde el buscador: `?partida=GF07` o `?detalle=contratos`. */
  readonly partida = input<string>();
  readonly detalle = input<string>();
  private readonly store = inject(ObservatorioStore);
  protected readonly data = useData(DATOS_ANALISIS);
  protected readonly detalleGasto = resource({ loader: () => this.store.load<DetalleGasto>('detalle-gasto') });
  protected readonly din = DINERO;
  protected readonly rec = RECAUDACION;
  protected readonly modos: Option<string>[] = [
    { value: 'nominal', label: 'Euros corrientes' },
    { value: 'habitante', label: 'Por habitante' },
    { value: 'real', label: 'Descontando la inflación' },
  ];
  protected readonly todas = computed(() => modelo.series(this.data.value()));
  protected readonly cuentas = computed(() => modelo.cuentasPublicas(this.data.value()));
  private readonly tot = computed(() => this.cuentas()?.series.find((s) => s.id === 'TOTAL'));
  private readonly categorias = computed(() => this.cuentas()?.series.filter((s) => /^GF\d{2}$/.test(s.id)) ?? []);
  protected readonly anios = computed<Option<string>[]>(() => {
    const c = this.cuentas();
    const t = this.tot();
    return c && t
      ? c.labels.filter((_, i) => t.values[i] !== null && this.categorias().every((s) => s.values[i] !== null)).map((y) => ({ value: y, label: y }))
      : [];
  });
  protected readonly anio = signal('');
  protected readonly anioValido = computed(() => (this.anios().some((a) => a.value === this.anio()) ? this.anio() : (this.anios().at(-1)?.value ?? '')));
  private readonly idx = computed(() => this.cuentas()?.labels.indexOf(this.anioValido()) ?? -1);
  protected readonly total = computed(() => this.tot()?.values[this.idx()] ?? 0);
  protected readonly reparto = computed(() =>
    per100(
      this.categorias().map((s) => ({ label: s.name, value: s.values[this.idx()] ?? null })),
      this.total(),
    ).sort((a, b) => b.value - a.value),
  );
  protected readonly areas = computed<Option<string>[]>(() => this.categorias().map((s) => ({ value: s.id, label: s.name })));
  protected readonly area = signal('GF10');
  protected readonly subfunciones = computed(() => {
    const base = this.cuentas()?.series.find((s) => s.id === this.area())?.values[this.idx()] ?? 0;
    return (this.cuentas()?.series.filter((s) => s.id.length === 6 && s.id.startsWith(this.area())) ?? [])
      .map((s) => ({ id: s.id, name: s.name, v: s.values[this.idx()] ?? null }))
      .sort((a, b) => (b.v ?? -1) - (a.v ?? -1))
      .map((s) => ({ ...s, pct: s.v !== null && base > 0 ? (s.v * 100) / base : null }));
  });
  protected readonly partidaSel = signal<string | null>(null);
  protected readonly partidaActual = computed(() => this.partidaSel() ?? this.partida() ?? 'TOTAL');
  protected readonly partidas = computed<Option<string>[]>(() => (this.cuentas()?.series ?? []).map((s) => ({ value: s.id, label: s.name })));
  protected readonly nombrePartida = computed(() => this.cuentas()?.series.find((s) => s.id === this.partidaActual())?.name ?? '');
  protected readonly modo = signal('nominal');
  protected readonly unidad = computed(() =>
    this.modo() === 'habitante'
      ? 'Euros por habitante'
      : this.modo() === 'real'
        ? `Millones de euros a precios de ${this.cuentas()?.labels.at(-1)}`
        : 'Millones de euros corrientes',
  );
  private readonly valores = computed(() => {
    const c = this.cuentas();
    const s = c?.series.find((x) => x.id === this.partidaActual());
    if (!c || !s) return [];
    const mapa = (id: string) => {
      const x = this.serie(id);
      return new Map((x?.labels ?? []).map((l, i) => [l, x?.values[i] ?? null]));
    };
    const vals = escalarGasto(
      c.labels,
      s.values,
      this.modo(),
      mapa('poblacion-residente'),
      mapa('inflacion-armonizada'),
      c.labels.filter((_, i) => this.tot()?.values[i] !== null).at(-1) ?? '',
    );
    return c.labels.map((label, i) => ({ label, value: vals[i] }));
  });
  protected readonly evolucion = computed(() => [
    { name: this.nombrePartida(), kind: this.modo() === 'nominal' ? ('oficial' as const) : ('calculo' as const), points: this.valores() },
  ]);
  protected readonly presidencias = computed(() =>
    GOBIERNOS.map(([n, , , y1, y2]) => {
      const p = this.valores().filter((x) => +x.label >= y1 && +x.label <= y2 && x.value !== null);
      return {
        n,
        a: p[0] ? `${p[0].label} · ${formatNumber(p[0].value, 1)}` : 'Sin dato',
        b: p.at(-1) ? `${p.at(-1)?.label} · ${formatNumber(p.at(-1)?.value, 1)}` : 'Sin dato',
      };
    }),
  );
  protected readonly pilarDef = computed(() => modelo.pilar('dinero'));
  protected serie = (id: string) => this.todas().find((s) => s.id === id);
  protected finanzas(grupo: 'deuda' | 'pensiones' | 'ingresos') {
    const ids =
      grupo === 'pensiones'
        ? ['ss-cotizaciones', 'ss-contributivas', 'ss-cobertura']
        : grupo === 'ingresos'
          ? ['presion-fiscal']
          : ['deuda-pib', 'deuda-euros', 'saldo-publico'];
    return FINANZAS.filter(([id]) => ids.includes(id))
      .map(([id, label]) => {
        const s = this.serie(id);
        if (!s) return null;
        const k = ultimoIndice(s.values);
        return { s, label, valor: formatNumber(s.values[k] ?? NaN, 1), periodo: s.labels[k] ?? '' };
      })
      .filter((x) => x !== null);
  }
  protected puntos = (s: Serie) => s.labels.map((label, i) => ({ label, value: s.values[i] ?? null }));
  protected puntosUe = (s: Serie) => s.labels.map((label, i) => ({ label, value: s.euValues?.[i] ?? null }));
  protected primeraFrase = (t: string | undefined) => (t ? t.split('. ')[0].replace(/\.$/, '') + '.' : '');
  protected m = (v: number | null | undefined) => (v === null || v === undefined ? 'Sin dato' : formatNumber(v, 0) + ' M€');
  protected n = (v: number, d = 1) => formatNumber(v, d);
}
