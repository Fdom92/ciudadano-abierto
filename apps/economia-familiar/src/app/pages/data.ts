import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { clearLocal, exportLocal, importLocal } from '@ca/storage';
import { CaNotice, CaPageHeader } from '@ca/ui';
import { SCOPE, validarCopia } from './store';

@Component({
  selector: 'ca-data',
  imports: [CaPageHeader, CaNotice],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ca-page-header
      title="Mis datos"
      intro="Tus movimientos y objetivos viven solo en este navegador. Desde aquí puedes copiarlos, restaurarlos o borrarlos."
    />
    @if (mensaje(); as m) {
      <ca-notice [kind]="m.error ? 'aviso' : 'info'"
        ><p>{{ m.texto }}</p></ca-notice
      >
    }
    <div class="ca-grid">
      <section class="ca-card">
        <h2 style="margin-top:0">Exportar</h2>
        <p>Descarga un archivo con todos tus datos para guardarlo o llevarlo a otro dispositivo.</p>
        <button type="button" class="ca-button" (click)="exportar()">Descargar copia</button>
      </section>
      <section class="ca-card">
        <h2 style="margin-top:0">Importar</h2>
        <p>Restaura una copia descargada antes. Se comprueba el archivo; si no es válido, no se cambia nada.</p>
        <label class="ca-archivo">
          <input type="file" accept="application/json,.json" (change)="importar($any($event.target).files?.[0]); $any($event.target).value = ''" />
          <span class="ca-button secondary">Elegir archivo de copia</span>
        </label>
      </section>
      <section class="ca-card">
        <h2 style="margin-top:0">Borrar todo</h2>
        <p>Elimina de este navegador todos los datos de Economía Familiar. No se puede deshacer.</p>
        <button type="button" class="ca-button danger" (click)="borrar()">Borrar mis datos</button>
      </section>
    </div>
  `,
})
export class DataPage {
  protected readonly mensaje = signal<{ texto: string; error: boolean } | null>(null);
  protected exportar(): void {
    const blob = new Blob([JSON.stringify(exportLocal(SCOPE), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `economia-familiar-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
  protected async importar(file: File | undefined): Promise<void> {
    if (!file) return;
    try {
      const keys = importLocal(JSON.parse(await file.text()), SCOPE, validarCopia);
      this.mensaje.set({ texto: `Copia restaurada (${keys.length} conjuntos de datos). Vuelve a «Mis cuentas» para verla.`, error: false });
    } catch {
      this.mensaje.set({ texto: 'El archivo no es una copia válida de Economía Familiar. No se ha cambiado nada.', error: true });
    }
  }
  protected borrar(): void {
    if (!confirm('¿Borrar todos los datos de Economía Familiar de este navegador?')) return;
    const n = clearLocal(SCOPE);
    this.mensaje.set({ texto: `Datos borrados (${n} conjuntos).`, error: false });
  }
}
