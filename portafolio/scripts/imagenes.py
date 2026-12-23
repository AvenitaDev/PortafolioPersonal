"""Genera las versiones AVIF de static/shots en los anchos que usa la página.

Uso: python3 scripts/imagenes.py (requiere Pillow 11.3 o más nuevo).
Los anchos deben coincidir con `widths` en src/lib/images.ts.
"""

from pathlib import Path

from PIL import Image

SHOTS = Path(__file__).resolve().parent.parent / "static" / "shots"

for source in sorted(SHOTS.glob("*.webp")):
    image = Image.open(source)
    if source.stem.startswith("adrian"):
        widths = (480, 800, 1122)
    elif image.width > image.height:
        widths = (240, 480, 720, 1080, 1600)
    else:
        widths = (120, 260, 520)
    for width in widths:
        small = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
        small.save(SHOTS / f"{source.stem}-{width}w.avif", quality=62, speed=2, subsampling="4:4:4")
