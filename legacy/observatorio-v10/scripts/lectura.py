"""Genera un índice de términos por página y las series revisadas de calidad laboral."""
import json, re, sys, unicodedata
from pathlib import Path

root=Path("web/datos")
def dump(name, value):
    (root/name).write_text(json.dumps(value,ensure_ascii=False,separators=(",",":")))
def plain(text):
    return "".join(c for c in unicodedata.normalize("NFD",text.lower()) if not unicodedata.combining(c))
def terms(text):
    stop=set("cada como para desde todos todo sobre esta este tambien entre estas estas hasta tras durante ante bajo mismo debe puede otras otros sera seran sean nuestra nuestro cuales medidas programa electoral espana programas propuesta propuestas".split())
    return sorted(set(re.findall(r"[a-zñ]{3,}|\d{2,}",plain(re.sub(r"-\s*\n\s*","",text))))-stop)
def index_programs(paths):
    index=[]
    for party,path in zip(["PSOE","PP","Vox","Frente Amplio"],paths):
        pages=Path(path).read_text().split("\f")
        if not pages[-1].strip(): pages.pop()
        data=[terms(page) for page in pages]
        index.append(dict(party=party,pages=data))
    return index
dump("paginas.json",index_programs(sys.argv[2:6]))
def serie(key,name,values,labels,unit,url,source,note,topic="Empleo"):
    return dict(id=key,name=name,values=values,labels=labels,unit=unit,sourceUrl=url,sourceLabel=source,note=note,topic=topic,updated="2026-11-27")
base=json.loads((root/"contrastes.json").read_text())["sources"]
dataset=[]
def add(key,name,values,labels,unit,ref,note,topic="Empleo"):
    label,url,*_=base[ref]
    dataset.append(serie(key,name,values,labels,unit,url,label,note,topic))
thirds=[str(i)+" T3" for i in range(2016,2027)]
add("temporalidad","Asalariados con contrato temporal",[27,27.4,27.4,26.7,24.2,26.2,20.4,17.4,16.4,15.6,15.4],thirds,"% de asalariados","mites","Tercer trimestre de cada año. Un fijo discontinuo es asalariado indefinido mientras está ocupado.")
add("parcial-invol","Parcialidad por no encontrar jornada completa",[61.3,58.1,54.4,52.5,50.8,53.3,50.6,48.1,46.9,43.9,43.7],thirds,"% de ocupados a tiempo parcial","mites","Tercer trimestre. El denominador incluye exclusivamente a quienes trabajan a tiempo parcial.")
years=[str(i) for i in range(2020,2026)]
for key,title,values in [("sueldo-mediano","Salario mediano mensual",[1706.4,1752.7,1802.8,1935.5,2001.4,2092.4]),("sueldo-medio","Salario medio mensual",[2038.6,2076.5,2118.8,2273,2385.6,2497.2])]:
    add(key,title,values,years,"€ brutos/mes","sal","Empleo principal de asalariados. Importes nominales con pagas extraordinarias prorrateadas.")
observations=json.loads(Path(sys.argv[1]).read_text())["Data"]
add("horas-efectivas","Horas efectivas semanales por ocupado",[o["Valor"] for o in observations],[f'{o["Anyo"]} T{o["FK_Periodo"]-18}' for o in observations],"horas","horas","Incluye a los ocupados que no trabajaron esa semana. Vacaciones y calendario influyen mucho en la serie trimestral. Compara el mismo trimestre.")
add("smi-anual","SMI bruto anual a jornada completa",[15120,15876,16576,17094],["2023","2024","2025","2026"],"€/año","smi","Mínimo legal mensual × 14. El resultado depende de jornada y tiempo trabajado. Serie cotejada con la tabla de SMI de Seguridad Social.","Fiscalidad")
dataset[-1]["sources"]=[dict(label="Seguridad Social · Cuantías históricas",url="https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/CotizacionRecaudacionTrabajadores/10721/10957/9932/730")]
dump("calidad.json",dict(series=dataset))
for code,key,title,unit,path in [
    ("EPA453100","paro-trimestral","Tasa de paro trimestral","% de activos",sys.argv[6]),
    ("EPA387796","ocupacion-trimestral","Ocupación trimestral","miles de personas",sys.argv[7])
]:
    observations=json.loads(Path(path).read_text())["Data"]
    dataset.append(serie(key,title,[r["Valor"] for r in observations],
        [f'{r["Anyo"]} T{r["FK_Periodo"]-18}' for r in observations],unit,
        "https://servicios.ine.es/wstempus/js/ES/DATOS_SERIE/"+code+"?nult=140",
        "INE · "+code,"EPA, ambos sexos, España. Observaciones sin ajuste estacional. Los cambios de base poblacional y la metodología de 2021 afectan a la comparación de largo plazo."))
rates=next(s for s in json.loads((root/"historico.json").read_text())["series"] if s["id"]=="inflacion-armonizada")
rate=dict(zip(rates["labels"],rates["values"]))
nominal=next(s for s in dataset if s["id"]=="sueldo-mediano")
values=[]
for i,year in enumerate(nominal["labels"]):
    index=1
    for n in range(int(year)+1,2026):
        index*=1+rate[str(n)]/100
    values.append(round(nominal["values"][i]*index,2))
real=serie("mediana-real","Salario mediano mensual en euros de 2025",values,nominal["labels"],"€ de 2025/mes",nominal["sourceUrl"],nominal["sourceLabel"],"Salario bruto mensual multiplicado por el producto de (1 + IPCA medio anual / 100) de los años posteriores hasta 2025. Tasas publicadas redondeadas. Mide capacidad de compra respecto a una cesta media; excluye IRPF y cotizaciones.")
real["sources"]=[dict(label="Eurostat · IPCA utilizado",url=rates["sourceUrl"])]
dataset.append(real)
for key,name,values in [("fd-actividad","Fijos discontinuos en actividad (estimación UGT–EPA)",[373,601,650,706,667]),("fd-inactividad","Fijos discontinuos en inactividad (estimación UGT–EPA)",[71,105,123,124,121])]:
    add(key,name,values,[str(y)+" T4" for y in range(2021,2026)],"miles de personas","ugt","Gráfico G19 de UGT, explotación de los microdatos EPA. Estimación para el cuarto trimestre de cada año. La inactividad de la relación contractual y la inactividad estadística de una persona son conceptos diferentes. Para el stock reconstruido con historiales de afiliación véase FEDEA.")
    dataset[-1]["sources"]=[dict(label=base["fedea"][0],url=base["fedea"][1])]
dump("calidad.json",dict(series=dataset))
