import { ChangeDetectionStrategy, Component, computed, inject, input, resource, signal } from '@angular/core';
import { CaCheckbox, CaNotice, CaPageHeader, CaSelect, Option } from '@ca/ui';
import { fold, formatNumber } from '@ca/utilities';
import { ObservatorioStore } from '../core/data';
import { ESCENARIO_CE } from '@ca/observatorio';
import * as modelo from '@ca/observatorio';
import { useData } from '../core/use-data';

/** Copias alternativas de los documentos (V10, politicas.js). */
const ALTERNATE: Record<string, string> = {
  PSOE: 'https://ep01.epimg.net/estaticos/arc/2026/11/elecciones/20261129_01_comparador_programas/documents/programa_psoe_29n.pdf',
  PP: 'https://ep01.epimg.net/estaticos/arc/2026/11/elecciones/20261129_01_comparador_programas/documents/programa_pp_29n.pdf',
};

/** Coste neto a cuatro años de una medida (V10): inicial + 4 × (gasto − ingreso − ahorro). */
export function costeCuatroAnios(r: (number | null)[]): string {
  if (r.length < 4 || r.some((v) => v === null || !Number.isFinite(v))) return 'Sin estimar';
  const [ini, gasto, ingreso, ahorro] = r as number[];
  return formatNumber(ini + 4 * (gasto - ingreso - ahorro), 0) + ' M€';
}

/** Páginas de un programa que contienen todos los términos (igual que la V10: término exacto o prefijo). */
export function paginasCon(pages: string[][], query: string): number[] {
  const terms = fold(query).match(/[a-z0-9]{2,}/g) ?? [];
  if (!terms.length) return [];
  return pages.flatMap((tokens, i) => (terms.every((t) => tokens.some((s) => s === t || s.startsWith(t))) ? [i + 1] : []));
}

@Component({
  selector: 'ca-programas',
  imports: [CaPageHeader, CaNotice, CaSelect, CaCheckbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './programas.html',
})
export class ProgramasPage {
  protected readonly hipotesis = ['Conservadora', 'Central', 'Optimista'];
  protected readonly columnas = ['inicial', 'gasto anual', 'ingreso anual', 'ahorro anual'];
  readonly partido = input<string>();
  readonly tema = input<string>();
  private readonly store = inject(ObservatorioStore);
  protected readonly data = useData();
  protected readonly alternate = ALTERNATE;
  protected readonly programas = computed(() => modelo.programas(this.data.value()));
  protected readonly temaSel = signal<string | null>(null);
  protected readonly temaActual = computed(() => this.temaSel() ?? this.tema() ?? 'todos');
  protected readonly ce = ESCENARIO_CE;
  protected readonly escenarios = signal<(number | null)[][]>([
    [null, null, null, null],
    [null, null, null, null],
    [null, null, null, null],
  ]);
  protected setEsc(i: number, j: number, raw: string): void {
    const v = raw.trim() === '' ? null : Number(raw.replace(',', '.'));
    this.escenarios.update((e) => e.map((r, k) => (k === i ? r.map((x, l) => (l === j ? (Number.isFinite(v) ? v : null) : x)) : r)));
  }
  protected costeNeto = (r: (number | null)[]) => costeCuatroAnios(r);
  protected readonly ocultasSel = signal<string[] | null>(null);
  protected readonly ocultas = computed(
    () =>
      this.ocultasSel() ??
      (this.partido()
        ? this.programas()
            .map((p) => p.party)
            .filter((p) => p !== this.partido())
        : []),
  );
  protected readonly temas = computed<Option<string>[]>(() => [
    { value: 'todos', label: 'Todos' },
    ...[...new Set(this.programas().flatMap((p) => p.proposals.map((x) => x.topic)))].map((t) => ({ value: t, label: t })),
  ]);
  protected readonly propuestas = computed(() =>
    this.programas()
      .filter((p) => !this.ocultas().includes(p.party))
      .flatMap((p) =>
        p.proposals.filter((x) => this.temaActual() === 'todos' || x.topic === this.temaActual()).map((x) => ({ party: p.party, url: p.url, p: x })),
      ),
  );
  protected readonly palabras = signal('');
  protected readonly paginas = resource({
    params: () => (this.palabras().trim().length > 1 ? true : undefined),
    loader: () => this.store.load<{ party: string; pages: string[][] }[]>('paginas'),
  });
  protected readonly resultados = computed(() =>
    (this.paginas.value() ?? []).map((doc) => {
      const p = this.programas().find((x) => x.party === doc.party);
      return { party: doc.party, url: ALTERNATE[doc.party] ?? p?.url ?? '', pages: paginasCon(doc.pages, this.palabras()) };
    }),
  );
  protected alternar(party: string): void {
    const o = this.ocultas();
    this.ocultasSel.set(o.includes(party) ? o.filter((x) => x !== party) : [...o, party]);
  }
}
