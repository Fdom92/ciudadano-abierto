import { ChangeDetectionStrategy, Component, computed, effect, ElementRef, inject, input, linkedSignal, resource } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CaLineChart, CaNotice, CaPageHeader, CaSelect, Option } from '@ca/ui';
import { fold, formatNumber } from '@ca/utilities';
import { ObservatorioStore } from '../core/data';
import { ObsQuestions } from '../core/questions';
import { statusClass } from '../core/refs';
import * as modelo from '@ca/observatorio';
import { useData } from '../core/use-data';

interface Territorio {
  key: string;
  name: string;
  parent: string;
  level: string;
  population: Record<string, number>;
}
interface Medida {
  key: string;
  name: string;
  unit: string;
  note: string;
  source: string;
  values: Record<string, Record<string, number>>;
}
interface Coleccion {
  territorios: Territorio[];
  deuda: { sources: Record<string, string>; values: Record<string, Record<string, number>> };
  paro: { sources: Record<string, string>; values: Record<string, Record<string, number | string>> };
  renta: Record<string, Record<string, number>>;
  madrid: Medida[];
  mapa: Record<string, { name: string; path: string }>;
}

/** Territorios con compromisos auditados (politicas.js, `territoryNames`). */
const NOMBRES_COMPROMISOS: Record<string, string> = {
  'MU-28148': 'Torrejón de Ardoz · Municipio',
  'MU-08019': 'Barcelona · Municipio',
  ES: 'España · Estado',
  'PR-28': 'Madrid · Provincia',
  'CA-13': 'Comunidad de Madrid',
  'CA-07': 'Castilla y León',
};

/** Busca por nombre, nivel o código INE (politicas.js). Sin texto, propone los ejemplos de la V10. */
export function buscarTerritorios(lista: Territorio[], q: string): Territorio[] {
  const s = fold(q).trim();
  if (!s) return ['ES', 'CA-13', 'PR-28', 'MU-28148'].map((k) => lista.find((t) => t.key === k)).filter((t): t is Territorio => !!t);
  return lista.filter((t) => fold(`${t.name} · ${t.level} · ${t.key}`).includes(s));
}

const puntos = (o: Record<string, number | string> | undefined) =>
  Object.entries(o ?? {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, v]) => ({ label, value: typeof v === 'number' ? v : null }));

@Component({
  selector: 'ca-territorios',
  imports: [CaPageHeader, CaNotice, CaSelect, CaLineChart, RouterLink, ObsQuestions],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './territorios.html',
})
export class TerritoriosPage {
  readonly id = input<string>();
  /** Pregunta contextual de la V10: deuda, paro, renta o compromisos. */
  readonly ver = input<string>();
  private readonly store = inject(ObservatorioStore);
  private readonly router = inject(Router);
  private readonly host = inject(ElementRef<HTMLElement>);
  protected readonly base = useData();
  protected readonly datos = resource({
    loader: async (): Promise<Coleccion> => {
      const [territorios, deuda, paro, renta, madrid, mapa] = await Promise.all([
        this.store.load<Territorio[]>('territorios'),
        this.store.load<Coleccion['deuda']>('deuda-municipal'),
        this.store.load<Coleccion['paro']>('paro-municipal'),
        this.store.load<Coleccion['renta']>('renta-municipal'),
        this.store.load<Medida[]>('indicadores-madrid'),
        this.store.load<Coleccion['mapa']>('mapa-provincias'),
      ]);
      return { territorios, deuda, paro, renta, madrid, mapa };
    },
  });
  private readonly porClave = computed(() => new Map((this.datos.value()?.territorios ?? []).map((t) => [t.key, t])));
  protected readonly item = computed(() => this.porClave().get(this.id() ?? 'ES') ?? this.porClave().get('ES'));
  protected readonly jerarquia = computed(() => {
    const out: Territorio[] = [];
    for (let x = this.item(); x; x = this.porClave().get(x.parent)) out.unshift(x);
    return out;
  });
  protected readonly ca = computed(() => this.jerarquia().find((x) => x.key.startsWith('CA-')));
  protected readonly provincia = computed(() => this.jerarquia().find((x) => x.key.startsWith('PR-')));
  private readonly todos = computed(() => this.datos.value()?.territorios ?? []);
  protected readonly comunidades = computed<Option<string>[]>(() => [
    { value: 'ES', label: 'Toda España' },
    ...this.todos()
      .filter((t) => t.key.startsWith('CA-'))
      .map((t) => ({ value: t.key, label: t.name })),
  ]);
  protected readonly provincias = computed<Option<string>[]>(() => [
    { value: '', label: 'Seleccionar provincia' },
    ...this.todos()
      .filter((t) => t.key.startsWith('PR-') && (!this.ca() || t.parent === this.ca()?.key))
      .map((t) => ({ value: t.key, label: t.name })),
  ]);
  protected readonly municipios = computed<Option<string>[]>(() => [
    { value: '', label: 'Seleccionar municipio' },
    ...(this.provincia()
      ? this.todos()
          .filter((t) => t.parent === this.provincia()?.key && t.key.startsWith('MU-'))
          .map((t) => ({ value: t.key, label: t.name }))
      : []),
  ]);
  /** Texto de búsqueda; puede venir de la portada (`?q=`). */
  readonly q = input<string>();
  protected readonly consulta = linkedSignal(() => this.q() ?? '');
  protected readonly encontrados = computed(() => buscarTerritorios(this.todos(), this.consulta()));
  protected readonly provinciasMapa = computed(() =>
    Object.entries(this.datos.value()?.mapa ?? {}).flatMap(([code, f]) => {
      const key = 'PR-' + code;
      const region = this.porClave().get(key);
      return region ? [{ key, name: region.name, path: f.path, activa: key === this.provincia()?.key || region.parent === this.ca()?.key }] : [];
    }),
  );
  protected readonly ultimoAnio = computed(
    () =>
      Object.keys(this.item()?.population ?? {})
        .sort()
        .at(-1) ?? '',
  );
  protected readonly renta = computed(() => {
    const r = this.datos.value()?.renta[(this.item()?.key ?? '').replace(/^MU-/, '')];
    return r ? puntos(r) : null;
  });
  protected readonly deuda = computed(() => {
    const it = this.item();
    const v = it ? this.datos.value()?.deuda.values[it.key] : undefined;
    if (!it || !v) return null;
    const serie = puntos(v);
    const ultimo = serie.filter((p) => p.value !== null).at(-1) as { label: string; value: number } | undefined;
    if (!ultimo) return null;
    const pob = it.population[String(Number(ultimo.label) + 1)];
    return {
      serie: serie.map((p) => ({ label: p.label, value: p.value === null ? null : p.value / 1e6 })),
      ultimo,
      porHabitante: pob > 0 ? ultimo.value / pob : null,
    };
  });
  protected readonly fuentesDeuda = computed(() => Object.entries(this.datos.value()?.deuda.sources ?? {}));
  protected readonly paro = computed(() => {
    const v = this.datos.value()?.paro.values[this.item()?.key ?? ''];
    if (!v) return null;
    const entries = Object.entries(v).sort(([a], [b]) => a.localeCompare(b));
    return { ultimo: entries[entries.length - 1], serie: puntos(v) };
  });
  protected readonly fuentesParo = computed(() => Object.entries(this.datos.value()?.paro.sources ?? {}));
  protected readonly madrid = computed(() => {
    const it = this.item();
    if (!it) return [];
    return (this.datos.value()?.madrid ?? []).flatMap((m) => {
      const serie = m.values[it.key];
      if (!serie) return [];
      const regional = m.values['CA-13'] ?? {};
      const compara = it.key.startsWith('MU-');
      const pts = puntos(serie);
      const ultimo = pts.filter((p) => p.value !== null).at(-1);
      return [
        {
          ...m,
          compara,
          ultimo,
          regionalUltimo: ultimo ? regional[ultimo.label] : undefined,
          series: [
            { name: it.name, kind: 'oficial' as const, points: pts },
            ...(compara ? [{ name: 'Comunidad de Madrid', kind: 'oficial' as const, points: puntos(regional) }] : []),
          ],
        },
      ];
    });
  });
  protected readonly compromisos = computed(() => {
    const nombre = NOMBRES_COMPROMISOS[this.item()?.key ?? ''];
    return modelo.compromisos(this.base.value()).filter((r) => nombre && r.territory === nombre);
  });
  protected readonly sinDato = computed(() => {
    const v = this.ver();
    return (
      (v === 'deuda' && !this.deuda()) ||
      (v === 'paro' && !this.paro()) ||
      (v === 'renta' && !this.renta()) ||
      (v === 'compromisos' && !this.compromisos().length)
    );
  });
  constructor() {
    effect(() => {
      const v = this.ver();
      if (v && this.datos.hasValue())
        setTimeout(() => (this.host.nativeElement as HTMLElement).querySelector('#ver-' + v)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    });
  }
  protected puntos = puntos;
  protected cls = statusClass;
  protected n = (v: number | undefined | null, d: number) => formatNumber(v ?? NaN, d);
  protected paroTexto = (v: number | string) => (typeof v === 'number' ? formatNumber(v, 0) : 'Menos de 5');
  protected ir(id: string): void {
    this.router.navigate([], { queryParams: { id, ver: this.ver() ?? null } });
  }
}
