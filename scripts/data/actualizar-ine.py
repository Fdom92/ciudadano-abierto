"""Actualiza las series trimestrales de la EPA en data/calidad.json desde la API del INE (servicios.ine.es).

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

API = "https://servicios.ine.es/wstempus/js/ES/DATOS_SERIE/{codigo}?nult=140"
# id de la serie en calidad.json → código de la serie del INE
SERIES = {
    "paro-trimestral": "EPA453100",
    "ocupacion-trimestral": "EPA387796",
    "horas-efectivas": "EPA408561",
}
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
    print("Series de la EPA actualizadas:", ", ".join(SERIES))


if __name__ == "__main__":
    main()
