import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { readLocal, writeLocal } from '@ca/storage';

export interface NavLink {
  path: string;
  label: string;
  /** Coincidencia exacta de ruta para marcarla como activa (p. ej., la portada). */
  exact?: boolean;
}

type Theme = 'light' | 'dark';
const isTheme = (v: unknown): v is Theme => v === 'light' || v === 'dark';

/** Aplica el tema guardado o, si no hay, el del sistema. */
export function applySavedTheme(): Theme {
  const prefersDark = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = readLocal<Theme>('tema', isTheme, prefersDark ? 'dark' : 'light');
  document.documentElement.dataset['theme'] = theme;
  return theme;
}

/** Estructura común de todas las herramientas: cabecera, navegación, contenido y pie. */
@Component({
  selector: 'ca-shell',
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="ca-skip" href="#contenido">Ir al contenido</a>
    <header class="ca-header">
      <div class="ca-header-inner">
        <a class="ca-brand" [attr.href]="isPortal() ? null : portalHref()" [routerLink]="isPortal() ? '/' : null">
          <span class="ca-brand-mark" aria-hidden="true">CA</span>
          <span
            >{{ appName() }}<small>{{ tagline() }}</small></span
          >
        </a>
        <div class="ca-header-actions">
          @if (!isPortal()) {
            <a [href]="portalHref()">Todas las herramientas</a>
          }
          <button type="button" class="ca-theme" (click)="toggleTheme()" [attr.aria-pressed]="theme() === 'dark'">
            {{ theme() === 'dark' ? 'Tema claro' : 'Tema oscuro' }}
          </button>
        </div>
      </div>
    </header>
    @if (links().length) {
      <nav class="ca-nav" aria-label="Secciones">
        <ul>
          @for (l of links(); track l.path) {
            <li>
              <a [routerLink]="l.path" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: l.exact ?? false }" ariaCurrentWhenActive="page">{{
                l.label
              }}</a>
            </li>
          }
        </ul>
      </nav>
    }
    <main class="ca-main" id="contenido" tabindex="-1">
      <ng-content />
    </main>
    <footer class="ca-footer">
      <div class="ca-footer-inner">
        <span>Ciudadano Abierto · herramientas públicas, gratuitas y de código abierto · código AGPL-3.0, contenidos CC BY 4.0</span>
        <span>Sin cuentas ni seguimiento: tus datos se quedan en este navegador</span>
        <span>Información general; no sustituye el asesoramiento profesional ni a la administración</span>
      </div>
    </footer>
  `,
})
export class CaShell {
  readonly appName = input.required<string>();
  readonly tagline = input('Ciudadano Abierto');
  readonly links = input<NavLink[]>([]);
  readonly isPortal = input(false);
  /** Enlace a la portada del ecosistema. Las apps se publican como hermanas: `/<repo>/<app>/`. */
  readonly portalHref = input('../portal/');

  protected readonly theme = signal<Theme>(applySavedTheme());

  protected toggleTheme(): void {
    const next: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(next);
    document.documentElement.dataset['theme'] = next;
    writeLocal('tema', next);
  }
}
