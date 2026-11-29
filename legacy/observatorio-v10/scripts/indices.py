"""Localiza referencias en el PDF y en la transcripción del usuario. No asigna veredictos."""
import json, re, sys, unicodedata
from pathlib import Path
def plain(text):
    return "".join(c for c in unicodedata.normalize("NFD",text.lower()) if not unicodedata.combining(c))
def words(text):
    return sorted(set(re.findall(r"[a-z]{3,}|\d{2,}",plain(text))))
def save(name,value):
    Path("web/datos/"+name+".json").write_text(json.dumps(value,separators=(",",":"),ensure_ascii=False))
podcast=[]
for line in Path(sys.argv[1]).read_text().splitlines():
    match=re.match(r"^((?:\d+:)?\d+:\d\d)",line)
    if not match:continue
    transcript=re.sub(r"^\d+ (?:horas?|minutos?|segundos?)(?:(?:, | y )\d+ (?:horas?|minutos?|segundos?))*","",line[match.end():].strip())
    podcast.append([match[1],words(transcript)])
save("podcast",podcast)
maps={}
for path,party,start,limit in zip(sys.argv[2:6],["PSOE","PP","Vox","Frente Amplio"],[13,12,7,10],[500,249,115,0]):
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
