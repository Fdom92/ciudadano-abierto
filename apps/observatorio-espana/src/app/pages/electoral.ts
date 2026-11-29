import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ObsQuestions } from '../core/questions';
import { CaPageHeader } from '@ca/ui';

@Component({
  selector: 'ca-electoral',
  imports: [ObsQuestions, CaPageHeader, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header eyebrow="Elecciones" title="Elecciones generales del 29 de noviembre de 2026" intro="Candidaturas, programas y verificaciones del debate. No orientamos el voto ni recomendamos candidaturas." />
    <ca-obs-questions section="electoral" />
    <div class="ca-grid">
      <a class="ca-card" routerLink="/programas"><strong>Comparar programas</strong><p class="ca-muted">4 candidaturas. Compara las propuestas, sus costes y condiciones de ejecución, y busca en los programas completos.</p></a>
      <a class="ca-card" routerLink="/debate"><strong>Especial debate · Verificaciones</strong><p class="ca-muted">Afirmaciones del debate contrastadas con datos y fuentes.</p></a>
    </div>
    <p class="ca-muted">A fecha de corte quedan por documentar las proclamaciones definitivas, la investidura y los pactos posteriores al 29-N.</p>
  `,
})
export class ElectoralPage {}
