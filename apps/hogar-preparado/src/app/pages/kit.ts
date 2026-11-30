/**
 * Contenido del kit de emergencia. Fuente: Protecció Civil de la Generalitat de Catalunya (autonómica),
 * leída el 27/11/2026 (docs/PARAMETROS-VERIFICADOS.md). Protección Civil estatal no ofrecía una lista en las páginas consultadas.
 */
export interface KitItem {
  id: string;
  texto: string;
  grupo: 'casa' | 'evacuacion';
}

export const KIT: KitItem[] = [
  { id: 'agua', texto: 'Agua: al menos 1,5 litros por persona y día', grupo: 'casa' },
  { id: 'comida', texto: 'Alimentos de larga duración que no necesiten cocinarse', grupo: 'casa' },
  { id: 'radio', texto: 'Radio, linterna y pilas de recambio', grupo: 'casa' },
  { id: 'botiquin', texto: 'Botiquín y medicación crónica', grupo: 'casa' },
  { id: 'documentacion', texto: 'Documentación personal', grupo: 'casa' },
  { id: 'dinero', texto: 'Dinero en efectivo y tarjeta', grupo: 'casa' },
  { id: 'movil', texto: 'Teléfono móvil y cargador', grupo: 'casa' },
  { id: 'ropa', texto: 'Ropa y calzado', grupo: 'evacuacion' },
  { id: 'impermeable', texto: 'Impermeable', grupo: 'evacuacion' },
  { id: 'higiene', texto: 'Artículos de higiene', grupo: 'evacuacion' },
  { id: 'llaves', texto: 'Llaves de casa', grupo: 'evacuacion' },
];

export const KIT_FUENTE = {
  label: 'Protecció Civil (Generalitat de Catalunya) · Equipo de emergencias',
  url: 'https://interior.gencat.cat/es/arees_dactuacio/proteccio_civil/consells_autoproteccio_emergencia/preparat_per_les_emergencies/equip_emergencies/',
};
