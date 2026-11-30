import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ESTADO_FRESCURA, EstadoFrescura, frescura } from '@ca/data-access';
import { CaCheckbox, CaNotice, CaPageHeader } from '@ca/ui';
import { formatDate } from '@ca/utilities';
import * as modelo from '@ca/observatorio';
import { useData } from '../core/use-data';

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
      <ca-checkbox label="Mostrar solo las series que hay que revisar" [(value)]="soloProblemas" />
      <div class="ca-scroll" style="margin-top:.8rem">
        <table class="ca-table">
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
}
