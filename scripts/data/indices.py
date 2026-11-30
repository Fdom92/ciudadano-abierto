"""Localiza las propuestas en el texto de los programas electorales (una página por salto de página «\f»). No asigna veredictos.

Uso: python scripts/data/indices.py psoe.txt pp.txt vox.txt frente-amplio.txt
"""
import json, re, sys
from pathlib import Path
def save(name,value):
    Path("data/"+name+".json").write_text(json.dumps(value,separators=(",",":"),ensure_ascii=False))
maps={}
for path,party,start,limit in zip(sys.argv[1:5],["PSOE","PP","Vox","Frente Amplio"],[13,12,7,10],[500,249,115,0]):
    result={}
    for i,page in enumerate(Path(path).read_text().split("\f"),1):
        if i<start:continue
        for line in page.splitlines():
            if party=="PSOE" and i in (14,16):
                line=re.sub(r"^\s*22\.\s+Impulsar una nueva política", " 2. Impulsar una nueva política",line)
                line=re.sub(r"^\s*88\.\s+Impulsar la innovación", " 8. Impulsar la innovación",line)
            if party=="PP":
                placeholder=re.match(r"^\s*Permanezca\s+(\d+)\s*$",line)
                if placeholder:result[placeholder[1]]=i
            if party=="Frente Amplio":
                match=re.match(r"^\s*(\d{1,2}\.\d{1,2})\.?\s+[A-ZÁÉÍÓÚÑ¿]",line)
            elif party=="PP":
                match=re.match(r"^\s*([1-9]\d{0,2})\s+[«¿A-ZÁÉÍÓÚÑ]",line)
            else:
                match=re.match(r"^\s*(?:\d+ )?([1-9]\d{0,2})[.]?\s+[¿A-ZÁÉÍÓÚÑ]",line)
            if match:
                ref=match[1]
                if not limit or int(ref)<=limit: result.setdefault(ref,i)
    maps[party]=result
save("localizadores",maps)
