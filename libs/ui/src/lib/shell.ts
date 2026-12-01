import { ChangeDetectionStrategy, Component, input, signal, computed, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ICONOS, LOGO } from './iconos';
import { readLocal, writeLocal } from '@ca/storage';
import { VERSION_CORTA } from '@ca/utilities';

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
        @if (!isPortal()) {
          <a class="ca-icon-btn" [href]="portalHref()" aria-label="Volver a todas las herramientas" title="Todas las herramientas">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </a>
        }
        <a class="ca-brand" [attr.href]="isPortal() ? null : portalHref()" [routerLink]="isPortal() ? '/' : null">
          <svg class="ca-brand-mark" viewBox="0 0 24 24" aria-hidden="true" [innerHTML]="marca()"></svg>
          <span>{{ appName() }}</span>
        </a>
        <button
          type="button"
          class="ca-icon-btn ca-theme"
          (click)="toggleTheme()"
          [attr.aria-label]="theme() === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'"
          [attr.title]="theme() === 'dark' ? 'Tema claro' : 'Tema oscuro'"
        >
          @if (theme() === 'dark') {
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
            </svg>
          } @else {
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>
          }
        </button>
      </div>
    </header>
    @if (links().length) {
      <nav class="ca-nav" [class.ca-nav-pocas]="links().length <= 4" aria-label="Secciones">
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
        <span
          >Versión {{ version }} ·
          <a href="https://github.com/Fdom92/ciudadano-abierto/blob/main/CHANGELOG.md" target="_blank" rel="noopener">novedades</a></span
        >
      </div>
    </footer>
  `,
})
export class CaShell {
  /** Versión del proyecto, en el pie. */
  protected readonly version = VERSION_CORTA;
  readonly appName = input.required<string>();
  /** No se muestra (la cabecera solo lleva el nombre); se acepta para no romper las apps que lo pasan. */
  readonly tagline = input('Ciudadano Abierto');
  readonly links = input<NavLink[]>([]);
  readonly isPortal = input(false);
  /** Identificador de la herramienta (el de su carpeta en apps/): su icono va junto al nombre. Sin él, el logo. */
  readonly herramienta = input('');
  private readonly sanitizer = inject(DomSanitizer);
  /** Los iconos son constantes del propio código (iconos.ts), no contenido externo. */
  protected readonly marca = computed((): SafeHtml => this.sanitizer.bypassSecurityTrustHtml(ICONOS[this.herramienta()] ?? LOGO));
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
