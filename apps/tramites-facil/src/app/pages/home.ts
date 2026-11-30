import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CaNotice, CaPageHeader } from '@ca/ui';

/** Trámites previstos (especificación §6.14). Se publican cuando cada paso esté comprobado en la sede oficial. */
const TRAMITES = [
  'Renovar el DNI',
  'Obtener el certificado digital',
  'Registrarse en Cl@ve',
  'Solicitar el informe de vida laboral',
  'Empadronarse',
  'Obtener la tarjeta sanitaria',
  'Solicitar la prestación por desempleo',
  'Solicitar certificados administrativos',
];

@Component({
  selector: 'ca-home',
  imports: [CaPageHeader, CaNotice],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="En construcción"
      title="¿Cómo hago este trámite?"
      intro="Guías paso a paso para los trámites más habituales: qué es, quién puede pedirlo, qué documentación necesitas, los pasos, el organismo y el enlace oficial."
    />
    <ca-notice kind="estimacion"
      ><p>
        <strong>Estamos comprobando cada guía en la sede oficial correspondiente.</strong> Para no darte pasos o documentos equivocados, solo publicaremos cada
        trámite cuando esté verificado, con su fecha de revisión.
      </p></ca-notice
    >
    <h2>Trámites previstos</h2>
    <div class="ca-grid">
      @for (t of tramites; track t) {
        <div class="ca-card">
          <h3>{{ t }}</h3>
          <span class="ca-tag warn">Verificando pasos</span>
        </div>
      }
    </div>
    <h2>Qué tendrá cada guía</h2>
    <p>Qué es · Quién puede solicitarlo · Documentación necesaria · Pasos · Organismo responsable · Enlace oficial · Fecha de revisión.</p>
  `,
})
export class HomePage {
  protected readonly tramites = TRAMITES;
}
