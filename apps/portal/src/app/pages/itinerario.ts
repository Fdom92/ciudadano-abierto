import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { ITINERARIOS, itinerarioPorId } from '@ca/data-access';
import { resolverItinerario } from './itinerarios';

const TIPO = { derecho: 'Tu derecho', tramite: 'Trámite', herramienta: 'Herramienta' } as const;

/** Itinerario «¿Qué hago si…?»: los pasos de una situación de vida, cada uno con su ficha verificada. */
@Component({
  selector: 'ca-itinerario',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p><a routerLink="/">← Todas las herramientas</a></p>
    @if (it(); as it) {
      <header class="ca-tool-head">
        <h1>{{ it.pregunta }}</h1>
        <p class="ca-muted">{{ it.resumen }}</p>
      </header>
      @for (f of fases(); track f.titulo; let n = $index) {
        <section class="pt-fase" [attr.aria-labelledby]="'fase-' + n">
          <h2 [id]="'fase-' + n">{{ n + 1 }}. {{ f.titulo }}</h2>
          <ul class="pt-pasos">
            @for (p of f.pasos; track $index) {
              <li class="ca-card pt-paso">
                <span class="ca-tag">{{ tipo[p.tipo] }}</span>
                <h3>{{ p.titulo }}</h3>
                <p>{{ p.texto }}</p>
                <p class="pt-paso-enlaces">
                  @if (p.fuente; as fu) {
                    <a [href]="fu.url" target="_blank" rel="noopener">{{ fu.label }}</a>
                  }
                  <a [href]="p.enlace.url">{{ p.enlace.label }}</a>
                </p>
              </li>
            }
          </ul>
        </section>
      }
      <p class="ca-tool-nota">
        Información general, no asesoramiento. Este itinerario no añade cifras ni requisitos: cada paso remite a su ficha, comprobada en la fuente
        oficial. Si algo no encaja con tu caso, consulta al organismo correspondiente.
      </p>
      <nav aria-label="Otras situaciones" class="pt-otras">
        <h2>Otras situaciones</h2>
        <ul>
          @for (o of otros(); track o.id) {
            <li>
              <a [routerLink]="['/que-hago-si', o.id]">{{ o.pregunta }}</a>
            </li>
          }
        </ul>
      </nav>
    } @else {
      <h1>¿Qué hago si…?</h1>
      <p>No encontramos esa situación. Estas son las que hay:</p>
      <ul>
        @for (o of otros(); track o.id) {
          <li>
            <a [routerLink]="['/que-hago-si', o.id]">{{ o.pregunta }}</a>
          </li>
        }
      </ul>
    }
  `,
})
export class ItinerarioPage {
  readonly id = input<string>();
  protected readonly it = computed(() => itinerarioPorId(this.id()));
  protected readonly fases = computed(() => {
    const i = this.it();
    return i ? resolverItinerario(i) : [];
  });
  protected readonly otros = computed(() => ITINERARIOS.filter((i) => i.id !== this.id()));
  protected readonly tipo = TIPO;
  constructor() {
    const title = inject(Title);
    effect(() => {
      const i = this.it();
      if (i) title.setTitle(`${i.titulo} · ¿Qué hago si…? · Ciudadano Abierto`);
    });
  }
}
