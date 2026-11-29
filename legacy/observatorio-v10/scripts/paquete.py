from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

with ZipFile("dist/codigo.zip","w",ZIP_DEFLATED,compresslevel=7) as archive:
    for root in ["web","service","scripts"]:
        for path in sorted(Path(root).rglob("*")):
            if path.is_file() and "__pycache__" not in path.parts:
                archive.write(path)
    for filename in ["package.json","README.md"]:
        archive.write(filename)
