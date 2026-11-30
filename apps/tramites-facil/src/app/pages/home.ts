import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { searchItems } from '@ca/search';
import { CaPageHeader } from '@ca/ui';
import { TRAMITES } from './tramites';

@Component({
  selector: 'ca-home',
  imports: [CaPageHeader, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Guías paso a paso"
      title="¿Cómo hago este trámite?"
      intro="Qué necesitas, los pasos y el enlace oficial, explicado con palabras sencillas. Cada guía está comprobada en la sede del organismo."
    />
    <label class="ca-field" style="max-width:36rem">
      <span>Busca un trámite</span>
      <input type="search" placeholder="Ej.: DNI, vida laboral, firmar por internet" [value]="q()" (input)="q.set($any($event.target).value)" />
    </label>
    <div class="ca-grid" style="margin-top:1rem">
      @for (t of lista(); track t.id) {
        <a class="ca-card" [routerLink]="['/', t.id]" style="text-decoration:none;color:inherit">
          <h2 style="margin:0 0 .3rem;font-size:1.15rem">{{ t.titulo }}</h2>
          <p style="margin:0">{{ t.resumen }}</p>
          <p class="ca-muted" style="margin:.5rem 0 0">{{ t.organismo }}</p>
        </a>
      } @empty {
        <p>No hay ninguna guía con esas palabras todavía.</p>
      }
    </div>
    <h2>Próximas guías</h2>
    <p class="ca-muted">Empadronarse, tarjeta sanitaria y certificados administrativos, cuando sus pasos estén comprobados en la sede oficial.</p>
  `,
})
export class HomePage {
  protected readonly q = signal('');
  protected readonly lista = computed(() => {
    const q = this.q().trim();
    if (!q) return TRAMITES;
    return searchItems(
      TRAMITES.map((t) => ({ ...t, title: t.titulo, keywords: t.palabras })),
      q,
      10,
    ).map((h) => h.item);
  });
}
