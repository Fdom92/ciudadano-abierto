import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { DATASETS } from '@ca/data-access';
import { RouterLink } from '@angular/router';
import { CaPageHeader } from '@ca/ui';
import * as modelo from '@ca/observatorio';
import { useData } from '../core/use-data';
import { formatDate } from '@ca/utilities';

@Component({
  selector: 'ca-metodo',
  imports: [CaPageHeader, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Transparencia"
      title="Fuentes y cobertura"
      intro="Cada conjunto de datos indica su productor, fuente, periodo, unidad, método y limitaciones. Puedes descargar los ficheros originales."
    />
    <p><a routerLink="/estado-datos">Consulta el estado de actualización de cada serie →</a></p>
    <h2>Principios</h2>
    <ul>
      <li>Las series tienen distintas fechas de cierre, periodos y definiciones; no se suman automáticamente.</li>
      <li>Varias interpretaciones de una misma medición no multiplican las observaciones.</li>
      <li>Los años completos dentro de cada presidencia son una convención para comparar, sin atribución causal automática.</li>
      <li>Se distinguen datos oficiales, cálculos propios, estimaciones, proyecciones y simulaciones.</li>
    </ul>
    @if (cobertura().length) {
      <h2>Qué se ha contrastado</h2>
      <div class="ca-scroll">
        <table class="ca-table">
          <thead>
            <tr>
              <th>Colección</th>
              <th>Cobertura editorial</th>
            </tr>
          </thead>
          <tbody>
            @for (c of cobertura(); track c[0]) {
              <tr>
                <td>{{ c[0] }}</td>
                <td>{{ c[1] }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <p>
        La confianza depende del método y del perímetro. Una norma acredita su contenido jurídico; para la ejecución se exige un hecho posterior. Un medio que
        reproduce al INE cuenta como interpretación de la misma medición. Las series preliminares conservan las marcas del proveedor. Una promesa carece de
        veredicto de cumplimiento hasta que se pueden examinar plazo, competencias y resultado.
      </p>
    }
    <h2>Descargar los datos</h2>
    <p class="ca-sources-row">
      @for (f of ficheros; track f) {
        <a [href]="'datos/' + f + '.json'" download>{{ f }}.json</a>
      }
    </p>
    <h2>Conjuntos de datos con ficha</h2>
    @for (d of datasets; track d.id) {
      <details class="ca-card" style="margin-bottom:.6rem">
        <summary>{{ d.title }} · {{ d.publisher }}</summary>
        <dl>
          <dt><strong>Periodo</strong></dt>
          <dd>{{ d.period }}</dd>
          <dt><strong>Unidad</strong></dt>
          <dd>{{ d.unit }}</dd>
          <dt><strong>Método</strong></dt>
          <dd>{{ d.method }}</dd>
          <dt><strong>Limitaciones</strong></dt>
          <dd>{{ d.limitations }}</dd>
          <dt><strong>Actualización incorporada</strong></dt>
          <dd>{{ fecha(d.updated) }}</dd>
          <dt><strong>Fuentes</strong></dt>
          <dd>
            @for (s of d.sources; track s.url) {
              <a [href]="s.url" target="_blank" rel="noopener">{{ s.label }}</a><br />
            }
          </dd>
        </dl>
        <p>
          <a [href]="'datos/' + d.id + '.json'" download>Descargar {{ d.id }}.json</a>
        </p>
      </details>
    }
    @if (inventario().length) {
      <h2>Inventario de lecturas de contraste</h2>
      <div class="ca-grid">
        @for (f of inventario(); track f[1]) {
          <div class="ca-card">
            <a [href]="f[1]" target="_blank" rel="noopener">{{ f[0] }}</a>
            <div class="ca-muted">{{ f[2] }}</div>
          </div>
        }
      </div>
    }
  `,
})
export class MetodoPage {
  protected readonly data = useData();
  /** Todos los ficheros publicados en `datos/`. */
  protected readonly ficheros = [
    'historico',
    'vivienda',
    'calidad',
    'contrastes',
    'auditoria',
    'programas',
    'compromisos',
    'localizadores',
    'podcast',
    'territorios',
    'renta-municipal',
    'deuda-municipal',
    'paro-municipal',
    'indicadores-madrid',
    'mapa-provincias',
    'cuentas',
    'detalle-gasto',
    'paginas',
  ];
  protected readonly inventario = computed(() => Object.values(modelo.fuentesContraste(this.data.value())));
  /** Cobertura de cada colección (observatorio.js, `methodology`). */
  protected readonly cobertura = computed(() => {
    const d = this.data.value();
    if (!d) return [];
    const nAll = modelo.series(d).length;
    const nTemas = modelo.temas(d).length;
    const propuestas = modelo.programas(d).reduce((n, p) => n + p.proposals.length, 0);
    return [
      ['Indicadores', `${nAll} series. Cada serie indica periodo, unidad, fuente y fecha.`],
      [
        'Contrastes',
        `${modelo.contrastes(d).length} análisis para ${nTemas} áreas. Comparativas de la OCDE en sanidad, educación y fiscalidad. El acuerdo entre publicaciones puede proceder de una única fuente.`,
      ],
      ['Debate', `${modelo.auditoria(d).length} fichas seleccionadas. Queda pendiente la atribución y verificación frase a frase del resto de la grabación.`],
      [
        'Programas',
        `420 páginas indexadas de los cuatro textos. ${propuestas} propuestas con lectura de coste y ejecución. El resto se consulta en su página original.`,
      ],
      ['Compromisos', `${modelo.compromisos(d).length} expedientes. Cada resultado indica el alcance formal o material y la evidencia disponible.`],
      ['Territorios', 'Censo, renta, deuda municipal y selección de indicadores autonómicos. La auditoría local es parcial.'],
      [
        'Dinero público',
        '80 categorías y subcategorías COFOG; prórrogas y ejecución 2025, contratación, subvenciones y retribuciones por puesto. No es un inventario exhaustivo.',
      ],
      [
        'Análisis interpretativos',
        'Diez análisis del MVP: seis publicados con método, limitaciones y contraste entre fuentes; cuatro pendientes de series oficiales.',
      ],
      [
        'Actualización',
        'Las series de Eurostat se actualizan con los scripts del proyecto, que conservan el dato anterior si hay una incidencia. Las demás fichas tienen fecha de revisión editorial.',
      ],
    ];
  });
  protected readonly datasets = Object.values(DATASETS);
  protected fecha = formatDate;
}
