# Parámetros y fuentes verificadas (consulta: 27 de noviembre de 2026; cotizaciones, SMI, RETA, leyes y ayudas: 30 de noviembre de 2026; gastos genéricos del RETA e impuesto eléctrico: 1 de diciembre de 2026)

Registro de lectura: qué se leyó, dónde y cuándo. Las cifras que usan las herramientas están en `data/normativa/` (y las fichas, en
`data/contenido/`); cada cifra de allí debe estar anotada aquí con su fuente.

## Leído directamente en la fuente
- **Retenciones IRPF 2026** — algoritmo AEAT desde el 10/09/2026: `docs/fuentes/aeat-algoritmo-retenciones-2026-desde-10sep.txt`
  (gastos, reducción art. 20, mínimos, tabla de exención, escala 19/24/30/37/45/47 %, límite del 43 % y tipos mínimos).
  Origen: https://sede.agenciatributaria.gob.es/Sede/Retenciones.shtml. La diferencia sustantiva vista respecto al periodo anterior es la inclusión de La Palma;
  solo se revisó el principio de la comparación. Es la retención, no la cuota final del IRPF.
- **IVA 2026** — `docs/fuentes/aeat-tipos-iva-2026.txt`. General 21 %. Electricidad ≤10 kW: 10 % solo del 22/03 al 31/05/2026; resto del año, 21 %.
  Releído en el BOE el 08/12/2026. Real Decreto-ley 7/2026, art. 42.a (https://www.boe.es/buscar/act.php?id=BOE-A-2026-6544, consolidado):
  10 % desde el 22/03/2026 hasta el 30/06/2026 a los contratos con potencia «inferior a 10 kW» y a quien cobra el bono social como **vulnerable
  severo** (o en riesgo de exclusión), con cualquier potencia; junio, solo si el IPC de la electricidad de abril sube más de un 15 %. El Real
  Decreto-ley 10/2026 (BOE-A-2026-9286, disp. final 2.2) lo redacta «**inferior o igual a 10 kW**» y su preámbulo dice que es para «evitar cualquier
  género de dudas sobre la interpretación de las redacciones originales, sin que ello signifique una modificación de su contenido»: 10 kW exactos
  tienen el 10 % desde el 22/03 (así lo aplica también el simulador de la CNMC). RDL 18/2026 (https://www.boe.es/buscar/doc.php?id=BOE-A-2026-14112), arts. 10 y 11, y
  RDL 25/2026 (https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20265), arts. 18 y 19: el mismo 10 % (≤10 kW o vulnerable severo) en agosto,
  septiembre, noviembre y diciembre, con la misma condición del IPC de junio, julio, septiembre y octubre. Ninguna se cumplió (INE, ver el impuesto
  eléctrico): en 2026 el 10 % solo rigió del 22/03 al 31/05. Devengo (Ley 37/1992, art. 75.Uno.7.º, https://www.boe.es/buscar/act.php?id=BOE-A-1992-28740, leído el 08/12/2026): en los suministros, cuando resulta exigible el precio, así que
  manda la fecha de la factura.
- **Retención profesional**: 15 %; 7 % en el año de inicio y los dos siguientes (cuadro AEAT, 1/01–9/09/2026).
- **Kit de emergencia**: agua, mínimo 1,5 l por persona y día; radio, linterna y pilas, botiquín y medicación crónica, documentación, efectivo y tarjeta,
  móvil y cargador, alimentos de larga duración sin cocinar; evacuación: ropa y calzado, impermeable, higiene, llaves.
  Fuente: Protecció Civil de la Generalitat (autonómica, no estatal):
  https://interior.gencat.cat/es/arees_dactuacio/proteccio_civil/consells_autoproteccio_emergencia/preparat_per_les_emergencies/equip_emergencies/
- **Estatuto de los Trabajadores** (https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430):
  37.3 matrimonio o pareja de hecho 15 días naturales; accidente o enfermedad graves, hospitalización o intervención con reposo 5 días (hasta 2.º grado o conviviente);
  fallecimiento 10 días laborables (cónyuge, pareja, 1.er grado consanguíneo) o 3, ampliables en 2 (1.er grado afín, 2.º grado); mudanza 1 día.
  48.4 nacimiento 20 semanas, 34 en monoparentalidad, 6 primeras obligatorias. 53 despido objetivo: 20 días/año, máx. 12 mensualidades, preaviso 15 días.
  56 improcedente: 33 días/año, máx. 24 mensualidades.
- **Cotización del trabajador 2026** — Orden PJC/297/2026 (https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-7296), leída el 30/11/2026.
  Art. 4: contingencias comunes 28,30 % (23,60 empresa, **4,70 trabajador**). Art. 33.2: desempleo indefinido 7,05 % (5,5 + **1,55**),
  duración determinada 8,30 % (6,70 + **1,60**); formación profesional 0,70 % (0,60 + **0,10**). MEI 0,90 % (0,75 + **0,15**).
  Art. 2: base máxima **5.101,20 €/mes**. Art. 3: bases mínimas grupo 1 **1.989,30**, grupos 4 a 7 **1.424,40 €/mes**.
  Solidaridad (trabajador): **0,19 %** de 5.101,21 a 5.611,32 €; **0,21 %** de 5.611,33 a 7.651,80 €; **0,24 %** por encima.
- **SMI 2026** — Real Decreto 126/2026 (https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-3815), leído el 30/11/2026:
  art. 1, **1.221 €/mes** (40,70 €/día); art. 3, cuantía anual mínima **17.094 €**.
- **RETA 2026** — Orden PJC/297/2026, art. 18, leída el 30/11/2026. Rendimiento neto mensual → base mínima / máxima:
  ≤670: 653,59/718,94 · ≤900: 718,95/900 · <1.166,70: 849,67/1.166,70 · ≤1.300: 950,98/1.300 · ≤1.500: 960,78/1.500 · ≤1.700: 960,78/1.700 ·
  ≤1.850: 1.143,79/1.850 · ≤2.030: 1.209,15/2.030 · ≤2.330: 1.274,51/2.330 · ≤2.760: 1.356,21/2.760 · ≤3.190: 1.437,91/3.190 ·
  ≤3.620: 1.519,61/3.620 · ≤4.050: 1.601,31/4.050 · ≤6.000: 1.732,03/5.101,20 · >6.000: 1.928,10/5.101,20.
  Tipos: contingencias comunes 28,30 %; profesionales 1,30 %; cese de actividad 0,90 %; formación profesional 0,10 %; MEI 0,90 % (suma: 31,50 %, cálculo propio).
  Releída el 08/12/2026: contingencias comunes, profesionales y MEI en el art. 18; cese de actividad y formación profesional en el art. 37.
  La guía de Import@ss (https://portal.seg-social.gob.es/wps/portal/importass/importass/Colectivos/Trabajo+Autonomo/guia,
  «¿Cómo se calcula la cuota mensual a pagar?», consultada el 07/12/2026) dice 31,40 %; manda la Orden (31,50 %). Sin simulador público
  del RETA, los casos de prueba de los límites de tramo están calculados a mano desde la Orden.
  Rendimiento neto para cotizar en estimación directa: casilla 0224 + 0186 (AEAT, sistema de cotización de autónomos; pendiente de releer).
  Numeración (art. 18.1): **tabla reducida, tramos 1 a 3** (≤670; >670 y ≤900; >900 y <1.166,70) y **tabla general, tramos 1 a 12**
  (≥1.166,70 y ≤1.300 … >6.000). Cada tabla empieza en el tramo 1.
- **Deducción por gastos genéricos del RETA** — LGSS, texto consolidado actualizado el 25/11/2026 (https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724),
  leído el 01/12/2026. Art. 308.1.c), regla 2.ª: a los rendimientos computables se les aplica una deducción por gastos genéricos del **7 %**, salvo los
  incluidos por el art. 305.2 b) (administradores o consejeros con control efectivo de una sociedad de capital; al menos la mitad del capital) y e)
  (socios trabajadores de sociedades laborales con al menos el 50 % junto con familiares convivientes), en que es del **3 %**; basta con 90 días de alta
  en esos supuestos. En estimación directa, el rendimiento computable es el rendimiento neto más las cuotas de la Seguridad Social del titular
  (308.1.c), regla 1.ª). Art. 308.1.a), regla 4.ª: los de las letras b) y e) del 305.2 (y los familiares del 305.2.k) no pueden elegir una base inferior
  a la base mínima de contingencias comunes del grupo 7 del Régimen General (**1.424,40 €/mes** en 2026, ver arriba).

- **Estatuto de los Trabajadores, más artículos** (texto consolidado, actualizado el 25/11/2026, leído el 30/11/2026): 34 jornada máxima 40 h
  semanales de promedio anual, máximo 9 h ordinarias diarias salvo convenio, 12 h entre jornadas, descanso de 15 min si la jornada continuada
  supera 6 h; 35 horas extra pagadas al menos como la ordinaria o compensadas con descanso (en defecto de pacto, en 4 meses), máximo 80 al año;
  37.3 b bis duelo 10 días laborables (cónyuge, pareja, 1.er grado de consanguinidad) o 3 laborables (1.er grado de afinidad, 2.º grado), +2 con
  desplazamiento, dentro de las 4 semanas siguientes; 37.4 lactancia 1 h diaria (o dos fracciones) hasta los 9 meses, sustituible por media hora
  menos de jornada o acumulable, intransferible; 38 vacaciones mínimo 30 días naturales, no sustituibles por dinero, fechas conocidas 2 meses antes.
- **Ley de Arrendamientos Urbanos** (https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003, actualizada el 13/11/2026, leída el 30/11/2026):
  9.1 prórroga obligatoria anual hasta 5 años (7 si el arrendador es persona jurídica), salvo aviso del inquilino con 30 días; 10.1 prórroga tácita
  anual hasta 3 años más si nadie avisa (arrendador 4 meses, arrendatario 2); 11.1 desistimiento del inquilino tras 6 meses con 30 días de aviso,
  sin indemnización (redacción vigente desde el 08/10/2026); 18.1 actualización anual solo si se pacta, con el límite de la variación del IRAV;
  18.2 exigible desde el mes siguiente a la notificación escrita; 36.1 fianza de una mensualidad; 36.4 intereses si no se devuelve en un mes;
  36.5 garantía adicional máxima de dos mensualidades en contratos de hasta 5 (o 7) años y prohibición de exigir seguros de impago.
- **Ley General para la Defensa de los Consumidores y Usuarios** (https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555, actualizada el
  25/11/2026, leída el 30/11/2026): 92 ámbito de contratos a distancia y fuera del establecimiento; 102 desistimiento en 14 días naturales sin
  motivo (30 en visitas a domicilio no solicitadas y excursiones); 104 plazo desde la recepción de los bienes; 107.1 reembolso, incluida la
  entrega ordinaria, en 14 días; 120 falta de conformidad: 3 años en bienes, 2 en contenidos digitales, mínimo pactable de 1 año en segunda mano.
- **Ingreso Mínimo Vital 2026** (https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/PrestacionesPensionesTrabajadores/65850d68-8d06-4645-bde7-05374ee42ac7,
  leído el 30/11/2026): renta garantizada 733,60 €/mes una persona; +30 % por miembro adicional hasta 220 % (953,68; 1.173,76; 1.393,84; 1.613,92 €);
  monoparental +22 % (1.115,07 € con un menor). Titular ≥23 años (excepciones de 18 a 22); residencia legal y efectiva de 1 año; ingresos al menos 10 €
  por debajo de la renta garantizada; patrimonio sin vivienda habitual < 26.409,60 € × escala (+0,4 por miembro, máx. 2,6). Cuantía = renta garantizada − ingresos.
  **Complemento de Ayuda para la Infancia** (misma página): por menor, 115 € (<3 años), 80,50 € (3 a 5), 57,50 € (6 a 17);
  ingresos < 300 % de la renta garantizada y patrimonio < 150 % del límite.
- **Nacimiento y cuidado de menor** (https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/PrestacionesPensionesTrabajadores/6b96a085-4dc0-47af-b2cb-97e00716791e,
  leído el 30/11/2026): alta; carencia <21 años ninguna; 21–25, 90 días en 7 años o 180 en la vida; ≥26, 180 en 7 años o 360 en la vida; 100 % de la base reguladora.
- **Prestación contributiva por desempleo** (https://www.sepe.es/HomeSepe/prestaciones-desempleo/prestacion-contributiva/prestacion-contributiva-mas-de-un-anyo.html,
  leído el 30/11/2026): situación legal de desempleo, inscripción como demandante, ≥360 días cotizados en los 6 años anteriores; 70 % de la base reguladora
  los primeros 180 días y 60 % después; solicitud en 15 días hábiles. Topes y tabla de duración: no leídos, no se publican.
- **DNI** (https://www.dnielectronico.es/PortalDNIe/PRF1_Cons02.action?pag=REF_420, REF_480, REF_1070, leído el 30/11/2026; RD 255/2025): renovar en
  los últimos 180 días, en persona; DNI anterior (o denuncia); foto 32×26 mm, fondo blanco, ≤2 años; empadronamiento ≤3 meses si cambia el domicilio
  (no si se consulta el padrón y lleva ≥2 meses); tasa 12 € (gratis por cambio de datos con DNI en vigor o familia numerosa); validez <5 años: 2;
  5–29: 5; 30–69: 10; ≥70: más de diez; certificados del chip: 2 años. Cita previa en www.citapreviadnie.es (enlazada por la fuente; no leída).
- **Cl@ve** (https://clave.gob.es/registro/como-puedo-registrarme y subpáginas, leído el 30/11/2026): registro por videoidentificación (app; solo
  españoles con DNI en vigor; básico, avanzado tras revisión), carta de invitación (domicilio fiscal, CSV de 16 caracteres; básico), certificado o
  DNIe (avanzado) u oficina (en persona, sin representante; avanzado). Móvil propio (un DNI/NIE por número) y correo. Nivel básico no sirve para Cl@ve Firma.
- **Vida laboral** (sede.seg-social.gob.es, Ciudadanos › Informes y certificados, leído el 30/11/2026): consulta online identificándose como persona
  física; por correo postal desde Importass («Recibir informe en mi domicilio»).
- **Certificado FNMT persona física** (https://www.sede.fnmt.gob.es/certificados/persona-fisica/obtener-certificado-software y acreditar-identidad,
  leído el 30/11/2026): 4 pasos (configurador, solicitud con código por correo, acreditación presencial, descarga en el mismo equipo y usuario);
  mayores de 18 o emancipados; más de 2.400 oficinas, no Correos; representante solo con firma legitimada ante notario; DNI digital admitido desde el 2/04/2026.
- **Cuota reducida de inicio («tarifa plana»)** — Ley 20/2007, art. 38 ter (https://www.boe.es/buscar/act.php?id=BOE-A-2007-13409, consolidada
  02/09/2026, leída el 30/11/2026): alta inicial o sin alta en 2 años (3 si ya se disfrutó); 12 meses; otros 12 si rendimientos < SMI anual;
  24 y 36 meses con discapacidad ≥33 %, violencia de género o terrorismo; se pide al darse de alta; excluye familiares hasta 2.º grado.
  Cuantía: RDL 13/2022, DT 5.ª (BOE-A-2022-12482): 80 €/mes en 2023–2025; desde 2026, la que fije la LPGE. **2026: no encontrada** (presupuestos
  prorrogados; no está en la Orden PJC/297/2026 ni en el RDL 3/2026). No publicar cifra para 2026.
- **Impuesto Especial sobre la Electricidad** — Ley 38/1992 de Impuestos Especiales (https://www.boe.es/buscar/act.php?id=BOE-A-1992-28741,
  texto consolidado actualizado el 30/09/2026, leído el 01/12/2026). Art. 97: base = la del IVA sin las cuotas del propio impuesto. Art. 99: tipo
  **5,11269632 %**; cuota mínima **1 €/MWh** en usos no industriales y **0,5 €/MWh** en industriales (alta tensión, plantas industriales, riego en baja
  tensión). Rebajas de 2026 al **0,5 %** con los mismos mínimos, leídas en el BOE el 01/12/2026: Real Decreto-ley 7/2026 (BOE-A-2026-6544, BOE de
  21/03/2026, en vigor el 22/03), art. 40, desde su entrada en vigor hasta el 30/06/2026, con junio condicionado al IPC de abril; según el preámbulo del
  Real Decreto-ley 18/2026 (BOE-A-2026-14112), en junio no se aplicó. RDL 18/2026, arts. 12 y 13: agosto y septiembre al 0,5 % solo si el IPC de la
  electricidad de junio y de julio supera en más de un 15 % el del año anterior; según el preámbulo del RDL 25/2026 (BOE-A-2026-20265), en septiembre no
  se aplicó. RDL 25/2026, arts. 20 y 21: lo mismo para noviembre y diciembre, con el IPC de septiembre y de octubre.
  **Condiciones resueltas el 08/12/2026** con el INE (IPC, subclase 04.5.1.0 Electricidad, variación anual, serie IPC291482 de la tabla 76128,
  https://servicios.ine.es/wstempus/js/ES/DATOS_SERIE/IPC291482?nult=12): abril −4,3 %, junio 6,0 %, julio 8,4 %, septiembre 11,4 %, octubre
  11,1 %. Ninguno supera el 15 %: **no hubo rebaja en junio, agosto, septiembre, noviembre ni diciembre**; coincide con los preámbulos (junio y
  septiembre). Las rebajas de un mes condicionado se guardan como `condicion` con `cumplida` y la fuente.
  Devengo: el impuesto se devenga cuando el precio es exigible (art. 95.a), así que manda la fecha de la factura; sin prorrateo por días.
- **Hipotecas a tipo variable** — Ley 5/2019 de crédito inmobiliario (https://www.boe.es/buscar/act.php?id=BOE-A-2019-3814, texto consolidado
  actualizado el 25/11/2026, leído el 01/12/2026). Art. 21.1: el tipo no se modifica en perjuicio del prestatario salvo acuerdo; la variación se
  ajusta, al alza o a la baja, a un índice de referencia objetivo. Art. 21.3: **no se puede fijar un límite a la baja** del tipo. Art. 21.4: el
  interés remuneratorio **no puede ser negativo**.
- **Euríbor a 12 meses** — Eurostat irt_st_m (zona del euro, 12 meses); según sus metadatos (irt_st_esms), son las medias mensuales del Euríbor.
  Último dato leído el 01/12/2026: octubre de 2026, 3,239 %. Se actualiza cada semana (`scripts/data/actualizar-euribor.py`).
- **Retribución flexible** — leído el 01/12/2026 en los textos consolidados actualizados el 25/11/2026. Ley 35/2006 del IRPF
  (https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764), art. 42.2.a: la formación exigida por el puesto no es renta en especie;
  art. 42.3: exentos a) comedor y fórmulas indirectas (con el límite del reglamento), b) primer ciclo de educación infantil en centro
  autorizado (sin límite en euros en la ley), c) seguro de enfermedad hasta **500 €/año por persona** (trabajador, cónyuge, descendientes) o
  **1.500 €** con discapacidad, e) transporte público colectivo hasta **1.500 €/año**. Reglamento del IRPF (https://www.boe.es/buscar/act.php?id=BOE-A-2007-6820):
  art. 45.2, fórmulas indirectas de comida hasta **11 € por día hábil** (no acumulables, solo en hostelería, no los días con dietas); art. 46 bis,
  tarjeta de transporte hasta **136,36 €/mes** con el límite de 1.500 €/año. LGSS art. 147: la base de cotización incluye la remuneración en
  especie; solo se excluyen los conceptos del 147.2 (entre ellos, 147.2.d, los estudios exigidos por el puesto). ET art. 26.1: el salario en
  especie no puede superar el **30 %** de las percepciones salariales ni rebajar en dinero el SMI.
- **Pasaporte** (https://www.dnielectronico.es/PortalDNIe/PRF1_Cons02.action?pag=REF_1084, REF_1085, REF_1086 y REF_1089, versión del portal
  05/05/2026, leído el 01/12/2026; RD 896/2003): en persona, DNI en vigor (físico o digital), foto 32×26 mm fondo blanco (no si se renovó el DNI
  ese día), pasaporte en vigor que se inutiliza; menores sin DNI, certificación literal de nacimiento de ≤6 meses; consentimiento de todos los
  titulares de la patria potestad o tutela; validez 2 años (<5), 5 (<30), 10 (≥30); renovación en los últimos 12 meses; tasa **30 €**,
  gratis para familia numerosa; expedición en una única comparecencia.
- **Certificado FNMT desde el móvil** (https://www.sede.fnmt.gob.es/certificados/persona-fisica/certificado-con-dispositivo-movil, leído el
  01/12/2026): 4 pasos (app, solicitud, acreditación, descarga); acreditación por videoidentificación (unas 48 h hábiles; **2,99 € + impuestos**,
  el certificado es gratis), en oficina (algunas con cita) o con DNIe y PIN; un único certificado de persona física por ciudadano (el nuevo revoca
  el anterior); se puede instalar en otros dispositivos con la copia de seguridad.
- **Mi Carpeta Ciudadana** (https://masinformacioncarpeta.carpetaciudadana.gob.es/infocc/, «¿Qué es?», «Mis datos» y «¿Qué necesito para
  empezar?», leído el 01/12/2026): web y app; acceso con Cl@ve (DNIe, certificado reconocido, Cl@ve PIN o permanente); en «Mis datos», entre otros,
  vida laboral, demanda y prestaciones de desempleo y sus certificados, prestaciones del INSS, antecedentes penales, familia numerosa, certificado
  literal de nacimiento, DGT, Catastro, padrón, titulaciones y obligaciones tributarias; ayuda en el 060.
- **Kit de emergencia estatal** — Protección Civil (Ministerio del Interior), Plan Familiar de Emergencias
  (https://ficheros.proteccioncivil.es/unidadesFormativas/Plan_Familiar_Emergencias_Creacion_propia_UnidadPsicologiaDGPCYE.pdf, leído el 01/12/2026):
  kit básico de emergencias de **72 horas** con cargador portátil, linterna, radio, pilas, agua embotellada, alimentos no perecederos y
  medicamentos habituales; plan familiar con contactos, datos médicos, mascotas, vías de evacuación y punto de encuentro. Sin cantidades.
- **Ayuda a la natalidad de la Comunidad de Madrid** (https://www.comunidad.madrid/asuntos-sociales/ayudas-economicas-natalidad, actualizada el
  29/07/2026, leída el 01/12/2026): **500 €/mes** por hijo (más 500 € por cada hijo adicional en partos o embarazos múltiples) desde la
  solicitud (embarazo desde la semana 21, nacimiento o adopción de menores de 18) hasta que el bebé cumple **24 meses** (adopción: 24 meses
  desde la inscripción). Requisitos al solicitar: nacionalidad española o residencia legal; **30 años o menos**; empadronada en la Comunidad
  de Madrid y residencia en ella al menos **5 de los últimos 10 años**, mantenida durante la ayuda; ingresos inferiores a **30.000 €**
  (declaración individual) o **36.200 €** (conjunta); no estar en las prohibiciones del art. 13 de la Ley 38/2003. Documentos: certificado
  (no volante) de empadronamiento, DNI/NIE, IRPF (o autorizar su consulta), informe médico de gestación, certificado de nacimiento en 3 meses.
- **Deducción por maternidad** — Ley 35/2006 del IRPF, art. 81 (texto consolidado del 25/11/2026, leído el 01/12/2026): hasta **1.200 €/año**
  por hijo menor de 3 años con derecho al mínimo por descendientes, para madres que al nacer el hijo cobren prestación o subsidio por
  desempleo o que estén de alta en la Seguridad Social o mutualidad con al menos **30 días** cotizados (si el alta es posterior al nacimiento,
  +**150 €** en el mes en que se completan); +hasta **1.000 €** por gastos de guardería o centro de educación infantil autorizados; proporcional
  a los meses, sin contar aquellos en que se cobre el Complemento de Ayuda para la Infancia por ese hijo; abono anticipado a la AEAT (81.4).
- **Baja médica (incapacidad temporal)** — leído el 07/12/2026. LGSS (https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724), redacción en vigor
  desde el 01/12/2026: art. 169 duración máxima 365 días, prorrogables 180 cuando se presuma el alta médica por curación; art. 172 enfermedad común 180 días cotizados en los 5 años anteriores,
  accidente y enfermedad profesional sin periodo previo; art. 173 enfermedad común o accidente no laboral desde el 4.º día, del 4.º al 15.º a cargo
  de la empresa; contingencias profesionales desde el día siguiente a la baja, la empresa paga el salario íntegro del día de la baja; pago a cargo de la entidad gestora o colaboradora; sin subsidio en huelga.
  Cuantía: Decreto 3158/1966, art. 2 (https://www.boe.es/buscar/act.php?id=BOE-A-1966-21116), **75 %** de la base reguladora;
  Real Decreto 53/1980, artículo único (https://www.boe.es/buscar/doc.php?id=BOE-A-1980-1003), **60 %** del 4.º al 20.º día (enfermedad común o accidente no laboral).
- **Reclamaciones de consumo** — TRLGDCU art. 21 (https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555), redacción en vigor desde el 28/12/2025,
  leído el 07/12/2026: justificante por escrito, en papel o en cualquier otro soporte duradero, con clave identificativa; con atención telefónica o electrónica, atención personal directa; respuesta «en el plazo más breve posible» y en **15 días** como máximo; teléfono sin coste
  superior a una llamada normal y gratuito en servicios básicos (agua, energía, financieros y seguros, postales, transporte aéreo, ferrocarril, autobús, sanitarios);
  si no se resuelve, entidad de resolución alternativa notificada a la Comisión Europea.
- **Certificado de antecedentes penales** — Sede Electrónica de Justicia (https://sede.mjusticia.gob.es/es/tramites/certificado-antecedentes) y
  solicitud presencial (https://www.mjusticia.gob.es/ciudadania/tramites/solicitud-certificado-antecedentes-penales-presencial), leído el 07/12/2026:
  acredita antecedentes en el Registro Central de Penados; no sirve para trabajar con menores (certificado de delitos de naturaleza sexual); mayores
  de edad; por internet con Cl@ve o certificado, pago por la pasarela de la AEAT, normalmente inmediato, si no 24 h, en general no más de 3 días hábiles;
  plazo legal **10 días hábiles** (nacionales de la UE, hasta **30 días naturales**); apostilla; presencial con cita en la Oficina Central (Madrid) o
  Gerencias Territoriales, en cualquier oficina de registro o por correo, con el modelo 790 y documento de identidad (DNI, TIE, pasaporte, carné de
  conducir…); seguimiento en «Consulta de Estado» o «¿Cómo va lo mío?»; tasa **3,86 €**.
- **Empadronamiento** — LBRL (https://www.boe.es/buscar/act.php?id=BOE-A-1985-5392), arts. 15 y 16, y Reglamento de Población (RD 1690/1986,
  https://www.boe.es/buscar/act.php?id=BOE-A-1986-21944), arts. 54, 59, 61 y 70, leídos el 07/12/2026: inscripción obligatoria en el municipio de
  residencia habitual (el de más tiempo al año); prueba de residencia y domicilio; certificados = documento público, volantes informativos; extranjeros
  no UE sin residencia de larga duración renuevan cada **2 años**, si no, caducidad de la inscripción (art. 16); menores con sus padres; sin domicilio, previa comunicación a servicios sociales;
  documentos (DNI, certificado de registro UE, TIE, pasaporte, libro de familia o certificado de nacimiento, título de ocupación de la vivienda);
  al cambiar de municipio, alta en el nuevo y baja de oficio en el anterior.
- **Tarjeta sanitaria** — Ley 16/2003 (https://www.boe.es/buscar/act.php?id=BOE-A-2003-10715), arts. 3 y 3 bis, y RD 183/2004
  (https://www.boe.es/buscar/act.php?id=BOE-A-2004-2591), arts. 1 a 4, leídos el 07/12/2026: titulares (españoles con residencia habitual,
  extranjeros con residencia legal y habitual sin otra cobertura obligatoria, otros títulos sin tercero obligado al pago); convenio especial para el
  resto; MUFACE, MUGEJU e ISFAS con régimen propio; reconoce el derecho el Ministerio de Sanidad y expide la tarjeta la administración sanitaria
  autonómica; válida en todo el SNS; código CIP-SNS vitalicio; formato físico o virtual con QR. **Sin verificar**: el procedimiento de cada comunidad.
- **Subsidio por desempleo** — LGSS (https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724), arts. 274 a 278 (última actualización en vigor
  desde el 23/05/2024), leídos el 07/12/2026: acceso tras agotar la prestación o, en situación legal de desempleo, con al menos **90 días**
  cotizados sin llegar a la contributiva; inscripción y acuerdo de actividad; rentas propias del mes anterior ≤ **75 % del SMI** sin la parte
  de dos pagas extra, o responsabilidades familiares (rentas de la unidad familiar entre sus miembros ≤ 75 % del SMI); solicitud en **15 días
  hábiles** (hasta 6 meses, perdiendo días); duración por cotización (art. 277.2): 90 días → 3 meses, 120 → 4, 150 → 5, 180 → 6 (21 con
  responsabilidades familiares); cuantía (art. 278): **95 %** del IPREM mensual los primeros 180 días, **90 %** del 181 al 360, **80 %** después.
  **Sin verificar**: el subsidio para mayores de 52 años (art. 280).
- **Pensión no contributiva de jubilación** — LGSS arts. 363, 364, 369, 370 y 373, leídos el 07/12/2026: desde **65 años**; residencia legal
  **10 años** entre los 16 y la solicitud, **2** consecutivos inmediatamente anteriores; ingresos anuales inferiores a la cuantía; con unidad
  económica, cuantía + **70 %** por conviviente menos uno, ×**2,5** si convive con descendientes o ascendientes de primer grado; compatibles
  ingresos propios hasta el **35 %** de la cuantía, el exceso se descuenta; mínimo **25 %**; gestión: IMSERSO o comunidades con servicios
  transferidos. Cuantía 2026: RDL 3/2026, art. 2.5 (https://www.boe.es/buscar/act.php?id=BOE-A-2026-2548), **8.803,20 €** anuales
  (desde el 01/01/2026 hasta la Ley de Presupuestos). **Sin verificar**: la PNC de invalidez (no se evalúa).
- **Bono social eléctrico** — RD 897/2017 (https://www.boe.es/buscar/act.php?id=BOE-A-2017-11505), arts. 3 (actualización en vigor desde el
  01/11/2024) y 6 (desde el 28/01/2026), leídos el 07/12/2026: titular persona física con PVPC en su vivienda habitual; renta anual de la unidad
  de convivencia ≤ **1,5 × IPREM de 14 pagas**, +**0,3** por adulto adicional y +**0,5** por menor; +**1** por discapacidad ≥33 %, violencia de
  género, terrorismo, dependencia II/III, familia monoparental o electrodependencia; o familia numerosa; o el consumidor y todos los miembros con ingresos pensionistas de jubilación o incapacidad permanente con
  la pensión mínima y ≤ **500 €** anuales de otros ingresos; o IMV. Vulnerable severo: ≤ **50 %** del umbral. Descuento sobre el PVPC: **35 %** (severo **50 %**), con límite
  de energía. Descuentos extraordinarios de 2026 (42,5 % y 57,5 %): RDL 16/2025 (BOE-A-2025-26458) y RDL 2/2026 (BOE-A-2026-2547), **ambos
  derogados** por el Congreso (Resoluciones de 27/01/2026 y 26/02/2026); revisados los títulos de los RDL de 2026 y los del Plan de Respuesta
  a Oriente Medio (7, 18 y 25/2026) sin hallar otra prórroga. **Sin verificar**: la web bonosocial.gob.es (redirige a
  miteco.gob.es, no accesible desde aquí).
- **Deducción por nacimiento o adopción (Andalucía)** — Ley 5/2021 de Tributos Cedidos (https://www.boe.es/buscar/act.php?id=BOE-A-2021-17915),
  art. 11 (redacción en vigor desde el 01/01/2026, efectos desde 2025 de la Ley 8/2025), leído el 07/12/2026: **200 €** por hijo nacido, adoptado o
  menor acogido en el periodo impositivo; **400 €** en municipios con problemas de despoblación; +**200 €** por hijo en partos o adopciones múltiples;
  reparto a partes iguales entre dos contribuyentes; incompatible con las de adopción internacional (art. 12) y familia numerosa (art. 14). Sin límite
  de base imponible (el apartado que lo fijaba se suprimió).
- **Deducción por nacimiento o adopción (Comunitat Valenciana)** — Ley 13/1997 del tramo autonómico (https://www.boe.es/buscar/act.php?id=BOE-A-1998-8202),
  art. 4.Uno.a.1, Cuatro y Cinco (última actualización en vigor desde el 03/07/2026), leído el 07/12/2026: **600 €** (primer hijo), **750 €** (segundo),
  **900 €** (tercero y siguientes), también los **2** ejercicios posteriores; hijo con derecho al mínimo por descendientes; base liquidable general y
  del ahorro ≤ **30.000 €** individual / **47.000 €** conjunta, importe completo por debajo de **27.000 €** / **44.000 €** y reducción lineal entre
  ambas cifras; reparto a partes iguales. Múltiples: +**246 €** (art. 4.Uno.b, no se evalúa).
- **Deducción por nacimiento o adopción (Cataluña)** — Agència Tributària de Catalunya, «Deduccions del tram autonòmic de l'IRPF»
  (https://atc.gencat.cat/ca/tributs/irpf/deduccions-tram-irpf/), leído el 07/12/2026: ejercicio 2025, por nacimiento o adopción en el periodo
  impositivo, **150 €** en la declaración individual de cada progenitor, **300 €** en conjunta y **300 €** para el progenitor de una familia
  monoparental; también por acogimiento de menores (Ley 14/2010); adopción incompatible con acogimiento. Para 2026 la página solo añade
  deducciones para municipios rurales (Ley 8/2025). **Sin verificar**: el texto de la Ley 21/2001 (no consolidado en el BOE).
- **IPREM** — Ley 31/2022 de Presupuestos Generales del Estado para 2023 (https://www.boe.es/buscar/act.php?id=BOE-A-2022-22128),
  disposición adicional nonagésima, leída el 07/12/2026: **20 €** diarios, **600 €** mensuales, **7.200 €** anuales y **8.400 €** anuales cuando la
  norma se refiere al SMI en cómputo anual (14 pagas). Vigente por la prórroga de los Presupuestos: la API del BOE no da ninguna Ley de Presupuestos
  posterior (solo órdenes de elaboración de 2024, 2025 y 2026), el RDL 3/2026 rige «hasta la aprobación de la correspondiente Ley de Presupuestos
  Generales del Estado», y ninguna de las 80 normas estatales de rango ley de diciembre de 2025 a 2026 revisadas fija otra cuantía.
- **Retenciones IRPF 2019** (solo para comparar con el año actual: análisis «A igual salario real» y Mi Nómina) — versiones consolidadas del BOE
  vigentes en 2019, leídas el 07/12/2026. Ley 35/2006: art. 19 (https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764&b=31&tn=1&p=20141128), art. 20
  (https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764&b=32&tn=1&p=20180704), arts. 57 a 61 (mismo documento, `b=81` a `b=85`, `p=20141128`) y art. 68
  (`b=96`, `p=20180704`). RD 439/2007: art. 81 (https://www.boe.es/buscar/act.php?id=BOE-A-2007-6820&b=130&tn=1&p=20181222), art. 83 (`b=132`, `p=20150711`),
  art. 85 (`b=134`, `p=20141206`) y art. 86 (`b=136`, `p=20181222`). Gastos **2.000 €**, más **2.000** por movilidad y **3.500 / 7.750** por discapacidad;
  reducción art. 20 **5.565 €** hasta **13.115 €** de rendimiento neto, menos **1,5** por euro hasta **16.825 €**; reducciones de la base de retención
  **600** (pensionista; más de dos descendientes) y **1.200** (desempleado); mínimo personal **5.550**, +**1.150** a los 65, +**1.400** a los 75;
  descendientes **2.400 / 2.700 / 4.000 / 4.500**, +**2.800** menor de 3; ascendientes **1.150 / 1.400**; discapacidad **3.000 / 9.000**, asistencia **3.000**;
  anualidades **1.980**. Límites exentos (art. 81): situación 1 — / **15.947** / **17.100**; situación 2 **15.456 / 16.481 / 17.634**; situación 3
  **14.000 / 14.516 / 15.093**. Límite del **43 %** de la diferencia sobre **22.000 €**. Escala **19 / 24 / 30 / 37 / 45 %** con tramos en 12.450,
  20.200, 35.200 y 60.000 €. Tipo mínimo **2 %** (contratos inferiores al año) y **15 %** (relaciones especiales); préstamo de vivienda: **2** puntos
  menos por debajo de **33.007,20 €**. Ceuta y Melilla: la deducción del 60 % (art. 68.4) está en la ley, pero el factor que la aplica en la retención
  viene del algoritmo de la AEAT de 2019, no leído: la calculadora no hace ese caso.
- **Cotización del trabajador 2019** — Orden TMS/83/2019 (https://www.boe.es/diario_boe/txt.php?id=BOE-A-2019-1366), arts. 2, 3, 4 y 32, leída el
  07/12/2026: contingencias comunes **4,70 %**; desempleo indefinido **1,55 %**, duración determinada **1,60 %**; formación profesional **0,10 %**;
  sin MEI ni cotización de solidaridad. Base máxima **4.070,10 €/mes**; bases mínimas grupo 1 **1.466,40**, grupos 4 a 7 **1.050 €/mes**.
## Comunicado por agentes como texto literal (recomprobar antes de publicar)
Nada pendiente: lo comunicado antes se ha leído en la fuente y está arriba.

## Solo resumen automático: NO publicar sin leer el BOE o la fuente
ET 37.9, 48 bis; LAU 10.3, 20.

## Sin verificar: no usar
Reparto de las semanas de nacimiento tras las 6 obligatorias; cuantía 2026 de la tarifa plana de autónomos; gastos de difícil justificación del IRPF;
tipo del impuesto eléctrico en agosto, noviembre y diciembre de 2026 (condicionado al IPC); Bono Alquiler Joven; frecuencia de revisión del kit; URL de ITSS. Cantidades de comida por persona: ninguna fuente oficial consultada las da (Protección Civil estatal y Generalitat solo indican el tipo de alimentos).
La UE solo fija el objetivo de 72 h de autosuficiencia (https://commission.europa.eu/topics/preparedness_en).
