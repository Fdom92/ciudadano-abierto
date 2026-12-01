import { calcularFactura, IMPUESTO_ELECTRICIDAD } from '@ca/calculators';
import { aFactura, TARIFA_INICIAL } from './tarifa';

describe('Mi Luz: tarifa de partida', () => {
  it('incluye el impuesto eléctrico al tipo general: con los cuatro datos de la factura el total no se queda corto', () => {
    expect(TARIFA_INICIAL.impuestoElectricoPct).toBe(IMPUESTO_ELECTRICIDAD.tipoGeneral);
    expect(calcularFactura(aFactura({ ...TARIFA_INICIAL, kwh: 270 })).total).toBe(63.16);
  });
});
