"""Actualiza data/tipos-interes.json con el Euríbor a 12 meses (media mensual), la referencia de las hipotecas variables.

Fuente: Eurostat, tipos del mercado monetario (irt_st_m), zona del euro, 12 meses. Según los metadatos de Eurostat (irt_st_esms), para la
zona del euro estas series son las medias mensuales del Euríbor.

Uso:
  python scripts/data/actualizar-euribor.py data/tipos-interes.json
"""
import argparse
import json
import math
import os
import sys
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

BASE = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/irt_st_m"
FILTROS = dict(geo="EA", int_rt="IRT_M12", freq="M", sinceTimePeriod="2000-01")
NOTA = (
    "Media mensual del Euríbor a 12 meses (tipo al que los bancos de la zona del euro se prestan a un año). Es el índice de referencia "
    "más usado en las hipotecas a tipo variable en España; el tipo de cada hipoteca es este índice más el diferencial pactado."
)


def serie(cubo, url):
    """Convierte el cubo JSON-stat de Eurostat en una serie mensual ordenada («AAAA-MM» → %)."""
    if cubo.get("class") != "dataset":
        raise ValueError("Eurostat no devolvió un conjunto de datos")
    for dim, tam in zip(cubo["id"], cubo["size"]):
        if dim != "time" and tam != 1:
            raise ValueError(f"Filtro incompleto en {dim}")
    indice = cubo["dimension"]["time"]["category"]["index"]
    por_posicion = {pos: mes for mes, pos in indice.items()}
    valores = cubo["value"]
    pares = sorted((por_posicion[int(k)], v) for k, v in (valores.items() if isinstance(valores, dict) else enumerate(valores)))
    pares = [(m, v) for m, v in pares if isinstance(v, (int, float)) and math.isfinite(v)]
    if len(pares) < 12:
        raise ValueError("Serie vacía o insuficiente")
    return {
        "id": "euribor-12m",
        "topic": "Vivienda",
        "name": "Euríbor a 12 meses",
        "unit": "%",
        "note": NOTA,
        "labels": [m for m, _ in pares],
        "values": [round(v, 3) for _, v in pares],
        "sourceUrl": url,
        "sourceLabel": "Eurostat · irt_st_m (Euríbor)",
        "updated": cubo.get("updated", "")[:10],
        "method": "Mensual",
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("salida", nargs="?", default="data/tipos-interes.json")
    args = parser.parse_args()
    url = BASE + "?" + urlencode(FILTROS)
    with urlopen(Request(url, headers={"Accept": "application/json"}), timeout=60) as r:
        s = serie(json.load(r), url)
    ruta = Path(args.salida)
    tmp = ruta.with_suffix(".tmp")
    tmp.write_text(json.dumps({"series": [s]}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, ruta)
    print(f"Euríbor: {len(s['values'])} meses, último {s['labels'][-1]} = {s['values'][-1]} %")


if __name__ == "__main__":
    sys.exit(main())
