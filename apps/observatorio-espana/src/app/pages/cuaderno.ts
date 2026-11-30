import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CaNotice, CaPageHeader } from '@ca/ui';

/**
 * Cuaderno personal de la V10. Se conserva su clave de almacenamiento, `oe-records` (sin el prefijo `ca:`),
 * para no perder los registros que ya tenían las personas usuarias.
 */
export const CLAVE = 'oe-records';
export const ESTADOS = ['Pendiente de verificar', 'No iniciado', 'En curso', 'Cumplido', 'Incumplido'];

export interface Afirmacion {
  type?: string;
  actor: string;
  party?: string;
  text?: string;
  claim: string;
  origin: string;
  status: string;
}
export interface Compromiso {
  type?: string;
  actor: string;
  party: string;
  text: string;
  origin: string;
  status: string;
}
export interface Cuaderno {
  claims: Afirmacion[];
  promises: Compromiso[];
}

export function leerCuaderno(storage: Pick<Storage, 'getItem'> | null): Cuaderno | null {
  try {
    const v = JSON.parse(storage?.getItem(CLAVE) || '{"claims":[],"promises":[]}');
    if (!Array.isArray(v.claims) || !Array.isArray(v.promises)) return null;
    return v as Cuaderno;
  } catch {
    return null;
  }
}

@Component({
  selector: 'ca-cuaderno',
  imports: [CaPageHeader, CaNotice],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      eyebrow="Personal"
      title="Mi cuaderno"
      intro="Guarda afirmaciones o compromisos que quieras investigar. El cuaderno se conserva solo en este navegador; exporta una copia para guardarla."
    />
    @if (cuaderno(); as c) {
      <form class="ca-card ca-form" (submit)="$event.preventDefault(); guardar($any($event.target))">
        <h2 style="margin:0">Registrar una pista</h2>
        <div class="ca-grid" style="margin:0">
          <label class="ca-field"
            ><span>Tipo</span
            ><select name="type">
              <option>Afirmación</option>
              <option>Compromiso</option>
            </select></label
          >
          <label class="ca-field"><span>Autor o administración</span><input name="actor" required /></label>
          <label class="ca-field"><span>Partido o ámbito</span><input name="party" /></label>
        </div>
        <label class="ca-field"><span>Enunciado</span><textarea name="text" required rows="3"></textarea></label>
        <label class="ca-field"><span>Fuente, fecha y plazo</span><input name="origin" required /></label>
        <button class="ca-button" style="justify-self:start">Guardar</button>
        <p role="status">{{ aviso() }}</p>
      </form>
      <h2>Registros personales</h2>
      @if (c.claims.length + c.promises.length) {
        <div class="ca-scroll">
          <table class="ca-table">
            <thead>
              <tr>
                <th>Registro</th>
                <th>Fuente</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              @for (a of c.claims; track $index) {
                <tr>
                  <td>
                    {{ a.claim }}<br /><span class="ca-muted">{{ a.actor }}</span>
                  </td>
                  <td>{{ a.origin }}</td>
                  <td>{{ a.status }}</td>
                </tr>
              }
              @for (p of c.promises; track $index; let i = $index) {
                <tr>
                  <td>
                    {{ p.text }}<br /><span class="ca-muted">{{ p.party }}</span>
                  </td>
                  <td>{{ p.origin }}</td>
                  <td>
                    <select aria-label="Estado del compromiso" (change)="estado(i, $any($event.target).value)">
                      @for (e of estados; track e) {
                        <option [selected]="e === p.status">{{ e }}</option>
                      }
                    </select>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <p class="ca-muted">Aún no hay registros.</p>
      }
      <p><button type="button" class="ca-button secondary" (click)="exportar()">Exportar cuaderno JSON</button></p>
    } @else {
      <ca-notice kind="aviso"><p>No se puede leer el cuaderno guardado en este navegador.</p></ca-notice>
    }
  `,
})
export class CuadernoPage {
  protected readonly estados = ESTADOS;
  protected readonly cuaderno = signal<Cuaderno | null>(leerCuaderno(globalThis.localStorage ?? null));
  protected readonly aviso = signal('');
  private persistir(c: Cuaderno): boolean {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(c));
      return true;
    } catch {
      this.aviso.set('El navegador no permite guardar. Exporta el cuaderno antes de salir.');
      return false;
    }
  }
  protected guardar(form: HTMLFormElement): void {
    const v = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const c = this.cuaderno();
    if (!c) return;
    const nuevo: Cuaderno =
      v['type'] === 'Compromiso'
        ? {
            ...c,
            promises: [
              ...c.promises,
              { type: v['type'], actor: v['actor'], party: v['party'] || v['actor'], text: v['text'], origin: v['origin'], status: 'Pendiente de verificar' },
            ],
          }
        : {
            ...c,
            claims: [
              ...c.claims,
              { type: v['type'], actor: v['actor'], party: v['party'], text: v['text'], claim: v['text'], origin: v['origin'], status: 'Pendiente' },
            ],
          };
    if (this.persistir(nuevo)) this.aviso.set('Registro guardado.');
    this.cuaderno.set(nuevo);
    form.reset();
  }
  protected estado(i: number, status: string): void {
    const c = this.cuaderno();
    if (!c) return;
    const nuevo = { ...c, promises: c.promises.map((p, k) => (k === i ? { ...p, status } : p)) };
    this.cuaderno.set(nuevo);
    this.persistir(nuevo);
  }
  protected exportar(): void {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(this.cuaderno(), null, 2)], { type: 'application/json' }));
    a.download = 'cuaderno-observatorio.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 500);
  }
}
