"""Actualiza en data/vivienda.json el precio medio de oferta de vivienda en España según Fotocasa (venta y alquiler, mensual).

Fuente: página del índice de precios de Fotocasa (https://www.fotocasa.es/es/indice-precio-vivienda/), que su robots.txt
permite expresamente. Los datos vienen en la propia página (bloque JSON «provinces» → «country» → «priceEvolution»).
Son precios **de oferta** (anuncios), no de compraventa: sirven para contrastar con el INE y el Banco de España.

Uso:
  python scripts/data/actualizar-fotocasa.py data/vivienda.json
  python scripts/data/actualizar-fotocasa.py data/vivienda.json --entrada pagina.html   # sin red
"""
import argparse
import datetime
import json
import re
import sys
from pathlib import Path
from urllib.request import Request, urlopen

URL = "https://www.fotocasa.es/es/indice-precio-vivienda/"
UA = {"User-Agent": "ciudadano-abierto/0.1 (datos abiertos)"}
SERIES = {
    "fotocasa-venta": ("sale", "Precio medio de oferta de vivienda en venta (Fotocasa)", "€/m²",
                       "Media mensual del precio por metro cuadrado de todas las viviendas en venta anunciadas en Fotocasa en España. "
                       "Precio pedido en el anuncio, no precio de compraventa."),
    "fotocasa-alquiler": ("rent", "Precio medio de oferta de vivienda en alquiler (Fotocasa)", "€/m² al mes",
                          "Media mensual del precio por metro cuadrado al mes de todas las viviendas en alquiler anunciadas en Fotocasa en España. "
                          "Renta pedida en el anuncio, no la de los contratos firmados."),
}


def extraer(pagina):
    """{clave: [(«AAAA-MM», €/m²), ...]} a partir del bloque JSON de la página."""
    for bloque in re.findall(r"<script[^>]*>(.*?)</script>", pagina, re.S):
        if bloque.lstrip().startswith('{"provinces"'):
            evolucion = json.loads(bloque)["country"]["priceEvolution"]
            return {
                clave: [(f'{p["period"][:4]}-{p["period"][4:6]}', round(float(p["meanPriceSqm"]), 2)) for p in evolucion[clave]]
                for clave in ("sale", "rent")
            }
    raise ValueError("No se encontró el bloque de datos de precios en la página")


def validar(datos):
    for clave, (lo, hi) in {"sale": (500, 6000), "rent": (3, 40)}.items():
        puntos = datos[clave]
        if len(puntos) < 24:
            raise ValueError(f"{clave}: menos de 24 meses")
        if [p for p, _ in puntos] != sorted(p for p, _ in puntos):
            raise ValueError(f"{clave}: meses desordenados")
        if not all(lo < v < hi for _, v in puntos):
            raise ValueError(f"{clave}: valores fuera de rango")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("destino")
    ap.add_argument("--entrada")
    a = ap.parse_args()
    if a.entrada:
        pagina = Path(a.entrada).read_text(encoding="utf-8")
    else:
        with urlopen(Request(URL, headers=UA), timeout=60) as r:
            pagina = r.read().decode("utf-8", "ignore")
    datos = extraer(pagina)
    validar(datos)
    ruta = Path(a.destino)
    vivienda = json.loads(ruta.read_text(encoding="utf-8"))
    hoy = datetime.date.today().isoformat()
    for id_, (clave, nombre, unidad, nota) in SERIES.items():
        nueva = {
            "id": id_,
            "topic": "Vivienda",
            "name": nombre,
            "unit": unidad,
            "labels": [p for p, _ in datos[clave]],
            "values": [v for _, v in datos[clave]],
            "sourceUrl": URL,
            "sourceLabel": "Fotocasa · precio medio de la vivienda en España",
            "note": nota,
            "updated": hoy,
        }
        i = next((j for j, s in enumerate(vivienda["series"]) if s["id"] == id_), None)
        if i is None:
            vivienda["series"].append(nueva)
        else:
            vivienda["series"][i] = nueva
    ruta.write_text(json.dumps(vivienda, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Fotocasa:", ", ".join(f"{k} {datos[c][0][0]}–{datos[c][-1][0]}" for k, (c, *_r) in SERIES.items()))


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # noqa: BLE001 — cualquier fallo deja el fichero intacto
        sys.exit(f"Error: {e}")
