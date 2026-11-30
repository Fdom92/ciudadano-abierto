import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { appRoutes } from './app.routes';

describe('Observatorio España', () => {
  it('muestra la estructura común con el nombre de la herramienta', async () => {
    await TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(appRoutes)] }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.ca-brand')?.textContent).toContain('Observatorio España');
    expect(el.querySelector('main')).toBeTruthy();
  });
});
