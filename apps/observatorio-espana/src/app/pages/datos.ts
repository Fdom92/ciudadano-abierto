import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CaCheckbox, CaLineChart, CaNotice, CaPageHeader, CaSelect, CaSources, Option } from '@ca/ui';
import { formatDate, formatNumber } from '@ca/utilities';
import { HITOS } from '@ca/observatorio';
import { GOBIERNOS, ventana } from '../core/gobiernos';
import * as modelo from '@ca/observatorio';
import { useData } from '../core/use-data';

const FLAGS: Record<string, string> = { p: 'provisional', e: 'estimación', b: 'ruptura de serie', d: 'definición diferente', u: 'poco fiable' };

/** Frase descriptiva de la evolución en el intervalo (ciudadano.js, `interpretation`). Nunca causal. */
export function interpretar(nombre: string, unidad: string, puntos: { label: string; value: number | null }[]): string {
  const v = puntos.filter((p): p is { label: string; value: number } => p.value !== null);
  if (!v.length) return 'No hay observaciones en el intervalo elegido.';
  if (v.length === 1) return `Solo hay un dato en este intervalo: ${formatNumber(v[0].value, 2)} ${unidad} (${v[0].label}).`;
  const a = v[0];
  const b = v[v.length - 1];
  const dir = b.value > a.value ? 'aumentó' : b.value < a.value ? 'disminuyó' : 'se mantuvo';
  return `Entre ${a.label} y ${b.label}, «${nombre}» ${dir}: de ${formatNumber(a.value, 2)} a ${formatNumber(b.value, 2)} ${unidad}. La evolución es descriptiva y no demuestra por sí sola el efecto de una política.`;
}

@Component({
  selector: 'ca-datos',
  imports: [CaPageHeader, CaNotice, CaSelect, CaCheckbox, CaLineChart, CaSources, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './datos.html',
})
export class DatosPage {
  readonly id = input<string>();
  readonly tema = input<string>();
  readonly desde = input<string>();
  readonly hasta = input<string>();
  readonly escala = input<string>();
  readonly ue = input<string>();
  readonly hitos = input<string>();
  private readonly router = inject(Router);
  protected readonly data = useData();
  protected readonly marcadores = HITOS;
  protected readonly escalas: Option<string>[] = [
    { value: 'original', label: 'Unidad original' },
    { value: 'indice', label: 'Índice: primer año = 100' },
  ];
  private readonly all = computed(() => modelo.series(this.data.value()));
  protected readonly temas = computed<Option<string>[]>(() => [...new Set(this.all().map((s) => s.topic))].sort().map((t) => ({ value: t, label: t })));
  protected readonly actual = computed(
    () => this.all().find((s) => s.id === this.id()) ?? this.all().find((s) => s.topic === (this.tema() ?? 'Empleo')) ?? this.all()[0],
  );
  protected readonly opciones = computed<Option<string>[]>(() =>
    this.all()
      .filter((s) => s.topic === this.actual()?.topic)
      .map((s) => ({ value: s.id, label: s.name })),
  );
  protected readonly anios = computed<Option<string>[]>(() =>
    [...new Set((this.actual()?.labels ?? []).map((l) => l.slice(0, 4)))].sort().map((y) => ({ value: y, label: y })),
  );
  protected readonly desdeSel = computed(() => this.desde() ?? this.anios()[0]?.value ?? '');
  protected readonly hastaSel = computed(() => this.hasta() ?? this.anios().at(-1)?.value ?? '');
  protected readonly escalaSel = computed(() => (this.escala() === 'indice' ? 'indice' : 'original'));
  protected readonly tieneUe = computed(() => !!this.actual()?.euValues?.some((v) => v !== null));
  protected readonly ueSel = computed(() => this.tieneUe() && this.ue() !== 'no');
  protected readonly hitosSel = computed(() => this.hitos() === 'si');
  private readonly enRango = (l: string) => l.slice(0, 4) >= this.desdeSel() && l.slice(0, 4) <= this.hastaSel();
  private readonly bruto = computed(() => {
    const s = this.actual();
    if (!s) return { es: [], eu: [] };
    const idx = s.labels.map((l, i) => i).filter((i) => this.enRango(s.labels[i]));
    return {
      es: idx.map((i) => ({ label: s.labels[i], value: s.values[i] ?? null })),
      eu: idx.map((i) => ({ label: s.labels[i], value: s.euValues?.[i] ?? null })),
    };
  });
  protected readonly base0 = computed(() => this.escalaSel() === 'indice' && !((this.bruto().es[0]?.value ?? 0) > 0));
  private readonly indexar = (pts: { label: string; value: number | null }[]) => {
    const b = pts[0]?.value;
    return b && b > 0
      ? pts.map((p) => ({ label: p.label, value: p.value === null ? null : (p.value * 100) / b }))
      : pts.map((p) => ({ label: p.label, value: null }));
  };
  protected readonly unidad = computed(() => (this.escalaSel() === 'indice' ? `Índice ${this.bruto().es[0]?.label ?? ''} = 100` : (this.actual()?.unit ?? '')));
  protected readonly series = computed(() => {
    const f = this.escalaSel() === 'indice' ? this.indexar : (p: { label: string; value: number | null }[]) => p;
    const out = [{ name: 'España', kind: 'oficial' as const, points: f(this.bruto().es) }];
    if (this.ueSel()) out.push({ name: 'UE-27', kind: 'oficial', points: f(this.bruto().eu) });
    return out;
  });
  protected readonly ultimo = computed(() => {
    const s = this.actual();
    if (!s) return null;
    for (let i = s.values.length - 1; i >= 0; i--) if (s.values[i] !== null) return { label: s.labels[i], value: s.values[i] as number };
    return null;
  });
  protected readonly lectura = computed(() => interpretar(this.actual()?.name ?? '', this.actual()?.unit ?? '', this.bruto().es));
  protected readonly marcas = computed(() =>
    Object.entries(this.actual()?.flags ?? {})
      .filter(([y]) => this.enRango(y))
      .map(
        ([y, f]) =>
          `${y}: ${f
            .split('')
            .map((c) => FLAGS[c] ?? c)
            .join(', ')}`,
      ),
  );
  protected readonly fuentes = computed(() => {
    const s = this.actual();
    if (!s) return [];
    const extra = Array.isArray(s.sources) ? (s.sources as { label: string; url: string }[]) : [];
    return [{ label: s.sourceLabel, url: s.sourceUrl }, ...extra];
  });
  protected readonly gobiernos = computed(() => {
    const s = this.actual();
    if (!s) return [];
    return GOBIERNOS.map(([n, ini, fin, y1, y2]) => {
      const v = ventana(s.labels, s.values, y1, y2);
      return {
        n,
        fechas: `${ini} / ${fin}${n === 'Sánchez' ? ' (corte)' : ''}`,
        obs: v.primero && v.ultimo ? `${v.primero.label} — ${v.ultimo.label}` : 'Sin cobertura',
        a: v.primero ? formatNumber(v.primero.value, 2) : 'Sin dato',
        b: v.ultimo ? formatNumber(v.ultimo.value, 2) : 'Sin dato',
      };
    });
  });
  protected readonly cronologia = computed(() => {
    const c = modelo.fuentesContraste(this.data.value())?.['cron'];
    return c ? { label: 'Cronología oficial de los gobiernos', url: c[1] } : null;
  });
  protected readonly retrieved = computed(() => (this.data.value()?.['historico']?.retrieved as string) ?? '');
  protected fecha = formatDate;
  protected numOr = (v: number | undefined) => formatNumber(v, 2);
  protected ir(q: Record<string, string | null>): void {
    this.router.navigate([], { queryParams: q, queryParamsHandling: 'merge' });
  }
}
