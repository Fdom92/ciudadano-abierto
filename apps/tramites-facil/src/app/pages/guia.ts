import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CaCheckbox, CaSources } from '@ca/ui';
import { tramitePorId as porId } from '@ca/data-access';

@Component({
  selector: 'ca-guia',
  imports: [CaCheckbox, CaSources, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p><a routerLink="/">← Todos los trámites</a></p>
    @if (t(); as t) {
      <header class="ca-tool-head">
        <h1>{{ t.titulo }}</h1>
        <p class="ca-muted">{{ t.resumen }}</p>
      </header>
      @if (t.enlaces[0]; as principal) {
        <p>
          <a class="ca-button" [href]="principal.url" target="_blank" rel="noopener">{{ principal.label }}</a>
        </p>
      }
      <h2>Qué necesitas</h2>
      <ul class="ca-lista-check">
        @for (p of t.necesitas; track $index) {
          <li><ca-checkbox [label]="p" [value]="marcado().has($index)" (valueChange)="marcar($index)" /></li>
        }
      </ul>
      <h2>Pasos</h2>
      <ol class="ca-pasos">
        @for (p of t.pasos; track $index) {
          <li>{{ p }}</li>
        }
      </ol>
      <details class="ca-tool-detalle">
        <summary>Más información: quién puede hacerlo, qué tener en cuenta y fuentes</summary>
        <div class="ca-tool-detalle-body">
          @for (p of t.queEs; track $index) {
            <p>{{ p }}</p>
          }
          <h3>Quién puede hacerlo</h3>
          @for (p of t.quien; track $index) {
            <p>{{ p }}</p>
          }
          <h3>Ten en cuenta</h3>
          <ul>
            @for (p of t.aTener; track $index) {
              <li>{{ p }}</li>
            }
          </ul>
          @if (t.enlaces.length > 1) {
            <h3>Enlaces oficiales</h3>
            <ul>
              @for (e of t.enlaces; track e.url) {
                <li>
                  <a [href]="e.url" target="_blank" rel="noopener">{{ e.label }}</a>
                </li>
              }
            </ul>
          }
          <ca-sources [sources]="t.fuentes" [updated]="t.revisado" />
        </div>
      </details>
    } @else {
      <p>No encontramos esa guía.</p>
    }
  `,
})
export class GuiaPage {
  readonly id = input<string>();
  protected readonly t = computed(() => porId(this.id()));
  /** Lo que ya tienes preparado (solo en esta visita). */
  protected readonly marcado = signal(new Set<number>());
  protected marcar(i: number): void {
    this.marcado.update((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  }
}
