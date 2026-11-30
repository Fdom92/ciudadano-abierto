"""Reúne las verificaciones recientes de medios independientes sobre los temas de cada pilar del Observatorio.

Solo guarda título, fecha y enlace de cada pieza (se cita y se enlaza; no se copia su contenido). Lee los feeds RSS públicos
por etiqueta de cada medio, con la pausa entre peticiones que pide su robots.txt.

Uso:
  python scripts/data/actualizar-verificaciones.py data/verificaciones.json
  python scripts/data/actualizar-verificaciones.py data/verificaciones.json --entrada DIR   # lee DIR/<fuente>_<etiqueta>.xml (sin red)
"""
import argparse
import datetime
import email.utils
import html
import json
import sys
import time
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

UA = {"User-Agent": "ciudadano-abierto/0.1 (datos abiertos)"}
# Medios de verificación independientes. `pausa`: segundos entre peticiones según su robots.txt.
FUENTES = {
    "newtral": {
        "nombre": "Newtral",
        "web": "https://www.newtral.es/",
        "tipo": "verificador independiente, miembro de la red internacional de verificadores IFCN",
        "feed": "https://www.newtral.es/tag/{etiqueta}/feed/",
        "pausa": 2,
    },
}
# Etiquetas de cada medio que corresponden a cada pilar (`libs/observatorio/src/lib/pilares.ts`).
ETIQUETAS = {
    "bolsillo": ["salarios", "inflacion", "precios"],
    "trabajo": ["paro", "empleo"],
    "vivienda": ["vivienda", "alquiler", "hipotecas"],
    "pensiones": ["pensiones"],
    "servicios": ["sanidad", "listas-de-espera", "educacion"],
    "dinero": ["impuestos", "deuda-publica"],
    "gobierno": ["corrupcion"],
}
POR_PILAR = 8


def analizar(datos):
    """Entradas de un RSS: [{titulo, fecha (AAAA-MM-DD), url}]. Rechaza XML con DOCTYPE o entidades."""
    if b"<!DOCTYPE" in datos[:4096].upper() or b"<!ENTITY" in datos.upper():
        raise ValueError("XML con DOCTYPE o entidades: rechazado")
    out = []
    for item in ET.fromstring(datos).iter("item"):
        titulo = html.unescape((item.findtext("title") or "").strip())
        url = (item.findtext("link") or "").strip()
        fecha = item.findtext("pubDate")
        if not titulo or not url.startswith("https://") or not fecha:
            continue
        out.append({"titulo": titulo, "fecha": email.utils.parsedate_to_datetime(fecha).date().isoformat(), "url": url})
    return out


def reunir(leer):
    """`leer(fuente, etiqueta)` devuelve los bytes del feed o None. Agrupa por pilar, sin duplicados, de más reciente a más antigua."""
    pilares = {}
    for pilar, etiquetas in ETIQUETAS.items():
        vistas, lista = set(), []
        for fuente in FUENTES:
            for etiqueta in etiquetas:
                datos = leer(fuente, etiqueta)
                for e in analizar(datos) if datos else []:
                    if e["url"] not in vistas:
                        vistas.add(e["url"])
                        lista.append({"fuente": fuente, **e})
        pilares[pilar] = sorted(lista, key=lambda e: e["fecha"], reverse=True)[:POR_PILAR]
    return pilares


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("destino")
    ap.add_argument("--entrada")
    a = ap.parse_args()

    def de_red(fuente, etiqueta):
        f = FUENTES[fuente]
        time.sleep(f["pausa"])
        try:
            with urlopen(Request(f["feed"].format(etiqueta=etiqueta), headers=UA), timeout=60) as r:
                return r.read()
        except HTTPError as e:
            print(f"Aviso: {fuente}/{etiqueta} respondió {e.code}; se omite", file=sys.stderr)
            return None

    def de_disco(fuente, etiqueta):
        p = Path(a.entrada) / f"{fuente}_{etiqueta}.xml"
        return p.read_bytes() if p.exists() else None

    pilares = reunir(de_disco if a.entrada else de_red)
    if sum(len(v) for v in pilares.values()) < 10:
        raise ValueError("Menos de 10 verificaciones en total: no se sustituye el fichero")
    salida = {
        "actualizado": datetime.date.today().isoformat(),
        "nota": "Titulares y enlaces de verificaciones publicadas por medios independientes. Ciudadano Abierto no las valora: consulta cada pieza completa.",
        "fuentes": {k: {"nombre": v["nombre"], "web": v["web"], "tipo": v["tipo"]} for k, v in FUENTES.items()},
        "pilares": pilares,
    }
    Path(a.destino).write_text(json.dumps(salida, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("Verificaciones:", ", ".join(f"{k} {len(v)}" for k, v in pilares.items()))


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # noqa: BLE001 — cualquier fallo deja el fichero intacto
        sys.exit(f"Error: {e}")
