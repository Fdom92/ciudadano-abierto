/**
 * Registra el service worker solo en el sitio publicado, que enlaza un manifiesto (scripts/build-pages.mjs).
 * En desarrollo no hay manifiesto y no se registra nada.
 */
export function registerServiceWorker(): void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  if (!document.querySelector('link[rel="manifest"]')) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {
      /* Sin service worker la app sigue funcionando con conexión. */
    });
  });
}
