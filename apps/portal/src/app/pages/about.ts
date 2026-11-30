import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { clearLocal } from '@ca/storage';
import { CaNotice, CaPageHeader } from '@ca/ui';

@Component({
  selector: 'ca-about',
  imports: [CaPageHeader, CaNotice],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header eyebrow="Ciudadano Abierto" title="Acerca del proyecto" />
    <h2>Qué es</h2>
    <p>
      Ciudadano Abierto reúne herramientas públicas, gratuitas y de código abierto para que cualquier persona en España pueda entender su nómina, su hipoteca o
      su factura, conocer sus derechos y consultar datos públicos sin intermediarios.
    </p>
    <h2>Principios de independencia y transparencia</h2>
    <ul>
      <li><strong>Fuentes oficiales.</strong> Cada cifra indica de dónde sale y cuándo se revisó. No inventamos datos ni rellenamos huecos.</li>
      <li>
        <strong>Distinguimos el tipo de cifra.</strong> Un dato oficial, un cálculo propio, una estimación, una proyección y una simulación se muestran de forma
        diferente.
      </li>
      <li>
        <strong>Neutralidad.</strong> No orientamos el voto ni recomendamos candidaturas, productos financieros o empresas. No atribuimos automáticamente los
        cambios de un indicador al gobierno de turno.
      </li>
      <li><strong>Código abierto.</strong> Cualquiera puede revisar cómo se calcula cada resultado.</li>
      <li><strong>Sin publicidad.</strong> El acceso es gratuito y no hay anuncios.</li>
    </ul>
    <h2>Privacidad</h2>
    <ul>
      <li>No hay cuentas, cookies de seguimiento ni analítica.</li>
      <li>Los cálculos se hacen en tu navegador. Lo que escribes no se envía a ningún servidor.</li>
      <li>
        Algunas herramientas guardan tus datos en este navegador (almacenamiento local) para que no los pierdas. Puedes exportarlos o borrarlos desde cada
        herramienta, o todos a la vez aquí.
      </li>
    </ul>
    @if (borrados() !== null) {
      <ca-notice
        ><p>Se han borrado {{ borrados() }} conjuntos de datos guardados por Ciudadano Abierto en este navegador.</p></ca-notice
      >
    }
    <p><button type="button" class="ca-button danger" (click)="borrarTodo()">Borrar todos mis datos de Ciudadano Abierto</button></p>
    <h2>Limitaciones</h2>
    <p>
      La información es general y orientativa: no sustituye el asesoramiento profesional ni la información de la administración competente. Las simulaciones
      dependen de los supuestos que introduces.
    </p>
    <h2>Licencia</h2>
    <p>
      El código es software libre con licencia GNU AGPL v3.0 o posterior: puedes usarlo, estudiarlo, modificarlo y compartirlo, y quien publique una versión
      modificada debe compartir también su código. Los textos, análisis y gráficas se publican con licencia Creative Commons Atribución 4.0: puedes
      reutilizarlos citando «Ciudadano Abierto». Los datos pertenecen a los organismos oficiales que los publican, citados en cada cifra.
    </p>
  `,
})
export class AboutPage {
  protected readonly borrados = signal<number | null>(null);
  protected borrarTodo(): void {
    if (confirm('¿Borrar todos los datos guardados por Ciudadano Abierto en este navegador?')) this.borrados.set(clearLocal());
  }
}
