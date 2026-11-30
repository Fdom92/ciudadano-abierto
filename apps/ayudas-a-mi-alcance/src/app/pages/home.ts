import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CaNotice, CaPageHeader } from '@ca/ui';

/** Ayudas en revisión. Ninguna se publica hasta que sus requisitos se comprueben en la fuente oficial (especificación §6.12). */
const EN_REVISION = [
  { nombre: 'Ingreso Mínimo Vital', organismo: 'Seguridad Social', categoria: 'Familia y renta' },
  { nombre: 'Complemento de Ayuda para la Infancia', organismo: 'Seguridad Social', categoria: 'Familia' },
  { nombre: 'Prestación por nacimiento y cuidado de menor', organismo: 'Seguridad Social', categoria: 'Familia' },
  { nombre: 'Prestación contributiva por desempleo', organismo: 'SEPE', categoria: 'Desempleo' },
  { nombre: 'Subsidios por desempleo', organismo: 'SEPE', categoria: 'Desempleo' },
  { nombre: 'Bono social eléctrico', organismo: 'Ministerio para la Transición Ecológica', categoria: 'Vivienda y suministros' },
  { nombre: 'Pensión no contributiva de invalidez', organismo: 'Imserso y comunidades autónomas', categoria: 'Discapacidad' },
];

@Component({
  selector: 'ca-home',
  imports: [CaPageHeader, CaNotice],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="En construcción"
      title="¿Qué ayudas públicas podrían corresponderme?"
      intro="Un cuestionario breve te mostrará las ayudas estatales que encajan con tu situación laboral, familiar y económica, con sus requisitos y el enlace oficial para pedirlas."
    />
    <ca-notice kind="estimacion"
      ><p>
        <strong>Todavía no mostramos requisitos ni cuantías.</strong> Solo publicaremos cada ayuda cuando sus requisitos estén comprobados en la fuente oficial,
        con la fecha de revisión. Mientras tanto, consulta directamente al organismo responsable.
      </p></ca-notice
    >
    <h2>Ayudas en revisión</h2>
    <div class="ca-scroll">
      <table class="ca-table">
        <thead>
          <tr>
            <th>Ayuda</th>
            <th>Organismo</th>
            <th>Categoría</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          @for (a of ayudas; track a.nombre) {
            <tr>
              <td>{{ a.nombre }}</td>
              <td>{{ a.organismo }}</td>
              <td>{{ a.categoria }}</td>
              <td><span class="ca-tag warn">Verificando requisitos</span></td>
            </tr>
          }
        </tbody>
      </table>
    </div>
    <h2>Cómo funcionará</h2>
    <ol>
      <li>Respondes unas pocas preguntas: situación laboral, convivencia, hijos, ingresos y patrimonio aproximados.</li>
      <li>Te mostramos las ayudas que <em>podrían</em> corresponderte, con sus requisitos principales. Nunca garantizamos la concesión.</li>
      <li>Cada ayuda enlaza a la página oficial de solicitud e indica cuándo la revisamos por última vez.</li>
    </ol>
    <p class="ca-muted">Tus respuestas no se envían a ningún sitio: todo se calcula en tu navegador.</p>
  `,
})
export class HomePage {
  protected readonly ayudas = EN_REVISION;
}
