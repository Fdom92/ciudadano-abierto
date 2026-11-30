import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { appRoutes } from './app.routes';

describe('Mi Poder Adquisitivo', () => {
  it('muestra la estructura común con el nombre de la herramienta', async () => {
    await TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(appRoutes)] }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.ca-brand')?.textContent).toContain('Mi Poder Adquisitivo');
    expect(el.querySelector('main')).toBeTruthy();
  });
});
