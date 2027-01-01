"""Prepares Ponneeswaran's own coin photos for the website.

Name each photo with the coin's ID (the last column of coin-list.xlsx) and its side:

    53867952-front.jpg    53867952-back.jpg        (front = obverse, back = reverse)

Then run, from anywhere:

    pip install pillow pillow-heif numpy opencv-python
    python scripts/coin-photos.py "C:\\Users\\me\\Pictures\\coins"

Each photo is cropped to the coin (or banknote), resized, and saved as WebP in public/coin-photos/.
Location and camera details are not copied. The site uses these instead of Numista's photos.
Only use photos you took yourself. Plain, evenly lit backgrounds that contrast with the coin work best.
"""
import argparse
import json
import re
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps

try:  # iPhone HEIC photos
    from pillow_heif import register_heif_opener
    register_heif_opener()
except ImportError:
    pass

ROOT = Path(__file__).resolve().parent.parent
NAME = re.compile(r"^(\d+)-(front|back)$", re.I)
TYPES = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"}
LARGE, SMALL = 640, 240


def find_subject(img):
    """Box (x, y, w, h) and enclosing circle (cx, cy, r) of the thing on the background, or None."""
    scale = 800 / max(img.size)
    small = img.resize((max(1, round(img.width * scale)), max(1, round(img.height * scale))))
    lab = cv2.cvtColor(np.asarray(small), cv2.COLOR_RGB2LAB).astype(np.float32)
    edge = max(4, min(small.size) // 40)
    border = np.concatenate([lab[:edge].reshape(-1, 3), lab[-edge:].reshape(-1, 3),
                             lab[:, :edge].reshape(-1, 3), lab[:, -edge:].reshape(-1, 3)])
    distance = np.linalg.norm(lab - np.median(border, axis=0), axis=2)
    distance = cv2.GaussianBlur(np.clip(distance, 0, 255).astype(np.uint8), (7, 7), 0)
    level, mask = cv2.threshold(distance, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    if level < 8:
        return None
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    shapes, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    if not shapes:
        return None
    shape = max(shapes, key=cv2.contourArea)
    if cv2.contourArea(shape) < 0.02 * small.width * small.height:
        return None
    box = [v / scale for v in cv2.boundingRect(shape)]
    (cx, cy), r = cv2.minEnclosingCircle(shape)
    return box, (cx / scale, cy / scale, r / scale)


def crop(img, note):
    found = find_subject(img)
    if not found:
        side = min(img.size)
        return (img if note else ImageOps.fit(img, (side, side))), False
    (x, y, w, h), (cx, cy, r) = found
    area = (x, y, x + w, y + h) if note else (cx - r, cy - r, cx + r, cy + r)
    inside = area[0] >= -2 and area[1] >= -2 and area[2] <= img.width + 2 and area[3] <= img.height + 2
    area = (max(0, area[0]), max(0, area[1]), min(img.width, area[2]), min(img.height, area[3]))
    out = img.crop(tuple(round(v) for v in area))
    if not note:
        out = ImageOps.fit(out, (min(out.size),) * 2)
    return out, inside


def main():
    p = argparse.ArgumentParser(description="Crop, resize and name your own coin photos for the website.")
    p.add_argument("folder", type=Path, help="folder with photos named <coin ID>-front / <coin ID>-back")
    p.add_argument("--out", type=Path, default=ROOT / "public" / "coin-photos")
    args = p.parse_args()
    if not args.folder.is_dir():
        sys.exit(f"Folder not found: {args.folder}")
    coins = {c["id"]: c for c in json.loads((ROOT / "data" / "coins.json").read_text(encoding="utf-8"))["coins"]}
    args.out.mkdir(parents=True, exist_ok=True)

    done = problems = 0
    for f in sorted(args.folder.iterdir()):
        if f.suffix.lower() not in TYPES:
            continue
        m = NAME.match(f.stem)
        coin = coins.get(int(m[1])) if m else None
        if not coin:
            print(f"SKIPPED  {f.name}: " + ("no coin has this ID" if m else "name it like 53867952-front.jpg"))
            problems += 1
            continue
        try:
            img = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
        except OSError as err:
            print(f"SKIPPED  {f.name}: can't open it ({err})")
            problems += 1
            continue
        picture, sure = crop(img, coin.get("category") == "banknote")
        base = f"{coin['id']}-{m[2].lower()}"
        for size, name in ((LARGE, f"{base}.webp"), (SMALL, f"{base}-small.webp")):
            copy = picture.copy()
            copy.thumbnail((size, size), Image.LANCZOS)
            copy.save(args.out / name, "WEBP", quality=82, method=6)  # no EXIF, so no location
        print(f"{'OK      ' if sure else 'CHECK   '} {f.name}: {coin['title']}, {coin['issuer']}"
              + ("" if sure else " (couldn't find the whole coin; look at the result)"))
        done += 1
        problems += not sure
    print(f"\n{done} photos saved in {args.out}. {problems} need a look.")


if __name__ == "__main__":
    main()
