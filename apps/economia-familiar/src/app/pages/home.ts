import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import { balancePorMes, gastosPorCategoria, Movimiento, progresoObjetivo } from '@ca/calculators';
import { CaBarChart, CaNotice, CaNumber, CaPageHeader, CaResultHero, CaSelect, CaStat, Option } from '@ca/ui';
import { formatEur, formatPct } from '@ca/utilities';
import { CATEGORIAS_GASTO, CATEGORIAS_INGRESO, cargarMovimientos, cargarObjetivo, guardarMovimientos, guardarObjetivo, Objetivo } from './store';

const hoy = () => new Date().toISOString().slice(0, 10);

@Component({
  selector: 'ca-home',
  imports: [CaPageHeader, CaNotice, CaNumber, CaSelect, CaStat, CaBarChart, CaResultHero],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Tus cuentas"
      title="¿Llego a fin de mes? ¿Cuánto puedo ahorrar?"
      intro="Apunta ingresos y gastos. Verás el balance de cada mes y en qué se va el dinero."
    />
    <ca-notice><p>Tus datos se guardan solo en este navegador: no hay cuentas ni servidor. Haz copias en «Mis datos».</p></ca-notice>
    <div class="ca-split ca-result-first">
      <section class="ca-card ca-form" aria-label="Nuevo movimiento">
        <h2 style="margin:0">Nuevo movimiento</h2>
        <ca-select label="Tipo" [options]="tipos" [(value)]="tipo" />
        <ca-select label="Categoría" [options]="categorias()" [(value)]="categoria" />
        <ca-number label="Importe" unit="€" [min]="0" [(value)]="importe" />
        <label class="ca-field"><span>Fecha</span><input type="date" [value]="fecha()" (change)="fecha.set($any($event.target).value)" /></label>
        <button type="button" class="ca-button" (click)="anadir()" [disabled]="importe() <= 0">Añadir</button>
      </section>
      <section aria-live="polite">
        @if (resumen(); as r) {
          <ca-result-hero
            [value]="(r.balance > 0 ? '+' : '') + eur(r.balance)"
            [label]="r.balance >= 0 ? 'te quedan este mes después de los gastos' : 'gastas este mes por encima de tus ingresos'"
            [note]="notaAhorro()"
            kind="calculo"
          />
        } @else {
          <div class="ca-card">
            <p style="margin-top:0"><strong>Apunta tus ingresos y gastos y verás aquí cuánto te queda cada mes.</strong></p>
            <p class="ca-muted">¿Quieres ver cómo funciona antes? Carga un mes de ejemplo y bórralo cuando quieras.</p>
            <button type="button" class="ca-button secondary" (click)="cargarEjemplo()">Probar con un ejemplo</button>
          </div>
        }
        @if (esEjemplo()) {
          <ca-notice kind="aviso"
            ><p>
              Estás viendo un <strong>ejemplo inventado</strong>.
              <button type="button" class="ca-button secondary" (click)="borrarEjemplo()">Borrar el ejemplo</button>
            </p></ca-notice
          >
        }
        <label class="ca-field" style="max-width:16rem"
          ><span>Mes</span><input type="month" [value]="mes()" (change)="mes.set($any($event.target).value)"
        /></label>
        <div class="ca-grid" style="margin-top:.8rem">
          <ca-stat label="Ingresos del mes" [value]="eur(resumen()?.ingresos ?? 0)" />
          <ca-stat label="Gastos del mes" [value]="eur(resumen()?.gastos ?? 0)" />
        </div>
        @if (porCategoria().length) {
          <ca-bar-chart title="Gastos por categoría" unit="Euros en el mes" [digits]="0" [items]="porCategoria()" />
        } @else {
          <p class="ca-muted">No hay gastos en este mes.</p>
        }
      </section>
    </div>
    <h2>Movimientos del mes</h2>
    @if (delMes().length) {
      <div class="ca-scroll">
        <table class="ca-table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Tipo</th>
              <th>Categoría</th>
              <th class="num">Importe</th>
              <th><span class="ca-sr">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            @for (m of delMes(); track m.i) {
              <tr>
                <td>{{ m.fecha }}</td>
                <td>{{ m.tipo === 'ingreso' ? 'Ingreso' : 'Gasto' }}</td>
                <td>{{ m.categoria }}</td>
                <td class="num">{{ eur(m.importe) }}</td>
                <td><button type="button" class="ca-button secondary" (click)="quitar(m.i)">Quitar</button></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else {
      <p class="ca-muted">Aún no hay movimientos en este mes.</p>
    }
    <h2>Objetivo de ahorro</h2>
    <section class="ca-card ca-split">
      <div class="ca-form">
        <label class="ca-field"><span>Objetivo</span><input [value]="objetivo().nombre" (change)="obj('nombre', $any($event.target).value)" /></label>
        <ca-number label="Importe objetivo" unit="€" [min]="0" [value]="objetivo().importe" (valueChange)="obj('importe', $event)" />
        <ca-number label="Ahorrado hasta ahora" unit="€" [min]="0" [value]="objetivo().ahorrado" (valueChange)="obj('ahorrado', $event)" />
        <ca-number label="Ahorro mensual previsto" unit="€" [min]="0" [value]="objetivo().ahorroMensual" (valueChange)="obj('ahorroMensual', $event)" />
      </div>
      <div>
        <p>
          <strong>{{ objetivo().nombre }}</strong>: {{ pct(progreso().porcentaje) }} conseguido.
        </p>
        <progress [value]="progreso().porcentaje" max="100" style="width:100%"></progress>
        <p>
          Te faltan {{ eur(progreso().falta) }}.
          {{
            progreso().mesesRestantes === null
              ? 'Indica un ahorro mensual para estimar el plazo.'
              : 'Al ritmo previsto, unos ' + progreso().mesesRestantes + ' meses.'
          }}
        </p>
      </div>
    </section>
  `,
})
export class HomePage {
  protected readonly movimientos = signal<Movimiento[]>(cargarMovimientos());
  protected readonly objetivo = signal<Objetivo>(cargarObjetivo());
  protected readonly tipo = signal<'ingreso' | 'gasto'>('gasto');
  protected readonly categoria = signal('Alimentación');
  protected readonly importe = signal(0);
  protected readonly fecha = signal(hoy());
  protected readonly mes = signal(hoy().slice(0, 7));
  protected readonly tipos: Option<'ingreso' | 'gasto'>[] = [
    { value: 'gasto', label: 'Gasto' },
    { value: 'ingreso', label: 'Ingreso' },
  ];
  protected readonly categorias = computed<Option<string>[]>(() =>
    (this.tipo() === 'gasto' ? CATEGORIAS_GASTO : CATEGORIAS_INGRESO).map((c) => ({ value: c, label: c })),
  );
  protected readonly resumen = computed(() => balancePorMes(this.movimientos()).find((b) => b.mes === this.mes()));
  protected readonly notaAhorro = computed(() => {
    const t = this.resumen()?.tasaAhorro;
    return t == null ? '' : 'Ahorras el ' + formatPct(t) + ' de tus ingresos';
  });
  protected readonly porCategoria = computed(() => gastosPorCategoria(this.movimientos(), this.mes()).map((g) => ({ label: g.categoria, value: g.importe })));
  protected readonly delMes = computed(() =>
    this.movimientos()
      .map((m, i) => ({ ...m, i }))
      .filter((m) => m.fecha.startsWith(this.mes()))
      .sort((a, b) => b.fecha.localeCompare(a.fecha)),
  );
  protected readonly progreso = computed(() => progresoObjetivo(this.objetivo().importe, this.objetivo().ahorrado, this.objetivo().ahorroMensual));
  constructor() {
    effect(() => guardarMovimientos(this.movimientos()));
    effect(() => guardarObjetivo(this.objetivo()));
    effect(() => {
      const lista = this.categorias().map((c) => c.value);
      if (!lista.includes(this.categoria())) this.categoria.set(lista[0]);
    });
  }
  /** Mes de ejemplo inventado, marcado para poder borrarlo sin tocar los datos reales. */
  private static readonly EJEMPLO: Omit<Movimiento, 'fecha'>[] = [
    { tipo: 'ingreso', categoria: 'Nómina', importe: 1800 },
    { tipo: 'gasto', categoria: 'Vivienda', importe: 750 },
    { tipo: 'gasto', categoria: 'Alimentación', importe: 350 },
    { tipo: 'gasto', categoria: 'Suministros', importe: 120 },
    { tipo: 'gasto', categoria: 'Transporte', importe: 80 },
    { tipo: 'gasto', categoria: 'Ocio', importe: 100 },
  ];
  protected readonly esEjemplo = computed(() => this.movimientos().some((m) => m.ejemplo));
  protected cargarEjemplo(): void {
    const dia = this.mes() + '-01';
    this.movimientos.update((m) => [...m, ...HomePage.EJEMPLO.map((e) => ({ ...e, fecha: dia, ejemplo: true }))]);
  }
  protected borrarEjemplo(): void {
    this.movimientos.update((m) => m.filter((x) => !x.ejemplo));
  }
  protected anadir(): void {
    if (this.importe() <= 0 || !this.fecha()) return;
    this.movimientos.update((m) => [...m, { tipo: this.tipo(), categoria: this.categoria(), importe: this.importe(), fecha: this.fecha() }]);
    this.mes.set(this.fecha().slice(0, 7));
    this.importe.set(0);
  }
  protected quitar(i: number): void {
    this.movimientos.update((m) => m.filter((_, k) => k !== i));
  }
  protected obj<K extends keyof Objetivo>(k: K, v: Objetivo[K]): void {
    this.objetivo.update((o) => ({ ...o, [k]: v }));
  }
  protected eur = (v: number) => formatEur(v);
  protected pct = (v: number) => formatPct(v);
}
