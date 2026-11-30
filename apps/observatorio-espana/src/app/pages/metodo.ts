import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { DATASETS } from '@ca/data-access';
import { RouterLink } from '@angular/router';
import { CaPageHeader } from '@ca/ui';
import * as modelo from '@ca/observatorio';
import { useData } from '../core/use-data';
import { formatDate } from '@ca/utilities';

/** Términos que aparecen en los análisis, explicados sin tecnicismos. */
const GLOSARIO = [
  {
    termino: 'Inflación, IPC e IPCA',
    definicion: 'Cuánto suben los precios de lo que compran los hogares. El IPCA es la versión armonizada que permite comparar con otros países de la UE.',
  },
  {
    termino: 'Descontada la inflación (en términos reales)',
    definicion: 'Una cifra a la que se le resta la subida de precios, para saber si con ese dinero se puede comprar más o menos que antes.',
  },
  {
    termino: 'Salario medio y salario mediano',
    definicion:
      'El medio es la media de todos los salarios; los sueldos muy altos lo suben. El mediano es el del centro: la mitad cobra menos y la otra mitad más, y refleja mejor lo que cobra una persona corriente.',
  },
  {
    termino: 'Tasa de paro (EPA) y paro registrado',
    definicion:
      'La tasa de paro sale de la Encuesta de Población Activa del INE: porcentaje de quienes quieren trabajar y buscan empleo sin encontrarlo. El paro registrado son las personas inscritas como demandantes en las oficinas de empleo; son medidas distintas.',
  },
  { termino: 'Población activa', definicion: 'Las personas que trabajan más las que buscan trabajo.' },
  { termino: 'PIB', definicion: 'El valor de todo lo que produce la economía en un año. «Real» significa descontada la subida de precios.' },
  { termino: 'En % del PIB', definicion: 'Una cifra comparada con el tamaño de la economía, para poder comparar años y países distintos.' },
  {
    termino: 'Índice (base 100)',
    definicion: 'Se pone a 100 el valor de un año de partida para ver cuánto ha crecido cada cosa desde entonces: 120 significa un 20 % más que ese año.',
  },
  { termino: 'UE-27', definicion: 'La media de los 27 países de la Unión Europea.' },
  {
    termino: 'Renta disponible',
    definicion: 'El dinero que les queda a los hogares para gastar o ahorrar después de impuestos y cotizaciones, y sumadas las prestaciones.',
  },
  {
    termino: 'Riesgo de pobreza',
    definicion: 'Personas que viven en hogares con ingresos por debajo del 60 % de la renta mediana del país, ajustada al tamaño del hogar.',
  },
  { termino: 'Temporalidad', definicion: 'Porcentaje de asalariados con contrato temporal.' },
  { termino: 'Productividad por hora', definicion: 'Cuánto se produce, en valor, por cada hora trabajada.' },
  {
    termino: 'Deuda pública',
    definicion: 'Lo que deben las administraciones públicas a quienes les han prestado dinero; por ella se pagan intereses cada año.',
  },
];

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
    <h2 id="relevancia">Cómo se elige lo más relevante de cada pestaña</h2>
    <p>
      Con los datos de cada pestaña se generan todas las interpretaciones posibles: los análisis que cruzan varias fuentes y, para cada indicador, su lectura
      más destacada (cuánto ha cambiado en cinco años, cómo está frente a la UE-27, si marca un récord o, en las tasas de variación, si está por encima o por
      debajo de su media). Cada una recibe una puntuación de 0 a 10:
    </p>
    <ul>
      <li>
        <strong>Impacto (0–3)</strong>: cuánto afecta directamente a las personas (bolsillo, empleo, vivienda o salud puntúan más que las cuentas públicas).
      </li>
      <li>
        <strong>Magnitud (0–3)</strong>: tamaño del cambio o de la diferencia. En porcentajes, 0,8, 2 y 5 puntos; en el resto, un 4, un 10 y un 20 % de
        diferencia.
      </li>
      <li><strong>Cruce de fuentes (0–2)</strong>: cuántas fuentes distintas intervienen.</li>
      <li><strong>Actualidad (0–2)</strong>: si el último dato está al día.</li>
    </ul>
    <p>
      Se muestran primero las que llegan a 6 puntos, con un mínimo de 4 y un máximo de 8 por pestaña; el resto queda en «Otras interpretaciones». Un indicador
      que ya forma parte de un análisis no se repite suelto. «Mejora» o «empeora» indican el sentido para el ciudadano (menos paro es mejora; vivienda más cara
      es empeora); cuando no hay un sentido claro (por ejemplo, el gasto en porcentaje del PIB), se muestra como contexto. En los análisis que cruzan datos,
      solo se marca en los que el sentido es claro (salarios frente a precios, paro, abandono escolar, temporalidad, pobreza, edad de emancipación, corrupción
      percibida y deuda), y la tarjeta dice en qué se basa. Cada tarjeta explica por qué se ha destacado y enlaza a la serie o al análisis completo con sus
      fuentes.
    </p>
    <h2 id="glosario">Qué significa cada término</h2>
    <dl class="ca-glosario">
      @for (g of glosario; track g.termino) {
        <dt>
          <strong>{{ g.termino }}</strong>
        </dt>
        <dd>{{ g.definicion }}</dd>
      }
    </dl>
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
  protected readonly glosario = GLOSARIO;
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
    'territorios',
    'renta-municipal',
    'deuda-municipal',
    'paro-municipal',
    'cuentas',
    'detalle-gasto',
    'verificaciones',
    'percepcion',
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
