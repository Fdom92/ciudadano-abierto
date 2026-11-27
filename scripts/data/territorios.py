"""Convierte dos CSV del Censo anual del INE, descargados con su codificación UTF-8."""
import csv
import json
import sys
from pathlib import Path

def rows(path):
    with open(path, encoding="utf-8-sig") as file:
        for row in csv.DictReader(file, delimiter=";"):
            if row["Sexo"] == "Total" and row["Total"].replace(".", "").isdigit():
                yield row

def build(provinces, municipalities):
    result = {}
    def append(key, label, parent, level, row):
        item = result.setdefault(key, dict(key=key, name=label, parent=parent, level=level, population={}))
        item["population"][row["Periodo"]] = int(row["Total"].replace(".", ""))
    for row in rows(provinces):
        ca, province = row["Comunidades y Ciudades Autónomas"], row["Provincias"]
        if province:
            append("PR-"+province[:2], province[3:], "CA-"+ca[:2], "Ámbito provincial", row)
        elif ca:
            append("CA-"+ca[:2], ca[3:], "ES", "Comunidad o ciudad autónoma", row)
        else:
            append("ES", "España", "", "Estado", row)
    for row in rows(municipalities):
        town = row["Municipios"]
        if town:
            append("MU-"+town[:5], town[6:], "PR-"+town[:2], "Municipio", row)
    return [r for r in result.values() if "2026" in r["population"]]

if __name__ == "__main__":
    data=build(sys.argv[1],sys.argv[2])
    assert len([r for r in data if r["level"]=="Municipio"])==8132
    Path(sys.argv[3]).write_text(json.dumps(data, ensure_ascii=False, separators=(",",":")))
