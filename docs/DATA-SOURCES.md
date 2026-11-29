# Fuentes de datos

Inventario generado a partir de `data/` (edición del 27/11/2026). Cada serie conserva en su fichero la fuente, la nota metodológica y la fecha.

Clases de fuente: **oficial** (organismo productor), **secundaria** (recopilación de terceros a partir de datos oficiales; se indica en la interfaz).

## `historico.json`

| Serie | Tema | Último periodo | Fuente | Clase |
|---|---|---|---|---|
| Crecimiento real del PIB (`crecimiento-real`) | Economía | 2025 | [Eurostat · nama_10_gdp](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nama_10_gdp?na_item=B1GQ&unit=CLV_PCH_PRE&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| PIB real por habitante (`pib-real-habitante`) | Economía | 2025 | [Eurostat · nama_10_pc](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nama_10_pc?na_item=B1GQ&unit=CLV20_EUR_HAB&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Inflación armonizada (`inflacion-armonizada`) | Economía | 2025 | [Eurostat · prc_hicp_aind](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_hicp_aind?coicop=CP00&unit=RCH_A_AVG&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Inflación de alimentos y bebidas sin alcohol (`precios-alimentos`) | Economía | 2025 | [Eurostat · prc_hicp_aind](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_hicp_aind?coicop=CP01&unit=RCH_A_AVG&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Tasa de paro anual (`paro-anual`) | Empleo | 2025 | [Eurostat · une_rt_a](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/une_rt_a?age=Y15-74&unit=PC_ACT&sex=T&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Tasa de paro juvenil (`paro-joven`) | Empleo | 2025 | [Eurostat · une_rt_a](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/une_rt_a?age=Y15-24&unit=PC_ACT&sex=T&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Tasa de empleo de 20 a 64 años (`empleo-2064`) | Empleo | 2025 | [Eurostat · lfsa_ergan](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/lfsa_ergan?age=Y20-64&sex=T&citizen=TOTAL&unit=PC&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Impuestos y cotizaciones obligatorias (`presion-fiscal`) | Fiscalidad | 2025 | [Eurostat · gov_10a_taxag](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/gov_10a_taxag?unit=PC_GDP&sector=S13_S212&na_item=D2_D5_D91_D61_M_D611V_D612_M_M_D613V_D614_M_D995&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Recaudación del IVA (`iva`) | Fiscalidad | 2025 | [Eurostat · gov_10a_taxag](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/gov_10a_taxag?unit=PC_GDP&sector=S13_S212&na_item=D211&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Deuda pública (`deuda-pib`) | Deuda y gasto | 2025 | [Eurostat · gov_10dd_edpt1](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/gov_10dd_edpt1?sector=S13&unit=PC_GDP&na_item=GD&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Saldo presupuestario público (`saldo-publico`) | Deuda y gasto | 2025 | [Eurostat · gov_10dd_edpt1](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/gov_10dd_edpt1?sector=S13&unit=PC_GDP&na_item=B9&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Deuda pública en euros (`deuda-euros`) | Deuda y gasto | 2025 | [Eurostat · gov_10dd_edpt1](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/gov_10dd_edpt1?sector=S13&na_item=GD&unit=MIO_EUR&geo=ES&freq=A&sinceTimePeriod=2000) | oficial |
| Gasto público total (`gasto-publico`) | Deuda y gasto | 2024 | [Eurostat · gov_10a_exp](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/gov_10a_exp?sector=S13&na_item=TE&cofog99=TOTAL&unit=PC_GDP&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Gasto público en protección de la vejez (`gasto-vejez`) | Pensiones | 2024 | [Eurostat · gov_10a_exp](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/gov_10a_exp?sector=S13&na_item=TE&cofog99=GF1002&unit=PC_GDP&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Gasto público en salud (`gasto-sanidad`) | Sanidad | 2024 | [Eurostat · gov_10a_exp](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/gov_10a_exp?sector=S13&na_item=TE&cofog99=GF07&unit=PC_GDP&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Esperanza de vida al nacer (`esperanza-vida`) | Sanidad | 2024 | [Eurostat · demo_mlexpec](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/demo_mlexpec?age=Y_LT1&sex=T&unit=YR&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Pago directo de los hogares en sanidad (`gasto-bolsillo`) | Sanidad | 2024 | [Eurostat · hlth_sha11_hf](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/hlth_sha11_hf?icha11_hf=HF3&unit=PC_CHE&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Gasto público en educación (`gasto-educacion`) | Educación | 2024 | [Eurostat · gov_10a_exp](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/gov_10a_exp?sector=S13&na_item=TE&cofog99=GF09&unit=PC_GDP&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Abandono educativo temprano (`abandono-educativo`) | Educación | 2025 | [Eurostat · edat_lfse_14](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/edat_lfse_14?age=Y18-24&sex=T&wstatus=POP&unit=PC&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Población a 1 de enero (`poblacion-residente`) | Inmigración | 2026 | [Eurostat · demo_gind](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/demo_gind?indic_de=JAN&geo=ES&freq=A&sinceTimePeriod=2000) | oficial |
| Migración neta con ajuste estadístico (`saldo-migratorio`) | Inmigración | 2025 | [Eurostat · demo_gind](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/demo_gind?indic_de=CNMIGRATRT&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Homicidios intencionados registrados (`homicidio`) | Seguridad | 2024 | [Eurostat · crim_off_cat](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/crim_off_cat?iccs=ICCS0101&unit=P_HTHAB&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Índice sintético de fecundidad (`fecundidad`) | Familia y bienestar | 2024 | [Eurostat · demo_find](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/demo_find?indic_de=TOTFERRT&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Riesgo de pobreza o exclusión social (`riesgo-pobreza`) | Familia y bienestar | 2025 | [Eurostat · ilc_peps01n](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/ilc_peps01n?unit=PC&age=TOTAL&sex=T&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Gasto público en familia e infancia (`gasto-familia`) | Familia y bienestar | 2024 | [Eurostat · gov_10a_exp](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/gov_10a_exp?sector=S13&na_item=TE&cofog99=GF1004&unit=PC_GDP&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Renovables en el consumo final bruto (`renovables`) | Energía y clima | 2025 | [Eurostat · nrg_ind_ren](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nrg_ind_ren?nrg_bal=REN&unit=PC&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Dependencia de importaciones de energía (`dependencia-energetica`) | Energía y clima | 2024 | [Eurostat · sdg_07_50](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sdg_07_50?siec=TOTAL&unit=PC&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Gasto público en transporte (`gasto-transporte`) | Infraestructuras | 2024 | [Eurostat · gov_10a_exp](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/gov_10a_exp?sector=S13&na_item=TE&cofog99=GF0405&unit=PC_GDP&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Fallecidos en siniestros viales (`muertos-carretera`) | Infraestructuras | 2024 | [Eurostat · tran_sf_roadve](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/tran_sf_roadve?vehicle=TOTAL&unit=NR&geo=ES&freq=A&sinceTimePeriod=2000) | oficial |
| Gasto público en tribunales de justicia (`gasto-tribunales`) | Instituciones | 2024 | [Eurostat · gov_10a_exp](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/gov_10a_exp?sector=S13&na_item=TE&cofog99=GF0303&unit=PC_GDP&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Índice de percepción de la corrupción (`percepcion-corrupcion`) | Instituciones | 2025 | [Eurostat · sdg_16_50](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sdg_16_50?unit=SC&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Gasto público en defensa (`gasto-defensa`) | Exterior y defensa | 2024 | [Eurostat · gov_10a_exp](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/gov_10a_exp?sector=S13&na_item=TE&cofog99=GF02&unit=PC_GDP&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Precios de compraventa de vivienda (`precio-vivienda`) | Vivienda | 2025 | [Eurostat · prc_hpi_a](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_hpi_a?purchase=TOTAL&unit=I15_A_AVG&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Inflación de alquileres efectivos (`alquileres-ipca`) | Vivienda | 2025 | [Eurostat · prc_hicp_aind](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_hicp_aind?coicop=CP041&unit=RCH_A_AVG&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Asalariados con contrato temporal (`temporalidad-asalariada`) | Empleo | 2025 | [Eurostat · lfsa_etpgan](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/lfsa_etpgan?unit=PC&sex=T&age=Y15-64&citizen=TOTAL&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Empleo a tiempo parcial (`parcialidad`) | Empleo | 2025 | [Eurostat · lfsa_eppga](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/lfsa_eppga?unit=PC&sex=T&age=Y15-64&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Parcialidad por falta de un empleo a jornada completa (`parcialidad-involuntaria`) | Empleo | 2025 | [Eurostat · lfsa_eppgai](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/lfsa_eppgai?unit=PC&sex=T&age=Y15-64&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Paro de larga duración (`paro-larga-duracion`) | Empleo | 2025 | [Eurostat · une_ltu_a](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/une_ltu_a?indic_em=LTU&unit=PC_ACT&sex=T&age=Y15-74&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Personas con sobrecarga por el coste de la vivienda (`sobrecarga-vivienda`) | Vivienda | 2025 | [Eurostat · ilc_lvho07a](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/ilc_lvho07a?unit=PC&rskpovth=TOTAL&age=TOTAL&sex=T&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Sobrecarga del coste de vivienda entre inquilinos a precio de mercado (`sobrecarga-alquiler-mercado`) | Vivienda | 2025 | [Eurostat · ilc_lvho07c](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/ilc_lvho07c?unit=PC&tenure=RENT_MKT&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Personas con atrasos en la hipoteca o el alquiler (`atrasos-vivienda`) | Vivienda | 2025 | [Eurostat · ilc_mdes06](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/ilc_mdes06?unit=PC&rskpovth=TOTAL&hhcomp=TOTAL&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Población que vive en viviendas sobreocupadas (`hacinamiento`) | Vivienda | 2025 | [Eurostat · ilc_lvho05a](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/ilc_lvho05a?unit=PC&rskpovth=TOTAL&age=TOTAL&sex=T&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Dificultad para mantener la vivienda suficientemente caliente (`temperatura-vivienda`) | Energía y clima | 2025 | [Eurostat · ilc_mdes01](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/ilc_mdes01?unit=PC&rskpovth=TOTAL&hhcomp=TOTAL&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Necesidad de atención médica sin cubrir por coste, distancia o espera (`consulta-no-atendida`) | Sanidad | 2025 | [Eurostat · hlth_silc_08](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/hlth_silc_08?unit=PC&quant_inc=TOTAL&reason=TXP_TFAR_WLIST&age=Y_GE16&sex=T&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Necesidad de atención médica sin cubrir por lista de espera (`espera-medica`) | Sanidad | 2025 | [Eurostat · hlth_silc_08](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/hlth_silc_08?unit=PC&quant_inc=TOTAL&reason=WLIST&age=Y_GE16&sex=T&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Camas hospitalarias disponibles para ingreso (`camas-hospitalarias`) | Sanidad | 2024 | [Eurostat · hlth_rs_bds1](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/hlth_rs_bds1?unit=P_HTHAB&facility=HBEDT&hlthcare=TOTAL&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Población de 25 a 34 años con educación superior (`educacion-superior-joven`) | Educación | 2025 | [Eurostat · edat_lfse_03](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/edat_lfse_03?unit=PC&sex=T&age=Y25-34&isced11=ED5-8&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Jóvenes sin empleo y sin estudios o formación (`sin-empleo-formacion`) | Educación | 2025 | [Eurostat · edat_lfse_20](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/edat_lfse_20?unit=PC&sex=T&age=Y15-29&training=NO_FE_NO_NFE&wstatus=NEMP&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |
| Personas adultas que participan en educación o formación (`formacion-adultos`) | Educación | 2025 | [Eurostat · trng_lfse_01](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/trng_lfse_01?unit=PC&sex=T&age=Y25-64&geo=ES&geo=EU27_2020&freq=A&sinceTimePeriod=2000) | oficial |

## `vivienda.json`

| Serie | Tema | Último periodo | Fuente | Clase |
|---|---|---|---|---|
| Cuota teórica del primer año sobre renta bruta del hogar (`bde-esfuerzo`) | Vivienda | 2026 T2 | [Banco de España · Síntesis de indicadores 1.5, edición del 5/11/2026](https://www.bde.es/webbe/es/estadisticas/compartido/datos/pdf/si_1_5.pdf) | oficial |
| Precio de compra de vivienda en años de renta bruta del hogar (`bde-anos-renta`) | Vivienda | 2026 T2 | [Banco de España · Síntesis de indicadores 1.5, edición del 5/11/2026](https://www.bde.es/webbe/es/estadisticas/compartido/datos/pdf/si_1_5.pdf) | oficial |
| Interés de nuevos préstamos para vivienda (`bde-tipo`) | Vivienda | 2026 T2 | [Banco de España · Síntesis de indicadores 1.5, edición del 5/11/2026](https://www.bde.es/webbe/es/estadisticas/compartido/datos/pdf/si_1_5.pdf) | oficial |
| Plazo medio de nuevas hipotecas (`bde-plazo`) | Vivienda | 2026 T2 | [Banco de España · Síntesis de indicadores 1.5, edición del 5/11/2026](https://www.bde.es/webbe/es/estadisticas/compartido/datos/pdf/si_1_5.pdf) | oficial |
| Variación anual del alquiler de vivienda habitual (`ine-ipva-tasa`) | Vivienda | 2024 | [INE · Índice de Precios de Vivienda en Alquiler, 2024](https://www.ine.es/dyngs/Prensa/es/IPVA2024.htm) | oficial |
| Ingresos netos anuales por hogar, media nacional (`ecv-renta-hogar`) | Vivienda | 2024 | [INE · ECV3959, renta neta media por hogar](https://www.ine.es/consul/serie.do?d=true&s=ECV3959) | oficial |
| Alquiler declarado por m² · Comunidad de Madrid (`serpavi-madrid`) | Vivienda | 2024 | [MIVAU · SERPAVI 2026, tablas 1 y 2](https://publicaciones.transportes.gob.es/downloadcustom/sample/4078) | oficial |
| Alquiler declarado por m² · Cataluña (`serpavi-cataluna`) | Vivienda | 2024 | [MIVAU · SERPAVI 2026, tablas 1 y 2](https://publicaciones.transportes.gob.es/downloadcustom/sample/4078) | oficial |
| Alquiler declarado por m² · Extremadura (`serpavi-extremadura`) | Vivienda | 2024 | [MIVAU · SERPAVI 2026, tablas 1 y 2](https://publicaciones.transportes.gob.es/downloadcustom/sample/4078) | oficial |
| Viviendas terminadas (`viv-terminadas`) | Vivienda | 2025 | [MIVAU · Observatorio de Vivienda y Suelo, tabla 1.2](https://servicios.mpr.es/VisorPublicaciones/visordocumentosicopo.aspx?IDPUBLICACION=000217926&NIPO=179240103&SUBNIPO=0001) | oficial |
| Viviendas iniciadas (`viv-iniciadas`) | Vivienda | 2025 | [MIVAU · Observatorio de Vivienda y Suelo, tabla 1.2](https://servicios.mpr.es/VisorPublicaciones/visordocumentosicopo.aspx?IDPUBLICACION=000217926&NIPO=179240103&SUBNIPO=0001) | oficial |
| Viviendas libres terminadas (`viv-libres-fin`) | Vivienda | 2025 | [MIVAU · Observatorio de Vivienda y Suelo, tabla 1.2](https://servicios.mpr.es/VisorPublicaciones/visordocumentosicopo.aspx?IDPUBLICACION=000217926&NIPO=179240103&SUBNIPO=0001) | oficial |
| Viviendas protegidas terminadas (`viv-protegidas-fin`) | Vivienda | 2025 | [MIVAU · Observatorio de Vivienda y Suelo, tabla 1.2](https://servicios.mpr.es/VisorPublicaciones/visordocumentosicopo.aspx?IDPUBLICACION=000217926&NIPO=179240103&SUBNIPO=0001) | oficial |
| Viviendas libres iniciadas (`viv-libres-ini`) | Vivienda | 2025 | [MIVAU · Observatorio de Vivienda y Suelo, tabla 1.2](https://servicios.mpr.es/VisorPublicaciones/visordocumentosicopo.aspx?IDPUBLICACION=000217926&NIPO=179240103&SUBNIPO=0001) | oficial |
| Viviendas protegidas iniciadas (`viv-protegidas-ini`) | Vivienda | 2025 | [MIVAU · Observatorio de Vivienda y Suelo, tabla 1.2](https://servicios.mpr.es/VisorPublicaciones/visordocumentosicopo.aspx?IDPUBLICACION=000217926&NIPO=179240103&SUBNIPO=0001) | oficial |
| Variación anual del precio de compra, todas las viviendas (`ipv-nacional`) | Vivienda | 2026 T2 | [INE · IPV, serie histórica](https://www.ine.es/prensa/ipv_tabla1.htm) | oficial |
| Variación anual del precio de compra, vivienda nueva (`ipv-nueva`) | Vivienda | 2026 T2 | [INE · IPV, serie histórica](https://www.ine.es/prensa/ipv_tabla1.htm) | oficial |
| Variación anual del precio de compra, vivienda de segunda mano (`ipv-usada`) | Vivienda | 2026 T2 | [INE · IPV, serie histórica](https://www.ine.es/prensa/ipv_tabla1.htm) | oficial |
| Viviendas terminadas por trimestre (`viv-terminadas-trim`) | Vivienda | 2026 T2 | [Ministerio de Economía · BDSICE 232030](https://bdsice.mineco.gob.es/indeco/reports/verSerieGraf_limpio.aspx/?codigo=232030&frec=-1) | oficial |
| Ingresos por cotizaciones sociales (`ss-cotizaciones`) | Pensiones | 2025 | [Serie 2005–2025 · Todo lo que pagas, datos de la Seguridad Social](https://todoloquepagas.com/como-se-usan-tus-impuestos/pensiones/) | secundaria |
| Gasto en pensiones contributivas (`ss-contributivas`) | Pensiones | 2025 | [Serie 2005–2025 · Todo lo que pagas, datos de la Seguridad Social](https://todoloquepagas.com/como-se-usan-tus-impuestos/pensiones/) | secundaria |
| Cotizaciones respecto del gasto en pensiones contributivas (`ss-cobertura`) | Pensiones | 2025 | [Serie 2005–2025 · Todo lo que pagas, datos de la Seguridad Social](https://todoloquepagas.com/como-se-usan-tus-impuestos/pensiones/) | secundaria |

## `calidad.json`

| Serie | Tema | Último periodo | Fuente | Clase |
|---|---|---|---|---|
| Asalariados con contrato temporal (`temporalidad`) | Empleo | 2026 T3 | [Trabajo · Análisis del mercado laboral, III T 2026](https://www.mites.gob.es/ficheros/ministerio/sec_trabajo/analisis_mercado_trabajo/numeros/159/ANLISIS-DEL-MERCADO-DE-TRABAJO-159-IIIT.2026.pdf) | oficial |
| Parcialidad por no encontrar jornada completa (`parcial-invol`) | Empleo | 2026 T3 | [Trabajo · Análisis del mercado laboral, III T 2026](https://www.mites.gob.es/ficheros/ministerio/sec_trabajo/analisis_mercado_trabajo/numeros/159/ANLISIS-DEL-MERCADO-DE-TRABAJO-159-IIIT.2026.pdf) | oficial |
| Salario mediano mensual (`sueldo-mediano`) | Empleo | 2025 | [INE · Salario del empleo principal 2025](https://www.ine.es/dyngs/Prensa/dsEPA2025.pdf) | oficial |
| Salario medio mensual (`sueldo-medio`) | Empleo | 2025 | [INE · Salario del empleo principal 2025](https://www.ine.es/dyngs/Prensa/dsEPA2025.pdf) | oficial |
| Horas efectivas semanales por ocupado (`horas-efectivas`) | Empleo | 2026 T3 | [INE · Horas efectivas por ocupado, EPA408561](https://www.ine.es/consul/serie.do?d=true&s=EPA408561) | oficial |
| SMI bruto anual a jornada completa (`smi-anual`) | Fiscalidad | 2026 | [BOE · SMI aplicable en 2026](https://www.boe.es/eli/es/rd/2026/02/18/126/dof/spa/pdf) | oficial |
| Tasa de paro trimestral (`paro-trimestral`) | Empleo | 2026 T3 | [INE · EPA453100](https://servicios.ine.es/wstempus/js/ES/DATOS_SERIE/EPA453100?nult=140) | oficial |
| Ocupación trimestral (`ocupacion-trimestral`) | Empleo | 2026 T3 | [INE · EPA387796](https://servicios.ine.es/wstempus/js/ES/DATOS_SERIE/EPA387796?nult=140) | oficial |
| Salario mediano mensual en euros de 2025 (`mediana-real`) | Empleo | 2025 | [INE · Salario del empleo principal 2025](https://www.ine.es/dyngs/Prensa/dsEPA2025.pdf) | oficial |
| Fijos discontinuos en actividad (estimación UGT–EPA) (`fd-actividad`) | Empleo | 2025 T4 | [UGT · Balance del empleo 2025](https://ugt.es/sites/default/files/EMPLEO_2025_BALANCE_EN_PERSPECTIVA.pdf) | secundaria |
| Fijos discontinuos en inactividad (estimación UGT–EPA) (`fd-inactividad`) | Empleo | 2025 T4 | [UGT · Balance del empleo 2025](https://ugt.es/sites/default/files/EMPLEO_2025_BALANCE_EN_PERSPECTIVA.pdf) | secundaria |

## Otras colecciones

| Fichero | Contenido | Fuente |
|---|---|---|
| `cuentas.json` | Gasto de las administraciones públicas por funciones (COFOG) | Eurostat gov_10a_exp |
| `detalle-gasto.json` | Ejecución del Estado, presupuestos, personal, contratos, cooperación y subvenciones | IGAE, SEPG, Registro Central de Personal, OIReScon, OCDE, BOE |
| `territorios.json` | Población por comunidad, provincia y municipio | INE · censo anual |
| `renta-municipal.json` | Renta neta media por habitante | INE · Atlas de distribución de renta |
| `deuda-municipal.json` | Deuda viva de los ayuntamientos | Ministerio de Hacienda |
| `paro-municipal.json` | Paro registrado por municipio (octubre) | SEPE |
| `indicadores-madrid.json` | Paro registrado y centros de salud por municipio | Instituto de Estadística de la Comunidad de Madrid |
| `mapa-provincias.json` | Geometría simplificada de provincias | EGRN / SIU (Ministerio de Transportes) |
| `contrastes.json` | Análisis de contraste por tema y catálogo de fuentes citadas | Editorial, con fuentes enlazadas |
| `auditoria.json` | Verificaciones del debate del 26-N | Editorial, con fuentes enlazadas |
| `compromisos.json` | Promesas y pactos con hitos documentados | Editorial, con documentos enlazados |
| `programas.json` | Propuestas seleccionadas de los programas del 29-N | Programas de las candidaturas |
| `paginas.json` | Índice de palabras por página de los programas | Programas de las candidaturas (PDF) |
| `localizadores.json` | Correspondencia de páginas de los programas | Programas de las candidaturas (PDF) |
| `podcast.json` | Transcripción del pódcast del debate por fragmentos | Grabación aportada |

## Parámetros normativos
Las cifras legales (IRPF, cotizaciones, RETA, IVA, SMI, permisos…) están en `docs/PARAMETROS-VERIFICADOS.md`, con su estado de verificación, y se usan desde `libs/calculators/src/lib/params-2026.ts`.
