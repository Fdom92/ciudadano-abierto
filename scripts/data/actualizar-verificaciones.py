"""Reúne verificaciones de medios independientes y evaluaciones de la AIReF sobre los temas de cada pilar del Observatorio.

Solo guarda título, fecha y enlace de cada pieza (se cita y se enlaza; no se copia su contenido), con la pausa entre peticiones
que pide el robots.txt de cada web. Fuentes:
- Newtral: feeds RSS por etiqueta temática.
- EFE Verifica: feeds RSS de verificaciones, economía y salud; cada pieza se asigna a un pilar por palabras clave del título.
- AIReF: listados de informes, opiniones y estudios (su robots.txt no permite leer los feeds); solo publicaciones de ámbito estatal.

Uso:
  python scripts/data/actualizar-verificaciones.py data/verificaciones.json
  python scripts/data/actualizar-verificaciones.py data/verificaciones.json --entrada DIR   # lee DIR/<fuente>_<clave> (sin red)
"""
import argparse
import datetime
import email.utils
import html
import json
import re
import ssl
import sys
import time
import unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

UA = {"User-Agent": "ciudadano-abierto/0.1 (datos abiertos)"}
CERTS = Path(__file__).with_name("certs")

# `modo`: etiquetas (un feed por etiqueta de ETIQUETAS), clasificar (feeds generales + PALABRAS) o airef (listados HTML).
FUENTES = {
    "newtral": {
        "nombre": "Newtral",
        "web": "https://www.newtral.es/",
        "tipo": "verificador independiente, miembro de la red internacional de verificadores IFCN",
        "clase": "verificacion",
        "modo": "etiquetas",
        "url": "https://www.newtral.es/tag/{clave}/feed/",
        "pausa": 2,
    },
    "efe": {
        "nombre": "EFE Verifica",
        "web": "https://verifica.efe.com/",
        "tipo": "servicio de verificación de la Agencia EFE",
        "clase": "verificacion",
        "modo": "clasificar",
        "url": "https://verifica.efe.com/category/{clave}/feed/",
        "claves": ["verificaciones", "economia", "salud"],
        # Solo piezas sobre España: el medio verifica también bulos de otros países.
        "categoria": "España",
        "pausa": 3,
    },
    "airef": {
        "nombre": "AIReF",
        "web": "https://www.airef.es/",
        "tipo": "Autoridad Independiente de Responsabilidad Fiscal",
        "clase": "evaluacion",
        "modo": "airef",
        "url": "https://www.airef.es/es/{clave}/",
        "claves": ["informes", "opiniones", "estudios"],
        "pausa": 1,
        # El servidor de la AIReF no envía su certificado intermedio (FNMT); se añade a la confianza, sin desactivar la verificación.
        "certificado": "fnmt-ac-componentes-informaticos.pem",
    },
}
# Etiquetas de Newtral que corresponden a cada pilar (`libs/observatorio/src/lib/pilares.ts`).
ETIQUETAS = {
    "bolsillo": ["salarios", "inflacion", "precios"],
    "trabajo": ["paro", "empleo"],
    "vivienda": ["vivienda", "alquiler", "hipotecas"],
    "pensiones": ["pensiones"],
    "servicios": ["sanidad", "listas-de-espera", "educacion"],
    "dinero": ["impuestos", "deuda-publica"],
    "gobierno": ["corrupcion"],
}
# Palabras clave (sin tildes, en minúsculas) para asignar un título a un pilar. Se prueba en este orden: lo más específico primero.
PALABRAS = {
    "vivienda": ["vivienda", "alquiler", "hipoteca", "inmobiliari", "desahucio", "okupa"],
    "pensiones": ["pension", "jubilac", "pensionista"],
    "trabajo": ["paro", "empleo", "desemple", "afiliad", "contratacion", "trabajador", "epa "],
    "servicios": ["sanidad", "sanitari", "hospital", "medico", "lista de espera", "listas de espera", "educacion", "ingreso minimo", "dependencia"],
    "dinero": ["impuesto", "irpf", "iva ", "deuda", "deficit", "presupuest", "gasto publico", "recaudac", "regla de gasto", "fiscal"],
    "gobierno": ["corrupc"],
    "bolsillo": ["salario", "sueldo", "smi", "inflacion", "ipc", "precio", "cesta de la compra", "factura de la luz"],
}
# Publicaciones autonómicas o locales de la AIReF: el Observatorio es estatal. Raíces sin tildes («navarr» cubre Navarra y navarro).
TERRITORIALES = [
    "andaluc", "aragon", "asturi", "balear", "canari", "cantabr", "castilla", "catalu", "valencian", "extremen", "extremadura",
    "galicia", "gallego", "madril", "madrid", "murcia", "navarr", "pais vasco", "euskadi", "vasco", "rioja", "ceuta", "melilla",
    "comunidades autonomas", "corporaciones locales", "osakidetza", "osasunbidea",
]
MESES = {m: i for i, m in enumerate(["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"], 1)}
POR_PILAR = 8
POR_FUENTE = 4


def plano(texto):
    return "".join(c for c in unicodedata.normalize("NFD", texto.lower()) if not unicodedata.combining(c))


def pilar_de(titulo):
    """Primer pilar cuyas palabras clave aparecen al principio de una palabra del título («smi» no coincide en «transmite»)."""
    t = plano(titulo) + " "
    return next((p for p, claves in PALABRAS.items() if any(re.search(r"(?<![a-z])" + re.escape(k), t) for k in claves)), None)


def analizar_rss(datos):
    """Entradas de un RSS: [{titulo, fecha (AAAA-MM-DD), url}]. Rechaza XML con DOCTYPE o entidades."""
    if b"<!DOCTYPE" in datos[:4096].upper() or b"<!ENTITY" in datos.upper():
        raise ValueError("XML con DOCTYPE o entidades: rechazado")
    out = []
    for item in ET.fromstring(datos).iter("item"):
        titulo = html.unescape((item.findtext("title") or "").strip())
        url = (item.findtext("link") or "").strip()
        fecha = item.findtext("pubDate")
        if titulo and url.startswith("https://") and fecha:
            categorias = [c.text or "" for c in item.findall("category")]
            out.append({"titulo": titulo, "fecha": email.utils.parsedate_to_datetime(fecha).date().isoformat(), "url": url, "categorias": categorias})
    return out


def analizar_airef(datos):
    """Publicaciones de un listado de la AIReF: título, enlace y fecha («noviembre 13, 2026»)."""
    out = []
    for art in re.findall(r'<article class="elementor-post.*?</article>', datos.decode("utf-8", "ignore"), re.S):
        t = re.search(r'elementor-post__title">\s*<a href="(https://www\.airef\.es/[^"]+)"\s*>\s*(.*?)\s*</a>', art, re.S)
        f = re.search(r'elementor-post-date">\s*([a-záéíóú]+) (\d{1,2}), (\d{4})\s*<', art)
        if t and f and f.group(1) in MESES:
            fecha = datetime.date(int(f.group(3)), MESES[f.group(1)], int(f.group(2))).isoformat()
            out.append({"titulo": html.unescape(re.sub(r"\s+", " ", t.group(2))).strip(), "fecha": fecha, "url": t.group(1)})
    return out


def sin_categorias(e):
    return {k: v for k, v in e.items() if k != "categorias"}


def reunir(leer):
    """`leer(fuente, clave)` devuelve bytes o None. Por pilar: como mucho POR_FUENTE piezas de cada fuente, las más recientes primero."""
    por_pilar = {p: [] for p in ETIQUETAS}
    for fuente, f in FUENTES.items():
        if f["modo"] == "etiquetas":
            for pilar, etiquetas in ETIQUETAS.items():
                for etiqueta in etiquetas:
                    datos = leer(fuente, etiqueta)
                    por_pilar[pilar] += [{"fuente": fuente, **sin_categorias(e)} for e in (analizar_rss(datos) if datos else [])]
            continue
        for clave in f["claves"]:
            datos = leer(fuente, clave)
            if not datos:
                continue
            for e in analizar_rss(datos) if f["modo"] == "clasificar" else analizar_airef(datos):
                if f["modo"] == "airef" and any(x in plano(e["titulo"]) for x in TERRITORIALES):
                    continue
                if f.get("categoria") and f["categoria"] not in e.get("categorias", []):
                    continue
                pilar = pilar_de(e["titulo"])
                if pilar:
                    por_pilar[pilar].append({"fuente": fuente, **sin_categorias(e)})
    salida = {}
    for pilar, lista in por_pilar.items():
        vistas, elegidas = set(), []
        for e in sorted(lista, key=lambda e: e["fecha"], reverse=True):
            if e["url"] in vistas or sum(x["fuente"] == e["fuente"] for x in elegidas) >= POR_FUENTE:
                continue
            vistas.add(e["url"])
            elegidas.append(e)
        salida[pilar] = elegidas[:POR_PILAR]
    return salida


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("destino")
    ap.add_argument("--entrada")
    a = ap.parse_args()

    def contexto(f):
        """Contexto TLS propio solo si hace falta un certificado extra. Anuncia HTTP/1.1 (ALPN) como el de urllib por defecto:
        algunas redes de distribución rechazan las conexiones que no lo hacen."""
        if not f.get("certificado"):
            return None
        ctx = ssl.create_default_context()
        ctx.set_alpn_protocols(["http/1.1"])
        ctx.load_verify_locations(cafile=str(CERTS / f["certificado"]))
        return ctx

    def de_red(fuente, clave):
        f = FUENTES[fuente]
        for intento in range(2):
            time.sleep(f["pausa"] * (1 + 5 * intento))
            try:
                with urlopen(Request(f["url"].format(clave=clave), headers=UA), timeout=60, context=contexto(f)) as r:
                    return r.read()
            except HTTPError as e:
                # 403/429 por exceso de peticiones: un reintento tras una pausa mayor.
                if e.code in (403, 429) and intento == 0:
                    continue
                print(f"Aviso: {fuente}/{clave}: {e}; se omite", file=sys.stderr)
            except URLError as e:
                print(f"Aviso: {fuente}/{clave}: {e}; se omite", file=sys.stderr)
            return None
        return None

    def de_disco(fuente, clave):
        p = Path(a.entrada) / f"{fuente}_{clave}"
        return p.read_bytes() if p.exists() else None

    pilares = reunir(de_disco if a.entrada else de_red)
    if sum(len(v) for v in pilares.values()) < 10:
        raise ValueError("Menos de 10 piezas en total: no se sustituye el fichero")
    salida = {
        "actualizado": datetime.date.today().isoformat(),
        "nota": "Titulares y enlaces de verificaciones de medios independientes y de evaluaciones de la AIReF. Ciudadano Abierto no las valora: consulta cada pieza completa.",
        "fuentes": {k: {"nombre": v["nombre"], "web": v["web"], "tipo": v["tipo"], "clase": v["clase"]} for k, v in FUENTES.items()},
        "pilares": pilares,
    }
    Path(a.destino).write_text(json.dumps(salida, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    resumen = {k: {f: sum(e["fuente"] == f for e in v) for f in FUENTES} for k, v in pilares.items()}
    print("Piezas por pilar y fuente:", json.dumps(resumen, ensure_ascii=False))


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # noqa: BLE001 — cualquier fallo deja el fichero intacto
        sys.exit(f"Error: {e}")
