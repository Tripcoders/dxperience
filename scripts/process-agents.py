#!/usr/bin/env python3
"""Process the raw agent renders into clean transparent sprite PNGs.

rembg (U2Net + alpha matting) cuts the character off whatever background
the generator produced; then we trim to the content bbox, keep a small
padding margin, and cap the long edge at 880px for web delivery.
"""
import os
from PIL import Image
from rembg import new_session, remove

RAW = "upload/agents-raw"
OUT = "public/media/agents"
os.makedirs(OUT, exist_ok=True)

SPRITES = ["atlas", "pixel", "forge", "probe", "echo"]
MAX_EDGE = 880
PAD_FRAC = 0.035  # margin around the content bbox, fraction of long edge

session = new_session("u2net")

for name in SPRITES:
    src = os.path.join(RAW, f"{name}.png")
    im = Image.open(src).convert("RGBA")

    cut = remove(
        im,
        session=session,
        alpha_matting=True,
        alpha_matting_foreground_threshold=240,
        alpha_matting_background_threshold=12,
        alpha_matting_erode_size=8,
    )

    # Trim to content bbox with padding
    alpha = cut.getchannel("A")
    bbox = alpha.getbbox()
    if bbox:
        pad = int(max(cut.size) * PAD_FRAC)
        l, t, r, b = bbox
        l, t = max(0, l - pad), max(0, t - pad)
        r, b = min(cut.width, r + pad), min(cut.height, b + pad)
        cut = cut.crop((l, t, r, b))

    # Cap resolution
    if max(cut.size) > MAX_EDGE:
        s = MAX_EDGE / max(cut.size)
        cut = cut.resize((round(cut.width * s), round(cut.height * s)), Image.LANCZOS)

    dst = os.path.join(OUT, f"{name}.png")
    cut.save(dst, optimize=True)
    px = cut.size
    opaque = sum(1 for a in cut.getchannel("A").getdata() if a > 200) / (px[0] * px[1])
    print(f"{name}: {px}, opaque={opaque:.2%}, {os.path.getsize(dst)//1024}KB")

print("SPRITES DONE")
