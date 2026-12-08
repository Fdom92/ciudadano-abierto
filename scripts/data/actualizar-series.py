"""Descarga observaciones anuales de Eurostat para España y, cuando procede, UE-27."""

import argparse
import datetime
import json
import math
import os
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

BASE = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/"
CATALOG = []


def include(key, topic, name, unit, table, filters, note, compare=True):
    CATALOG.append(dict(id=key, topic=topic, name=name, unit=unit, table=table,
                        filters=filters, note=note, compare=compare))


def spending(key, topic, name, function, definition):
    include(key, topic, name, "% del PIB", "gov_10a_exp",
            dict(sector="S13", na_item="TE", cofog99=function, unit="PC_GDP"),
            definition + " Gasto consolidado del conjunto de las administraciones públicas según la clasificación funcional COFOG.")


include("crecimiento-real", "Economía", "Crecimiento real del PIB", "% anual", "nama_10_gdp",
        dict(na_item="B1GQ", unit="CLV_PCH_PRE"), "Variación respecto al año anterior en volumen encadenado. La inflación está descontada.")
include("pib-real-habitante", "Economía", "PIB real por habitante", "€ de 2020 por persona", "nama_10_pc",
        dict(na_item="B1GQ", unit="CLV20_EUR_HAB"), "Producción nacional en volumen encadenado, año de referencia 2020, dividida entre la población. La cifra media incluye todas las rentas.")
include("inflacion-armonizada", "Economía", "Inflación armonizada", "% anual", "prc_hicp_aind",
        dict(coicop="CP00", unit="RCH_A_AVG"), "Variación media anual del índice armonizado de precios de consumo para la cesta completa. Para reproducir los valores, selecciona la media anual.")
include("precios-alimentos", "Economía", "Inflación de alimentos y bebidas sin alcohol", "% anual", "prc_hicp_aind",
        dict(coicop="CP01", unit="RCH_A_AVG"), "Variación media anual del componente de alimentación y bebidas no alcohólicas del IPCA.")
for key, name, age in [("paro-anual", "Tasa de paro anual", "Y15-74"), ("paro-joven", "Tasa de paro juvenil", "Y15-24")]:
    include(key, "Empleo", name, "% de activos", "une_rt_a", dict(age=age, unit="PC_ACT", sex="T"),
            f"Media anual armonizada de población desempleada sobre la población activa en el grupo de {age[1:]} años. Al interpretar cambios, consulta los indicadores de ruptura de serie.")
include("empleo-2064", "Empleo", "Tasa de empleo de 20 a 64 años", "% de población", "lfsa_ergan",
        dict(age="Y20-64", sex="T", citizen="TOTAL", unit="PC"), "Personas ocupadas de 20 a 64 años sobre toda la población del mismo grupo de edad.")
include("presion-fiscal", "Fiscalidad", "Impuestos y cotizaciones obligatorias", "% del PIB", "gov_10a_taxag",
        dict(unit="PC_GDP", sector="S13_S212", na_item="D2_D5_D91_D61_M_D611V_D612_M_M_D613V_D614_M_D995"),
        "Ingresos fiscales y cotizaciones sociales obligatorias, descontados los importes de cobro improbable. Incluye administraciones públicas e instituciones europeas según SEC 2010.")
include("iva", "Fiscalidad", "Recaudación del IVA", "% del PIB", "gov_10a_taxag",
        dict(unit="PC_GDP", sector="S13_S212", na_item="D211"), "Ingresos por impuestos del tipo valor añadido. El denominador es el PIB del mismo año.")
for key, name, item, note in [
        ("deuda-pib", "Deuda pública", "GD", "Deuda bruta consolidada al cierre del año según el procedimiento de déficit excesivo."),
        ("saldo-publico", "Saldo presupuestario público", "B9", "Capacidad (+) o necesidad (−) de financiación del conjunto de administraciones públicas según contabilidad nacional.")]:
    include(key, "Deuda y gasto", name, "% del PIB", "gov_10dd_edpt1", dict(sector="S13", unit="PC_GDP", na_item=item), note)
include("deuda-euros", "Deuda y gasto", "Deuda pública en euros", "millones € corrientes", "gov_10dd_edpt1",
        dict(sector="S13", na_item="GD", unit="MIO_EUR"), "Deuda bruta consolidada de las administraciones públicas según el procedimiento de déficit excesivo. Importe nominal a cierre de año.", False)
spending("gasto-publico", "Deuda y gasto", "Gasto público total", "TOTAL", "Comprende función corriente y de capital.")
spending("gasto-vejez", "Pensiones", "Gasto público en protección de la vejez", "GF1002", "Comprende transferencias y servicios dirigidos a la vejez. Su perímetro difiere de la nómina de pensiones contributivas.")
spending("gasto-sanidad", "Sanidad", "Gasto público en salud", "GF07", "Comprende atención hospitalaria, ambulatoria y otras funciones de salud.")
include("esperanza-vida", "Sanidad", "Esperanza de vida al nacer", "años", "demo_mlexpec",
        dict(age="Y_LT1", sex="T", unit="YR"), "Años esperados bajo las tasas de mortalidad por edad del periodo. Ambos sexos.")
include("gasto-bolsillo", "Sanidad", "Pago directo de los hogares en sanidad", "% del gasto sanitario", "hlth_sha11_hf",
        dict(icha11_hf="HF3", unit="PC_CHE"), "Parte del gasto sanitario corriente financiada directamente por los hogares en bienes y servicios de salud.")
spending("gasto-educacion", "Educación", "Gasto público en educación", "GF09", "Incluye niveles educativos y servicios auxiliares.")
include("abandono-educativo", "Educación", "Abandono educativo temprano", "% de 18 a 24 años", "edat_lfse_14",
        dict(age="Y18-24", sex="T", wstatus="POP", unit="PC"), "Población de 18 a 24 años con formación máxima de secundaria inferior que no sigue formación en las cuatro semanas de referencia.")
include("poblacion-residente", "Inmigración", "Población a 1 de enero", "personas", "demo_gind",
        dict(indic_de="JAN"), "Personas residentes al comienzo del año, de todas las nacionalidades.", False)
include("saldo-migratorio", "Inmigración", "Migración neta con ajuste estadístico", "por 1.000 habitantes", "demo_gind",
        dict(indic_de="CNMIGRATRT"), "Saldo migratorio más ajuste estadístico por mil habitantes. El ajuste proviene de la conciliación entre el cambio total de población y el saldo natural.")
include("homicidio", "Seguridad", "Homicidios intencionados registrados", "por 100.000 habitantes", "crim_off_cat",
        dict(iccs="ICCS0101", unit="P_HTHAB"), "Infracciones de homicidio intencionado conocidas por la policía. El alcance estadístico depende de las prácticas de registro de cada país.")
include("fecundidad", "Familia y bienestar", "Índice sintético de fecundidad", "hijos por mujer", "demo_find",
        dict(indic_de="TOTFERRT"), "Número medio de hijos bajo las tasas de fecundidad por edad del año observado.")
include("riesgo-pobreza", "Familia y bienestar", "Riesgo de pobreza o exclusión social", "% de población", "ilc_peps01n",
        dict(unit="PC", age="TOTAL", sex="T"), "AROPE según definición del objetivo UE 2030. Comprende riesgo de pobreza monetaria, privación material y social severa o muy baja intensidad laboral.")
spending("gasto-familia", "Familia y bienestar", "Gasto público en familia e infancia", "GF1004", "Funciones de apoyo público a familias con hijos e infancia.")
include("renovables", "Energía y clima", "Renovables en el consumo final bruto", "%", "nrg_ind_ren",
        dict(nrg_bal="REN", unit="PC"), "Participación de fuentes renovables en el consumo final bruto de energía. Las directivas RED introducen un cambio metodológico entre 2020 y 2021.")
include("dependencia-energetica", "Energía y clima", "Dependencia de importaciones de energía", "%", "sdg_07_50",
        dict(siec="TOTAL", unit="PC"), "Importaciones netas de energía como proporción de la energía bruta disponible.")
spending("gasto-transporte", "Infraestructuras", "Gasto público en transporte", "GF0405", "Comprende transporte por carretera, ferrocarril y otros modos, incluido gasto corriente.")
include("muertos-carretera", "Infraestructuras", "Fallecidos en siniestros viales", "personas", "tran_sf_roadve",
        dict(vehicle="TOTAL", unit="NR"), "Número anual de fallecidos en accidentes de tráfico según CARE. La exposición depende del volumen de desplazamientos.", False)
spending("gasto-tribunales", "Instituciones", "Gasto público en tribunales de justicia", "GF0303", "Recursos destinados a tribunales según contabilidad funcional.")
include("percepcion-corrupcion", "Instituciones", "Índice de percepción de la corrupción", "puntos (0–100)", "sdg_16_50",
        dict(unit="SC"), "Transparency International, difundido por Eurostat. Las puntuaciones más altas expresan menor percepción de corrupción en el sector público. Serie comparable a partir de 2012.")
spending("gasto-defensa", "Exterior y defensa", "Gasto público en defensa", "GF02", "Definición COFOG. La OTAN emplea un perímetro distinto para sus objetivos de gasto militar.")
include("precio-vivienda", "Vivienda", "Precios de compraventa de vivienda", "índice 2015 = 100", "prc_hpi_a",
        dict(purchase="TOTAL", unit="I15_A_AVG"), "Media anual de los precios de transacción de viviendas nuevas y usadas adquiridas por hogares. Índice nominal.")
include("alquileres-ipca", "Vivienda", "Inflación de alquileres efectivos", "% anual", "prc_hicp_aind",
        dict(coicop="CP041", unit="RCH_A_AVG"), "Variación media de los alquileres efectivamente pagados en el IPCA. Incluye contratos vigentes y ofrece una evolución distinta de los precios anunciados.")

include("temporalidad-asalariada", "Empleo", "Asalariados con contrato temporal", "% de asalariados",
        "lfsa_etpgan", dict(unit="PC", sex="T", age="Y15-64", citizen="TOTAL"),
        "Encuesta de Fuerza de Trabajo de la UE (EU-LFS). Asalariados de 15 a 64 años con contrato temporal sobre todos los asalariados de esas edades. Un trabajador con varios contratos en el año cuenta según su situación en la semana de referencia.")
include("parcialidad", "Empleo", "Empleo a tiempo parcial", "% de ocupados",
        "lfsa_eppga", dict(unit="PC", sex="T", age="Y15-64"),
        "EU-LFS. Personas de 15 a 64 años que trabajan a tiempo parcial sobre toda la población ocupada de la misma edad. Media anual.")
include("parcialidad-involuntaria", "Empleo", "Parcialidad por falta de un empleo a jornada completa", "% de ocupados a tiempo parcial",
        "lfsa_eppgai", dict(unit="PC", sex="T", age="Y15-64"),
        "EU-LFS. Entre las personas de 15 a 64 años ocupadas a tiempo parcial, porcentaje que indica que no ha encontrado trabajo a tiempo completo.")
include("paro-larga-duracion", "Empleo", "Paro de larga duración", "% de población activa",
        "une_ltu_a", dict(indic_em="LTU", unit="PC_ACT", sex="T", age="Y15-74"),
        "EU-LFS. Personas desempleadas durante al menos 12 meses como porcentaje de la población activa de 15 a 74 años. Media anual.")

include("sobrecarga-vivienda", "Vivienda", "Personas con sobrecarga por el coste de la vivienda", "% de población",
        "ilc_lvho07a", dict(unit="PC", rskpovth="TOTAL", age="TOTAL", sex="T"),
        "EU-SILC (Encuesta de Condiciones de Vida). Porcentaje de personas en hogares donde los gastos de vivienda superan el 40 % de la renta disponible. Eurostat descuenta las ayudas de vivienda de gastos y renta.")
include("sobrecarga-alquiler-mercado", "Vivienda", "Sobrecarga del coste de vivienda entre inquilinos a precio de mercado", "% de inquilinos a precio de mercado",
        "ilc_lvho07c", dict(unit="PC", tenure="RENT_MKT"),
        "EU-SILC. Entre quienes viven de alquiler a precio de mercado, porcentaje que reside en hogares cuyos costes de vivienda superan el 40 % de la renta disponible. Gastos y renta se calculan netos de ayudas de vivienda.")
include("atrasos-vivienda", "Vivienda", "Personas con atrasos en la hipoteca o el alquiler", "% de población",
        "ilc_mdes06", dict(unit="PC", rskpovth="TOTAL", hhcomp="TOTAL"),
        "EU-SILC. Personas en hogares que declaran retrasos por dificultades económicas en pagos de hipoteca o alquiler durante los últimos doce meses.")
include("hacinamiento", "Vivienda", "Población que vive en viviendas sobreocupadas", "% de población",
        "ilc_lvho05a", dict(unit="PC", rskpovth="TOTAL", age="TOTAL", sex="T"),
        "EU-SILC. Personas en hogares con menos habitaciones que el mínimo fijado por Eurostat según tamaño del hogar, edad, sexo y relación entre sus miembros.")
include("temperatura-vivienda", "Energía y clima", "Dificultad para mantener la vivienda suficientemente caliente", "% de población",
        "ilc_mdes01", dict(unit="PC", rskpovth="TOTAL", hhcomp="TOTAL"),
        "EU-SILC. Personas que viven en un hogar que declara no poder permitirse mantener la vivienda a una temperatura suficientemente cálida. Indicador de privación declarado por los hogares.")

include("consulta-no-atendida", "Sanidad", "Necesidad de atención médica sin cubrir por coste, distancia o espera", "% de población de 16 años o más",
        "hlth_silc_08", dict(unit="PC", quant_inc="TOTAL", reason="TXP_TFAR_WLIST", age="Y_GE16", sex="T"),
        "EU-SILC. Personas de 16 o más años que declaran haber necesitado un examen o tratamiento médico y haberse quedado sin él por coste, distancia o lista de espera durante los doce meses anteriores. El denominador incluye a toda la población de estas edades.")
include("espera-medica", "Sanidad", "Necesidad de atención médica sin cubrir por lista de espera", "% de población de 16 años o más",
        "hlth_silc_08", dict(unit="PC", quant_inc="TOTAL", reason="WLIST", age="Y_GE16", sex="T"),
        "EU-SILC. Porcentaje de personas de 16 o más años que señalan la lista de espera como principal motivo de una necesidad médica sin atender. Mide experiencias declaradas, mientras que los registros de espera cuentan citas y pacientes inscritos.")
include("camas-hospitalarias", "Sanidad", "Camas hospitalarias disponibles para ingreso", "camas por 100.000 habitantes",
        "hlth_rs_bds1", dict(unit="P_HTHAB", facility="HBEDT", hlthcare="TOTAL"),
        "Estadísticas sanitarias de Eurostat. Camas hospitalarias disponibles para atención con ingreso, de todas las funciones y tipos de atención. Las camas de hospital de día y atención ambulatoria quedan fuera del recuento.")
include("educacion-superior-joven", "Educación", "Población de 25 a 34 años con educación superior", "% de población de 25 a 34 años",
        "edat_lfse_03", dict(unit="PC", sex="T", age="Y25-34", isced11="ED5-8"),
        "EU-LFS. Personas de 25 a 34 años en hogares privados cuyo máximo nivel alcanzado corresponde a educación terciaria, niveles 5 a 8 de la clasificación CINE 2011. Incluye educación superior de ciclo corto.")
include("sin-empleo-formacion", "Educación", "Jóvenes sin empleo y sin estudios o formación", "% de población de 15 a 29 años",
        "edat_lfse_20", dict(unit="PC", sex="T", age="Y15-29", training="NO_FE_NO_NFE", wstatus="NEMP"),
        "EU-LFS. Personas de 15 a 29 años sin empleo y sin participación en formación reglada o no reglada en las cuatro semanas de referencia. El grupo incluye desempleados y personas fuera de la población activa.")
include("formacion-adultos", "Educación", "Personas adultas que participan en educación o formación", "% de población de 25 a 64 años",
        "trng_lfse_01", dict(unit="PC", sex="T", age="Y25-64"),
        "EU-LFS. Personas de 25 a 64 años que han participado en educación o formación formal o no formal durante las cuatro semanas previas a la encuesta. Media anual.")


# Series añadidas para la versión 0.1 (biblioteca visual del Observatorio, docs/OBSERVATORIO-ANALISIS.md §5).
include("precios-energia", "Economía", "Inflación de electricidad, gas y otros combustibles", "% anual", "prc_hicp_aind",
        dict(coicop="CP045", unit="RCH_A_AVG"), "Variación media anual del componente de electricidad, gas y otros combustibles del IPCA (COICOP 04.5).")
include("tasa-ahorro-hogares", "Economía", "Tasa de ahorro bruto de los hogares", "% de la renta disponible", "nasa_10_ki",
        dict(na_item="SRG_S14_S15", sector="S14_S15", unit="PC"),
        "Ahorro bruto de los hogares e instituciones sin fines de lucro dividido entre su renta disponible bruta ajustada (B8G / (B6G + D8)). Contabilidad nacional por sectores.")
include("productividad-hora", "Economía", "Productividad real por hora trabajada", "índice 2015 = 100", "nama_10_lp_ulc",
        dict(na_item="RLPR_HW", unit="I15"), "PIB en volumen por hora trabajada en el conjunto de la economía. Índice 2015 = 100.")
include("remuneracion-hora", "Economía", "Remuneración de los asalariados por hora trabajada", "€ corrientes por hora", "nama_10_lp_ulc",
        dict(na_item="D1_SAL_HW", unit="EUR"),
        "Remuneración de asalariados de contabilidad nacional (sueldos más cotizaciones sociales a cargo del empleador) por hora trabajada. Importe nominal.")
include("hogares", "Vivienda", "Hogares privados", "miles de hogares", "lfst_hhnhtych",
        dict(phhcomp="TOTAL", n_child="TOTAL", agechild="TOTAL", unit="THS_HH"),
        "EU-LFS (en España, la EPA). Número de hogares privados en la media del año. No coincide exactamente con la Encuesta Continua de Hogares del INE.", False)
include("edad-emancipacion", "Vivienda", "Edad media de emancipación", "años", "yth_demo_030",
        dict(sex="T"), "Edad media estimada a la que los jóvenes dejan el hogar de sus padres, calculada por Eurostat con la EU-LFS.")
include("nacimientos", "Inmigración", "Nacimientos", "personas", "demo_gind",
        dict(indic_de="LBIRTH"), "Nacidos vivos en el año.", False)
include("defunciones", "Inmigración", "Defunciones", "personas", "demo_gind",
        dict(indic_de="DEATH"), "Fallecimientos registrados en el año.", False)
include("inmigracion", "Inmigración", "Inmigración", "personas", "migr_imm1ctz",
        dict(citizen="TOTAL", agedef="COMPLET", age="TOTAL", sex="T", unit="NR"),
        "Personas que establecen su residencia habitual en España durante el año, de cualquier nacionalidad, incluidos los españoles que regresan.", False)
include("emigracion", "Inmigración", "Emigración", "personas", "migr_emi1ctz",
        dict(citizen="TOTAL", agedef="COMPLET", age="TOTAL", sex="T", unit="NR"),
        "Personas que dejan de tener su residencia habitual en España durante el año, de cualquier nacionalidad.", False)
include("pobreza-infantil", "Familia y bienestar", "Riesgo de pobreza o exclusión social de menores de 18 años", "% de menores", "ilc_peps01n",
        dict(unit="PC", age="Y_LT18", sex="T"), "AROPE (objetivo UE 2030) entre la población menor de 18 años: pobreza monetaria, privación material y social severa o baja intensidad laboral del hogar.")
include("pobreza-antes-transferencias", "Familia y bienestar", "Riesgo de pobreza antes de transferencias sociales", "% de población", "ilc_li10",
        dict(unit="PC", age="TOTAL", sex="T", rskpovth="B_60", statinfo="MED_EI"),
        "EU-SILC. Personas con renta inferior al 60 % de la mediana si no se contaran las transferencias sociales distintas de las pensiones (que sí se cuentan como renta).")
include("pobreza-despues-transferencias", "Familia y bienestar", "Riesgo de pobreza tras transferencias sociales", "% de población", "ilc_li02",
        dict(unit="PC", age="TOTAL", sex="T", rskpovth="B_60", statinfo="MED_EI"),
        "EU-SILC. Personas con renta disponible inferior al 60 % de la mediana nacional, después de todas las transferencias sociales.")
for key, name, item, note in [
        ("recaudacion-renta-hogares", "Impuestos sobre la renta de los hogares", "D51A_C1", "Impuestos sobre la renta de personas físicas y hogares, incluidas ganancias patrimoniales (en España, sobre todo el IRPF)."),
        ("recaudacion-sociedades", "Impuestos sobre los beneficios de las empresas", "D51B_C2", "Impuestos sobre la renta o los beneficios de las sociedades, incluidas ganancias patrimoniales."),
        ("cotizaciones-sociales", "Cotizaciones sociales netas", "D61", "Cotizaciones sociales efectivas e imputadas de empleadores y hogares, netas de comisiones.")]:
    include(key, "Fiscalidad", name, "% del PIB", "gov_10a_taxag", dict(unit="PC_GDP", sector="S13_S212", na_item=item), note)


# Series añadidas para la versión 1.5 (catálogo ampliado: varias medidas de lo mismo, docs/superpowers/specs/2026-12-07-catalogo-series-design.md).
for key, group, name in [
        ("ipca-bebidas-tabaco", "CP02", "bebidas alcohólicas y tabaco"),
        ("ipca-vestido", "CP03", "vestido y calzado"),
        ("ipca-vivienda", "CP04", "vivienda, agua, electricidad, gas y otros combustibles"),
        ("ipca-hogar", "CP05", "muebles, artículos del hogar y mantenimiento"),
        ("ipca-sanidad", "CP06", "sanidad"),
        ("ipca-transporte", "CP07", "transporte"),
        ("ipca-comunicaciones", "CP08", "comunicaciones"),
        ("ipca-ocio", "CP09", "ocio y cultura"),
        ("ipca-ensenanza", "CP10", "enseñanza"),
        ("ipca-restaurantes", "CP11", "restaurantes y hoteles"),
        ("ipca-otros", "CP12", "otros bienes y servicios"),
        ("ipca-energia", "NRG", "energía"),
        ("ipca-servicios", "SERV", "servicios"),
        ("inflacion-subyacente", "TOT_X_NRG_FOOD", "la cesta sin energía ni alimentos (inflación subyacente)")]:
    include(key, "Economía", "Inflación de " + name, "% anual", "prc_hicp_aind", dict(coicop=group, unit="RCH_A_AVG"),
            f"Variación media anual del IPCA para {name} (clasificación ECOICOP {group}). Mide cómo cambian los precios de ese grupo, no lo que gasta un hogar concreto.")
include("ipca-indice", "Economía", "Índice armonizado de precios de consumo", "índice 2015 = 100", "prc_hicp_aind",
        dict(coicop="CP00", unit="INX_A_AVG"), "Media anual del IPCA de toda la cesta, base 2015 = 100. Sirve para pasar importes de un año a euros de otro.")
for key, age, name in [("renta-mediana", "TOTAL", "Renta mediana equivalente"),
                       ("renta-mediana-65", "Y_GE65", "Renta mediana equivalente de las personas de 65 años o más"),
                       ("renta-mediana-18-64", "Y18-64", "Renta mediana equivalente de las personas de 18 a 64 años")]:
    include(key, "Familia y bienestar", name, "€ corrientes por persona y año", "ilc_di03",
            dict(age=age, sex="T", statinfo="MED_EI", unit="EUR"),
            "EU-SILC. Renta disponible del hogar dividida entre sus unidades de consumo (escala OCDE modificada) y asignada a cada miembro; la mitad de las personas queda por encima. La encuesta de cada año recoge la renta del año anterior. Hasta 2001 la fuente es el PHOGUE (ECHP); Eurostat marca rupturas de serie en 2004 y 2008.")
include("renta-relativa-65", "Pensiones", "Renta mediana de los mayores de 65 frente a la de los menores de 65", "ratio",
        "ilc_pnp2", dict(age="Y_GE65", sex="T", statinfo="R_MED_I"),
        "EU-SILC. Renta mediana equivalente de las personas de 65 años o más dividida entre la de las menores de 65. Un valor de 1 indica la misma renta mediana. Eurostat marca rupturas de serie en 2004 y 2008.")
include("tasa-sustitucion-pensiones", "Pensiones", "Tasa de sustitución agregada de las pensiones", "ratio",
        "ilc_pnp3", dict(sex="T", unit="PC"),
        "EU-SILC. Pensión individual mediana de las personas de 65 a 74 años dividida entre los ingresos del trabajo medianos de las de 50 a 59. Excluye otras prestaciones sociales.")
for key, age, name in [("pobreza-65", "Y_GE65", "de 65 años o más"), ("pobreza-18-64", "Y18-64", "de 18 a 64 años"), ("pobreza-menores", "Y_LT18", "menores de 18 años")]:
    include(key, "Familia y bienestar", "Riesgo de pobreza de las personas " + name, "% de población", "ilc_li02",
            dict(unit="PC", age=age, sex="T", rskpovth="B_60", statinfo="MED_EI"),
            f"EU-SILC. Personas {name} con renta disponible equivalente inferior al 60 % de la mediana nacional, después de transferencias sociales. Mide renta relativa, no carencias. Consulta las marcas de ruptura de serie antes de comparar años alejados.")
include("arope-65", "Familia y bienestar", "Riesgo de pobreza o exclusión social de las personas de 65 años o más", "% de población",
        "ilc_peps01n", dict(unit="PC", age="Y_GE65", sex="T"),
        "AROPE (objetivo UE 2030) entre las personas de 65 años o más: pobreza monetaria, privación material y social severa o baja intensidad laboral del hogar.")
for key, struct, name in [("salario-bruto-soltero", "GRS", "bruto"), ("salario-neto-soltero", "NET", "neto")]:
    include(key, "Empleo", f"Salario {name} anual de una persona soltera sin hijos con el salario medio", "€ corrientes por año", "earn_nt_net",
            dict(estruct=struct, currency="EUR", ecase="P1_NCH_AW100"),
            "Caso tipo de Eurostat y la OCDE (modelo de impuestos y prestaciones): persona soltera sin hijos que gana el 100 % del salario medio. "
            + ("Antes de impuestos y cotizaciones." if struct == "GRS" else "Después de IRPF y cotizaciones del trabajador, más prestaciones familiares si las hubiera."))


def collect(spec):
    area = ["ES", "EU27_2020"] if spec["compare"] else ["ES"]
    filters = dict(spec["filters"], geo=area, freq="A", sinceTimePeriod="2000")
    url = BASE + spec["table"] + "?" + urlencode(filters, doseq=True)
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers={"Accept": "application/json"}), timeout=35) as response:
                cube = json.load(response)
            break
        except (HTTPError, URLError, TimeoutError) as error:
            if attempt == 2 or isinstance(error, HTTPError) and 400 <= error.code < 429:
                raise
    if cube.get("class") != "dataset":
        raise ValueError("Eurostat no devolvió un conjunto de datos")
    dimensions, sizes = cube["id"], cube["size"]
    for dim, size in zip(dimensions, sizes):
        if dim not in ("geo", "time") and size != 1:
            raise ValueError(f"Filtro incompleto en {dim}")
    indices = {dim: cube["dimension"][dim]["category"]["index"] for dim in ("geo", "time")}

    def at(values, geo, year):
        if geo not in indices["geo"]:
            return None
        index = 0
        for dim, size in zip(dimensions, sizes):
            index = index * size + (indices["geo"][geo] if dim == "geo" else indices["time"][year] if dim == "time" else 0)
        return values.get(str(index)) if isinstance(values, dict) else values[index]

    raw = cube["value"]
    start = "2012" if spec["id"] == "percepcion-corrupcion" else "2000"
    years = [y for y in sorted(indices["time"]) if y >= start and len(y) == 4 and at(raw, "ES", y) is not None]
    if len(years) < 2:
        raise ValueError("Serie vacía o insuficiente")
    values = [at(raw, "ES", year) for year in years]
    if not all(isinstance(v, (int, float)) and math.isfinite(v) for v in values):
        raise ValueError("Valor no numérico")
    label = "Eurostat · " + spec["table"]
    out = {k: spec[k] for k in ("id", "topic", "name", "unit", "note")}
    out.update(labels=years, values=values, sourceUrl=url, sourceLabel=label,
               updated=cube["updated"][:10], confidence="Alta", method="Anual",
               profile={"provider":"Eurostat", "dataset":spec["table"], "filters":filters, "machineUrl":url},
               flags={y:at(cube.get("status", {}), "ES", y) for y in years if at(cube.get("status", {}), "ES", y)})
    if spec["compare"]:
        eu = [at(raw, "EU27_2020", y) for y in years]
        if any(v is not None for v in eu):
            out["euValues"] = eu
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", nargs="?", default="historico.json")
    args = parser.parse_args()
    with ThreadPoolExecutor(max_workers=6) as pool:
        jobs = [(spec["id"], pool.submit(collect, spec)) for spec in CATALOG]
        series = []
        errors = []
        for key, job in jobs:
            try:
                series.append(job.result())
            except Exception as error:
                errors.append(f"{key}: {error}")
    if errors:
        print("\n".join(errors), file=sys.stderr)
    if not series:
        sys.exit("Ninguna fuente recuperada")
    payload = dict(retrieved=datetime.date.today().isoformat(), series=series, unavailable=errors)
    path = Path(args.output)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, path)
    print(f"{len(series)} series, {sum(len(s['values']) for s in series)} observaciones de España.")


if __name__ == "__main__":
    main()
