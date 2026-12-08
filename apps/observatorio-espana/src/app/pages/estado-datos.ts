import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  Caducidad,
  caducidad,
  CIFRAS_NORMATIVA,
  CifraNormativa,
  DIAS_AVISO,
  EstadoCaducidad,
  ETIQUETA_CADUCIDAD,
  fechaEs,
  MESES_REVISION,
  ORDEN_CADUCIDAD,
} from '@ca/calculators';
import { ESTADO_FRESCURA, EstadoFrescura, frescura } from '@ca/data-access';
import { CaCheckbox, CaNotice, CaPageHeader } from '@ca/ui';
import { formatDate } from '@ca/utilities';
import * as modelo from '@ca/observatorio';
import { useData } from '../core/use-data';

const CLASE_CIFRA: Record<EstadoCaducidad, string> = { caducada: 'ca-tag bad', 'caduca-pronto': 'ca-tag warn', revisar: 'ca-tag warn', vigente: 'ca-tag ok' };

/** Filas de la tabla «Cifras de la ley»: lo más urgente primero y, dentro de cada estado, lo que acaba antes. */
export function filasCifras(cifras: CifraNormativa[], hoy: Date, soloProblemas: boolean): { c: CifraNormativa; k: Caducidad }[] {
  return cifras
    .map((c) => ({ c, k: caducidad(c.periodo, hoy) }))
    .filter((x) => !soloProblemas || x.k.estado !== 'vigente')
    .sort(
      (a, b) =>
        ORDEN_CADUCIDAD.indexOf(a.k.estado) - ORDEN_CADUCIDAD.indexOf(b.k.estado) ||
        (a.k.fin ?? '9999').localeCompare(b.k.fin ?? '9999') ||
        a.c.titulo.localeCompare(b.c.titulo, 'es'),
    );
}

const CLASE: Record<EstadoFrescura, string> = { 'al-dia': 'ca-tag ok', revisar: 'ca-tag warn', antigua: 'ca-tag bad', 'sin-dato': 'ca-tag bad' };

/** Estado de los datos: avisa de las series que llevan más tiempo del habitual sin actualizarse. */
@Component({
  selector: 'ca-estado-datos',
  imports: [CaPageHeader, CaNotice, CaCheckbox, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Transparencia"
      title="Estado de los datos"
      intro="Cuándo se actualizó cada serie y si su último dato es el esperable según el calendario habitual de publicación de su fuente."
    />
    @if (data.error()) {
      <ca-notice kind="aviso"><p>No se pudieron cargar los datos.</p></ca-notice>
    } @else if (data.hasValue()) {
      <div class="ca-grid">
        @for (r of resumen(); track r.estado) {
          <div class="ca-card">
            <span [class]="clase[r.estado]">{{ etiqueta[r.estado] }}</span>
            <div class="ca-metric">{{ r.n }}</div>
            <small class="ca-muted">series</small>
          </div>
        }
      </div>
      <p class="ca-muted">
        Regla: una serie anual está al día si su último año es, como mucho, de hace dos años (retraso habitual de publicación); una trimestral, si es de hace
        dos trimestres como mucho. «Revisar» indica que conviene comprobar si la fuente ha publicado datos nuevos.
      </p>
      <ca-checkbox label="Mostrar solo lo que hay que revisar" [(value)]="soloProblemas" />
      <div class="ca-scroll" style="margin-top:.8rem">
        <table class="ca-table">
          <caption class="ca-sr">
            Series de datos y si están al día
          </caption>
          <thead>
            <tr>
              <th>Serie</th>
              <th>Fuente</th>
              <th>Último dato</th>
              <th>Incorporada</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            @for (f of filas(); track f.s.id) {
              <tr>
                <td>
                  <a routerLink="/datos" [queryParams]="{ id: f.s.id }">{{ f.s.name }}</a>
                </td>
                <td>
                  <a [href]="f.s.sourceUrl" target="_blank" rel="noopener">{{ f.s.sourceLabel }}</a>
                </td>
                <td>{{ f.f.ultimo ?? '—' }}</td>
                <td>{{ fecha(f.s.updated) }}</td>
                <td>
                  <span [class]="clase[f.f.estado]">{{ etiqueta[f.f.estado] }}</span>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else {
      <p role="status">Cargando…</p>
    }
    <h2>Cifras de la ley</h2>
    <p class="ca-muted">
      Las que usan las calculadoras (tramos del IRPF, cotizaciones, SMI, ayudas…). Una cifra caduca al acabar su vigencia o su año; avisamos
      {{ diasAviso }} días antes. Las normas sin fecha de fin se vuelven a leer en su fuente cada {{ mesesRevision }} meses.
    </p>
    <div class="ca-scroll" style="margin-top:.8rem">
      <table class="ca-table">
        <caption class="ca-sr">
          Cifras de la ley y su vigencia
        </caption>
        <thead>
          <tr>
            <th>Tema</th>
            <th>Año o vigencia</th>
            <th>Consultada</th>
            <th>Fuente</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          @for (f of cifras(); track f.c.id) {
            <tr>
              <td>{{ f.c.titulo }}</td>
              <td>{{ periodo(f.c) }}</td>
              <td>{{ fechaEs(f.c.periodo.fuente.consultado) }}</td>
              <td>
                @if (f.c.periodo.fuente.url) {
                  <a [href]="f.c.periodo.fuente.url" target="_blank" rel="noopener">{{ f.c.periodo.fuente.titulo }}</a>
                } @else {
                  {{ f.c.periodo.fuente.titulo }}
                }
              </td>
              <td>
                <span [class]="claseCifra[f.k.estado]">{{ etiquetaCifra[f.k.estado] }}</span>
                @if (f.k.fin && f.k.estado !== 'vigente') {
                  <small class="ca-muted"> · {{ f.k.estado === 'caducada' ? 'acabó el' : 'acaba el' }} {{ fechaEs(f.k.fin) }}</small>
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class EstadoDatosPage {
  protected readonly data = useData();
  protected readonly soloProblemas = signal(false);
  protected readonly clase = CLASE;
  protected readonly etiqueta = ESTADO_FRESCURA;
  private readonly todas = computed(() => modelo.series(this.data.value()).map((s) => ({ s, f: frescura(s.labels, s.values) })));
  protected readonly resumen = computed(() =>
    (['al-dia', 'revisar', 'antigua', 'sin-dato'] as EstadoFrescura[])
      .map((estado) => ({ estado, n: this.todas().filter((x) => x.f.estado === estado).length }))
      .filter((r) => r.n > 0),
  );
  protected readonly filas = computed(() => {
    const orden: Record<EstadoFrescura, number> = { antigua: 0, 'sin-dato': 1, revisar: 2, 'al-dia': 3 };
    return this.todas()
      .filter((x) => !this.soloProblemas() || x.f.estado !== 'al-dia')
      .sort((a, b) => orden[a.f.estado] - orden[b.f.estado] || a.s.name.localeCompare(b.s.name, 'es'));
  });
  protected fecha = formatDate;
  protected readonly fechaEs = fechaEs;
  protected readonly diasAviso = DIAS_AVISO;
  protected readonly mesesRevision = MESES_REVISION;
  protected readonly claseCifra = CLASE_CIFRA;
  protected readonly etiquetaCifra = ETIQUETA_CADUCIDAD;
  private readonly hoy = new Date();
  protected readonly cifras = computed(() => filasCifras(CIFRAS_NORMATIVA, this.hoy, this.soloProblemas()));
  protected periodo(c: CifraNormativa): string {
    const p = c.periodo;
    if (p.vigencia?.hasta) return `${p.vigencia.desde ? fechaEs(p.vigencia.desde) : '…'} – ${fechaEs(p.vigencia.hasta)}`;
    if (p.ejercicio !== undefined) return String(p.ejercicio);
    return p.vigencia?.desde ? `desde ${fechaEs(p.vigencia.desde)}` : 'Sin fecha de fin';
  }
}
