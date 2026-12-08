import {
  evaluar,
  limiteIngresosPnc,
  limitePatrimonio,
  limiteRentasSubsidio,
  multiploBonoSocial,
  rentaGarantizada,
  subsidioMes,
  umbralBonoSocial,
  Resultado,
  Situacion,
} from './ayudas';

const base: Situacion = {
  edad: 35,
  adultos: 1,
  menores0a2: 0,
  menores3a5: 0,
  menores6a17: 0,
  monoparental: false,
  ingresosMes: 0,
  patrimonio: 0,
  residenciaUnAnio: true,
  nacimiento: false,
  diasCotizados7: 0,
  diasCotizadosVida: 0,
  sinEmpleo: false,
  diasCotizadosParo6: 0,
  comunidad: '',
  madre: false,
  bebe: false,
  residenciaMadrid5de10: false,
  altaOParo: false,
};
const de = (s: Partial<Situacion>, id: string) => evaluar({ ...base, ...s }).find((r) => r.id === id) as Resultado;

describe('renta garantizada del IMV 2026 (Seguridad Social)', () => {
  it('coincide con la tabla oficial por tamaño de hogar', () => {
    expect(rentaGarantizada(base)).toBe(733.6);
    expect(rentaGarantizada({ ...base, adultos: 2 })).toBe(953.68);
    expect(rentaGarantizada({ ...base, adultos: 2, menores6a17: 1 })).toBe(1173.76);
    expect(rentaGarantizada({ ...base, adultos: 2, menores6a17: 2 })).toBe(1393.84);
    expect(rentaGarantizada({ ...base, adultos: 2, menores6a17: 5 })).toBe(1613.92);
  });
  it('suma el complemento monoparental', () => {
    expect(rentaGarantizada({ ...base, menores0a2: 1, monoparental: true })).toBe(1115.07);
    expect(rentaGarantizada({ ...base, menores0a2: 4, monoparental: true })).toBe(1775.31);
  });
  it('escala el límite de patrimonio', () => {
    expect(limitePatrimonio(base)).toBe(26409.6);
    expect(limitePatrimonio({ ...base, adultos: 2 })).toBe(36973.44);
    expect(limitePatrimonio({ ...base, adultos: 9 })).toBe(68664.96);
  });
});

describe('evaluar', () => {
  it('IMV: podría corresponder con ingresos bajos y estima la diferencia', () => {
    const r = de({ ingresosMes: 300 }, 'imv');
    expect(r.estado).toBe('podria');
    expect(r.cuantia).toContain('433,60');
  });
  it('IMV: no corresponde si los ingresos no quedan 10 € por debajo', () => {
    expect(de({ ingresosMes: 725 }, 'imv').estado).toBe('no');
    expect(de({ ingresosMes: 723.6 }, 'imv').estado).toBe('podria');
  });
  it('IMV: patrimonio y residencia', () => {
    expect(de({ patrimonio: 30000 }, 'imv').estado).toBe('no');
    expect(de({ residenciaUnAnio: false }, 'imv').estado).toBe('no');
    expect(de({ edad: 20 }, 'imv').estado).toBe('revisar');
  });
  it('CAPI: suma por edades y aplica el 300 %', () => {
    const r = de({ adultos: 2, menores0a2: 1, menores6a17: 1, ingresosMes: 2000 }, 'capi');
    expect(r.estado).toBe('podria');
    expect(r.cuantia).toContain('172,50');
    expect(de({ adultos: 2, menores0a2: 1, ingresosMes: 3600 }, 'capi').estado).toBe('no');
    expect(de({}, 'capi').estado).toBe('no');
  });
  it('nacimiento: cotización mínima según la edad', () => {
    expect(de({ nacimiento: true, edad: 20 }, 'nacimiento').estado).toBe('podria');
    expect(de({ nacimiento: true, edad: 24, diasCotizados7: 90 }, 'nacimiento').estado).toBe('podria');
    expect(de({ nacimiento: true, edad: 30, diasCotizados7: 150, diasCotizadosVida: 300 }, 'nacimiento').estado).toBe('no');
    expect(de({ nacimiento: true, edad: 30, diasCotizadosVida: 360 }, 'nacimiento').estado).toBe('podria');
  });
  it('paro: 360 días en 6 años', () => {
    expect(de({ sinEmpleo: true, diasCotizadosParo6: 359 }, 'paro').estado).toBe('no');
    expect(de({ sinEmpleo: true, diasCotizadosParo6: 360 }, 'paro').estado).toBe('podria');
  });
  it('ordena primero las que podrían corresponder', () => {
    expect(evaluar({ ...base, sinEmpleo: true, diasCotizadosParo6: 400, ingresosMes: 2000 })[0].id).toBe('paro');
  });
});

describe('subsidio por desempleo (LGSS, arts. 274 a 278)', () => {
  const parado: Partial<Situacion> = { sinEmpleo: true, diasCotizadosParo6: 200 };
  it('límite de rentas: 75 % del SMI de 2026 sin pagas extra', () => {
    expect(limiteRentasSubsidio()).toBe(915.75);
  });
  it('de 90 a 359 días cotizados sin prestación', () => {
    expect(de({ ...parado, diasCotizadosParo6: 89 }, 'subsidio').estado).toBe('no');
    expect(de({ ...parado, diasCotizadosParo6: 90 }, 'subsidio').estado).toBe('podria');
    expect(de({ ...parado, diasCotizadosParo6: 360 }, 'subsidio').estado).toBe('no');
    expect(de({ diasCotizadosParo6: 200 }, 'subsidio').estado).toBe('no');
  });
  it('duración según lo cotizado y la familia', () => {
    expect(de({ ...parado, diasCotizadosParo6: 130 }, 'subsidio').motivos.join(' ')).toContain('hasta 4 meses');
    expect(de(parado, 'subsidio').motivos.join(' ')).toContain('hasta 6 meses.');
    expect(de({ ...parado, menores6a17: 1 }, 'subsidio').motivos.join(' ')).toContain('21 con responsabilidades familiares');
  });
  it('rentas por miembro por encima del límite: revisar', () => {
    expect(de({ ...parado, ingresosMes: 1000 }, 'subsidio').estado).toBe('revisar');
    expect(de({ ...parado, adultos: 2, ingresosMes: 900 }, 'subsidio').estado).toBe('podria');
    // Media por miembro bajo el límite, pero el hogar entero por encima: depende de si hay responsabilidades familiares.
    expect(de({ ...parado, adultos: 2, ingresosMes: 1000 }, 'subsidio').estado).toBe('revisar');
  });
  it('cuantía en % del IPREM', () => {
    expect([subsidioMes(95), subsidioMes(90), subsidioMes(80)]).toEqual([570, 540, 480]);
    expect(de(parado, 'subsidio').cuantia).toMatch(/^570\s€ al mes los primeros 180 días, 540\s€ hasta el día 360 y 480\s€ después/);
  });
});

describe('pensión no contributiva de jubilación (LGSS y RDL 3/2026)', () => {
  const mayor: Partial<Situacion> = { edad: 70, ingresosMes: 300 };
  it('límite de ingresos: la cuantía más un 70 % por conviviente', () => {
    expect(limiteIngresosPnc(1)).toBe(8803.2);
    expect(limiteIngresosPnc(2)).toBe(14965.44);
  });
  it('desde los 65 años, con ingresos por debajo de la cuantía anual', () => {
    expect(de(mayor, 'pnc').estado).toBe('podria');
    expect(de({ ...mayor, edad: 64 }, 'pnc').estado).toBe('no');
    expect(de({ ...mayor, ingresosMes: 740 }, 'pnc').estado).toBe('no');
    expect(de(mayor, 'pnc').cuantia).toMatch(/8\.803,20\s€/);
  });
  it('conviviendo: revisar si solo cumple con hijos o padres', () => {
    expect(de({ ...mayor, adultos: 2, ingresosMes: 700 }, 'pnc').estado).toBe('podria');
    // El hogar bajo el límite, pero 14.400 € al año pueden ser solo tuyos: revisar.
    expect(de({ ...mayor, adultos: 2, ingresosMes: 1200 }, 'pnc').estado).toBe('revisar');
    expect(limiteIngresosPnc(2)).toBe(14965.44);
    expect(de({ ...mayor, adultos: 2, ingresosMes: 14965.44 / 12 }, 'pnc').estado).toBe('revisar');
    expect(de({ ...mayor, adultos: 2, ingresosMes: 1300 }, 'pnc').estado).toBe('revisar');
    expect(de({ ...mayor, adultos: 2, ingresosMes: 3200 }, 'pnc').estado).toBe('no');
  });
});

describe('bono social eléctrico (RD 897/2017)', () => {
  it('umbral de renta en veces el IPREM: 1,5 más 0,3 por adulto y 0,5 por menor; +1 monoparental', () => {
    expect(multiploBonoSocial(base)).toBe(1.5);
    expect(multiploBonoSocial({ ...base, adultos: 2, menores0a2: 1, menores6a17: 1 })).toBe(2.8);
    expect(multiploBonoSocial({ ...base, menores3a5: 1, monoparental: true })).toBe(3);
    expect(multiploBonoSocial({ ...base, adultos: 2, menores3a5: 1, monoparental: true })).toBe(2.3);
  });
  it('umbral en euros con el IPREM de 14 pagas (8.400 €)', () => {
    expect(umbralBonoSocial(base)).toBe(12600);
    expect(umbralBonoSocial({ ...base, adultos: 2, menores0a2: 1, menores6a17: 1 })).toBe(23520);
  });
  it('podría con ingresos bajo el umbral; severo bajo la mitad; revisar por encima', () => {
    const bajo = de({ ingresosMes: 900 }, 'bono-social');
    expect(bajo.estado).toBe('podria');
    expect(bajo.cuantia).toMatch(/^Un 35 %/);
    expect(de({ ingresosMes: 400 }, 'bono-social').cuantia).toMatch(/^Un 50 %/);
    expect(de({ ingresosMes: 1100 }, 'bono-social').estado).toBe('revisar');
    expect(de({ ingresosMes: 1100 }, 'bono-social').motivos.join(' ')).toContain('1,5 veces el IPREM');
  });
});

describe('ayudas por comunidad: natalidad de la Comunidad de Madrid', () => {
  const madrid: Partial<Situacion> = { comunidad: 'madrid', edad: 28, madre: true, bebe: true, residenciaMadrid5de10: true, ingresosMes: 2000 };
  it('solo aparece si vives en la Comunidad de Madrid', () => {
    expect(evaluar({ ...base, ...madrid }).some((r) => r.id === 'natalidad-madrid')).toBe(true);
    expect(evaluar({ ...base, ...madrid, comunidad: 'andalucia' }).some((r) => r.id === 'natalidad-madrid')).toBe(false);
    expect(evaluar({ ...base, ...madrid, comunidad: '' }).some((r) => r.id === 'natalidad-madrid')).toBe(false);
  });
  it('500 € al mes si cumples edad, residencia y renta', () => {
    const r = de(madrid, 'natalidad-madrid');
    expect(r.estado).toBe('podria');
    expect(r.ambito).toBe('Comunidad de Madrid');
    expect(r.cuantia).toMatch(/500\s€/);
  });
  it('no corresponde con más de 30 años, sin 5 de los últimos 10 años en Madrid o sin bebé', () => {
    expect(de({ ...madrid, edad: 31 }, 'natalidad-madrid').estado).toBe('no');
    expect(de({ ...madrid, residenciaMadrid5de10: false }, 'natalidad-madrid').estado).toBe('no');
    expect(de({ ...madrid, bebe: false }, 'natalidad-madrid').estado).toBe('no');
  });
  it('renta: sola, por debajo de 30.000 €; con pareja, revisar entre 30.000 y 36.200 € según la declaración', () => {
    expect(de({ ...madrid, ingresosMes: 2600 }, 'natalidad-madrid').estado).toBe('no'); // 31.200 € con un adulto
    expect(de({ ...madrid, adultos: 2, ingresosMes: 2600 }, 'natalidad-madrid').estado).toBe('revisar');
    expect(de({ ...madrid, adultos: 2, ingresosMes: 2400 }, 'natalidad-madrid').estado).toBe('podria');
  });
});

describe('deducción por maternidad (IRPF, estatal)', () => {
  const madre: Partial<Situacion> = { madre: true, menores0a2: 1, altaOParo: true };
  it('100 € al mes por hijo menor de 3 años si trabajas de alta o cobrabas el paro', () => {
    const r = de(madre, 'maternidad');
    expect(r.estado).toBe('podria');
    expect(r.ambito).toBe('Estatal');
    expect(r.cuantia).toMatch(/100\s€/);
    expect(de({ ...madre, menores0a2: 2 }, 'maternidad').cuantia).toMatch(/200\s€/);
  });
  it('no corresponde sin hijos menores de 3, sin ser la madre o sin alta ni paro', () => {
    expect(de({ ...madre, menores0a2: 0 }, 'maternidad').estado).toBe('no');
    expect(de({ ...madre, madre: false }, 'maternidad').estado).toBe('no');
    expect(de({ ...madre, altaOParo: false }, 'maternidad').estado).toBe('no');
  });
  it('avisa de que no cuenta los meses con complemento de infancia', () => {
    expect(de({ ...madre, ingresosMes: 0 }, 'maternidad').motivos.join(' ')).toContain('Complemento de Ayuda para la Infancia');
  });
});

describe('ayudas por comunidad: deducciones por nacimiento de Andalucía y la Comunitat Valenciana', () => {
  const bebe: Partial<Situacion> = { menores0a2: 1, nacimiento: true, ingresosMes: 1500 };
  it('cada una solo aparece en su comunidad', () => {
    const ids = (c: string) => evaluar({ ...base, ...bebe, comunidad: c }).map((r) => r.id);
    expect(ids('andalucia')).toContain('nacimiento-andalucia');
    expect(ids('andalucia')).not.toContain('nacimiento-valenciana');
    expect(ids('valenciana')).toContain('nacimiento-valenciana');
    expect(ids('cataluna')).not.toContain('nacimiento-andalucia');
  });
  it('Andalucía: 200 € por hijo, 400 € con despoblación', () => {
    const r = de({ ...bebe, comunidad: 'andalucia' }, 'nacimiento-andalucia');
    expect(r.estado).toBe('podria');
    expect(r.cuantia).toMatch(/200\s€.*400\s€/);
    expect(de({ comunidad: 'andalucia' }, 'nacimiento-andalucia').estado).toBe('no');
    // Solo un menor de 0 a 2 años, sin saber si nació este año: revisar, no «podría».
    expect(de({ comunidad: 'andalucia', menores0a2: 1 }, 'nacimiento-andalucia').estado).toBe('revisar');
  });
  it('Comunitat Valenciana: según el orden del hijo y la base liquidable', () => {
    expect(de({ ...bebe, comunidad: 'valenciana' }, 'nacimiento-valenciana').estado).toBe('podria');
    expect(de({ ...bebe, comunidad: 'valenciana', menores6a17: 1 }, 'nacimiento-valenciana').cuantia).toMatch(/750\s€ por el último/);
    expect(de({ ...bebe, comunidad: 'valenciana', ingresosMes: 2400 }, 'nacimiento-valenciana').estado).toBe('revisar');
    expect(de({ ...bebe, comunidad: 'valenciana', adultos: 2, ingresosMes: 3000 }, 'nacimiento-valenciana').estado).toBe('podria');
    expect(de({ comunidad: 'valenciana' }, 'nacimiento-valenciana').estado).toBe('no');
    expect(de({ comunidad: 'valenciana', menores0a2: 1 }, 'nacimiento-valenciana').estado).toBe('revisar');
    expect(de({ ...bebe, comunidad: 'valenciana', menores6a17: 3 }, 'nacimiento-valenciana').cuantia).toMatch(/900\s€ por el último/);
    expect(de({ ...bebe, comunidad: 'valenciana', ingresosMes: 27000 / 12 }, 'nacimiento-valenciana').estado).toBe('revisar');
    expect(de({ ...bebe, comunidad: 'valenciana', adultos: 2, ingresosMes: 44000 / 12 }, 'nacimiento-valenciana').estado).toBe('revisar');
  });
});

describe('ayudas por comunidad: deducción por nacimiento de Cataluña (ATC)', () => {
  const bebe: Partial<Situacion> = { comunidad: 'cataluna', nacimiento: true, menores0a2: 1 };
  it('150 € por progenitor (300 € en conjunta); 300 € en familia monoparental', () => {
    const r = de(bebe, 'nacimiento-cataluna');
    expect(r.estado).toBe('podria');
    expect(r.ambito).toBe('Cataluña');
    expect(r.cuantia).toMatch(/^150\s€ por progenitor/);
    expect(de({ ...bebe, monoparental: true }, 'nacimiento-cataluna').cuantia).toMatch(/^300\s€/);
  });
  it('sin hijo, no; con un menor de 0 a 2 años de otro año, revisar; solo en Cataluña', () => {
    expect(de({ comunidad: 'cataluna' }, 'nacimiento-cataluna').estado).toBe('no');
    expect(de({ comunidad: 'cataluna', menores0a2: 1 }, 'nacimiento-cataluna').estado).toBe('revisar');
    expect(evaluar({ ...base, ...bebe, comunidad: 'madrid' }).some((r) => r.id === 'nacimiento-cataluna')).toBe(false);
  });
});
