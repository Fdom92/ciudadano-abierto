// Utilidades mínimas de la V10 original (historial de git), web/interfaz.js que necesita el buscador, sin dependencias del DOM.
export const safe = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
export const fold = (value) => String(value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const num = (value, digits = 2) => (Number.isFinite(value) ? value.toLocaleString('es-ES', { maximumFractionDigits: digits, useGrouping: 'always' }) : 'Sin dato');
export function link(url, label) {
  return /^https?:\/\//.test(url) ? '<a class="src" href="' + safe(url) + '" target="_blank" rel="noopener noreferrer">' + safe(label) + '</a>' : '';
}
export const route = (page, params = {}) => '#' + page + (Object.keys(params).length ? '?' + new URLSearchParams(params) : '');
/** En la app Angular los datos se cargan con @ca/data-access; esta función solo se usa en `bindSearch`, que no se porta. */
export const readJson = async (path) => {
  const response = await fetch(new URL('datos/' + path + '.json', document.baseURI));
  if (!response.ok) throw Error('Falta ' + path);
  return response.json();
};
