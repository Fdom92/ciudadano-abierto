import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CaPageHeader, CaSources } from '@ca/ui';
import { porId } from './tramites';

@Component({
  selector: 'ca-guia',
  imports: [CaPageHeader, CaSources, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p><a routerLink="/">← Todos los trámites</a></p>
    @if (t(); as t) {
      <ca-page-header [eyebrow]="t.organismo" [title]="t.titulo" [intro]="t.resumen" />
      @if (t.enlaces[0]; as principal) {
        <p>
          <a class="ca-button" [href]="principal.url" target="_blank" rel="noopener">{{ principal.label }}</a>
        </p>
      }
      <h2>Qué es</h2>
      @for (p of t.queEs; track $index) {
        <p>{{ p }}</p>
      }
      <h2>Quién puede hacerlo</h2>
      @for (p of t.quien; track $index) {
        <p>{{ p }}</p>
      }
      <h2>Qué necesitas</h2>
      <ul>
        @for (p of t.necesitas; track $index) {
          <li>{{ p }}</li>
        }
      </ul>
      <h2>Pasos</h2>
      <ol>
        @for (p of t.pasos; track $index) {
          <li>{{ p }}</li>
        }
      </ol>
      <h2>Ten en cuenta</h2>
      <ul>
        @for (p of t.aTener; track $index) {
          <li>{{ p }}</li>
        }
      </ul>
      <h2>Enlaces oficiales</h2>
      <ul>
        @for (e of t.enlaces; track e.url) {
          <li>
            <a [href]="e.url" target="_blank" rel="noopener">{{ e.label }}</a>
          </li>
        }
      </ul>
      <ca-sources [sources]="t.fuentes" [updated]="t.revisado" />
    } @else {
      <p>No encontramos esa guía.</p>
    }
  `,
})
export class GuiaPage {
  readonly id = input<string>();
  protected readonly t = computed(() => porId(this.id()));
}
