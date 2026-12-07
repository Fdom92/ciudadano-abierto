"""Actualiza las series trimestrales de la EPA y las anuales de la Encuesta Anual de Estructura Salarial en data/calidad.json desde la API del INE (servicios.ine.es).

Uso:
  python scripts/data/actualizar-ine.py data/calidad.json             # descarga de la API
  python scripts/data/actualizar-ine.py data/calidad.json --entrada DIR  # lee DIR/<código>.json (pruebas o sin red)

Solo cambia valores, periodos y fecha de las series indicadas en SERIES; conserva nombre, unidad, notas y fuentes.
Si una descarga falla o no supera la validación, no modifica el fichero y termina con error.
"""
import argparse
import datetime
import json
import sys
from pathlib import Path
from urllib.request import Request, urlopen

API = "https://servicios.ine.es/wstempus/js/ES/DATOS_SERIE/{codigo}?nult=140"  # 140 periodos: 35 años trimestrales
# id de la serie en calidad.json → código de la serie del INE
SERIES = {
    "paro-trimestral": "EPA453100",
    "ocupacion-trimestral": "EPA387796",
    "horas-efectivas": "EPA408561",
}
# Series anuales de la Encuesta Anual de Estructura Salarial (tabla 28191). Si no existen en calidad.json, se crean con estos metadatos.
FUENTE_EES = "https://www.ine.es/jaxiT3/Tabla.htm?t=28191"
NOTA_EES = ("Encuesta Anual de Estructura Salarial (INE). Ganancia bruta anual por trabajador por cuenta ajena, de todas las jornadas, "
            "en euros corrientes. Se publica con unos dos años de retraso. Es una fuente distinta del salario de la EPA: no conviene mezclarlas.")
SERIES_ANUALES = {
    "salario-medio-anual": ("EAES741", "Ganancia media anual por trabajador", NOTA_EES + " La media sube con los salarios más altos."),
    "salario-mediano-anual": ("EAES738", "Ganancia mediana anual por trabajador", NOTA_EES + " La mitad de las personas asalariadas gana menos que la mediana."),
}
PERIODO_ANUAL = 28
# En la API del INE, los trimestres tienen FK_Periodo 19 (T1) a 22 (T4).
PRIMER_TRIMESTRE = 19


def descargar(codigo):
    req = Request(API.format(codigo=codigo), headers={"User-Agent": "ciudadano-abierto/0.1 (datos abiertos)"})
    with urlopen(req, timeout=60) as r:
        return json.load(r)


def leer_local(carpeta, codigo):
    return json.loads((Path(carpeta) / f"{codigo}.json").read_text(encoding="utf-8"))


def a_serie(respuesta):
    """Convierte la respuesta de la API en (etiquetas, valores) ordenados, sin huecos inventados."""
    datos = respuesta.get("Data") if isinstance(respuesta, dict) else None
    if not datos:
        raise ValueError("La respuesta no contiene observaciones")
    obs = []
    for o in datos:
        t = int(o["FK_Periodo"]) - PRIMER_TRIMESTRE + 1
        if not 1 <= t <= 4:
            raise ValueError(f"Periodo no trimestral: {o['FK_Periodo']}")
        valor = o.get("Valor")
        obs.append((int(o["Anyo"]), t, None if valor is None else float(valor)))
    obs.sort()
    return [f"{a} T{t}" for a, t, _ in obs], [v for _, _, v in obs]


def a_serie_anual(respuesta):
    """Convierte una respuesta anual de la API (FK_Periodo 28) en (años, valores) ordenados."""
    datos = respuesta.get("Data") if isinstance(respuesta, dict) else None
    if not datos:
        raise ValueError("La respuesta no contiene observaciones")
    obs = []
    for o in datos:
        if int(o["FK_Periodo"]) != PERIODO_ANUAL:
            raise ValueError(f"Periodo no anual: {o['FK_Periodo']}")
        valor = o.get("Valor")
        obs.append((int(o["Anyo"]), None if valor is None else float(valor)))
    obs.sort()
    return [str(a) for a, _ in obs], [v for _, v in obs]


def validar(id_, anterior, etiquetas, valores):
    if len(etiquetas) < len(anterior["labels"]) * 0.9:
        raise ValueError(f"{id_}: la descarga tiene muchas menos observaciones que la versión actual")
    if etiquetas and anterior["labels"] and etiquetas[-1] < anterior["labels"][-1]:
        raise ValueError(f"{id_}: el último periodo descargado es anterior al publicado")
    if all(v is None for v in valores):
        raise ValueError(f"{id_}: sin valores")


def actualizar(calidad, obtener, hoy):
    """Devuelve una copia de `calidad` con las series de SERIES actualizadas. `obtener(codigo)` da la respuesta de la API."""
    nuevo = json.loads(json.dumps(calidad))
    por_id = {s["id"]: s for s in nuevo["series"]}
    for id_, codigo in SERIES.items():
        if id_ not in por_id:
            raise ValueError(f"No existe la serie {id_} en calidad.json")
        etiquetas, valores = a_serie(obtener(codigo))
        validar(id_, por_id[id_], etiquetas, valores)
        cambios = etiquetas != por_id[id_]["labels"] or valores != por_id[id_]["values"]
        por_id[id_].update(labels=etiquetas, values=valores)
        if cambios:
            por_id[id_]["updated"] = hoy
    for id_, (codigo, nombre, nota) in SERIES_ANUALES.items():
        etiquetas, valores = a_serie_anual(obtener(codigo))
        if id_ not in por_id:
            por_id[id_] = {"id": id_, "name": nombre, "labels": [], "values": [], "unit": "€ brutos/año", "sourceUrl": FUENTE_EES,
                           "sourceLabel": "INE · Encuesta Anual de Estructura Salarial", "note": nota, "topic": "Empleo", "updated": hoy}
            nuevo["series"].append(por_id[id_])
        validar(id_, por_id[id_], etiquetas, valores)
        if etiquetas != por_id[id_]["labels"] or valores != por_id[id_]["values"]:
            por_id[id_].update(labels=etiquetas, values=valores, updated=hoy)
    return nuevo


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("fichero", help="Ruta de calidad.json")
    p.add_argument("--entrada", help="Carpeta con <código>.json en lugar de descargar")
    a = p.parse_args()
    ruta = Path(a.fichero)
    calidad = json.loads(ruta.read_text(encoding="utf-8"))
    obtener = (lambda c: leer_local(a.entrada, c)) if a.entrada else descargar
    try:
        nuevo = actualizar(calidad, obtener, datetime.date.today().isoformat())
    except Exception as e:  # noqa: BLE001 — cualquier fallo deja el fichero intacto
        sys.exit(f"No se actualiza calidad.json: {e}")
    ruta.write_text(json.dumps(nuevo, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("Series del INE actualizadas:", ", ".join([*SERIES, *SERIES_ANUALES]))


if __name__ == "__main__":
    main()
