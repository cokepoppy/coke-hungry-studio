#!/usr/bin/env python3
"""Extract the nine trophy renders from the official App Store gallery image."""
from colorsys import rgb_to_hsv
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SOURCE = ROOT / "research/mobile-review-2026-12-06/pass-08/source/store-screenshot-05-original.png"
DEST = ROOT / "assets/trophies"

# Bounds include the trophy and its foot, while excluding the shared shelves.
BOUNDS = [
    (83, 405, 430, 888), (495, 342, 816, 888), (911, 326, 1227, 888),
    (115, 1000, 420, 1585), (508, 986, 819, 1585), (910, 1000, 1228, 1585),
    (98, 1700, 421, 2294), (506, 1691, 822, 2294), (910, 1690, 1230, 2294),
]
SHELF_TOPS = (830, 1510, 2180)

DEST.mkdir(parents=True, exist_ok=True)
image = Image.open(SOURCE).convert("RGBA")
for index, bounds in enumerate(BOUNDS, 1):
    crop = image.crop(bounds)
    pixels = crop.load()
    shelf_top = SHELF_TOPS[(index - 1) // 3]
    for y in range(crop.height):
        for x in range(crop.width):
            red, green, blue, alpha = pixels[x, y]
            hue, saturation, _ = rgb_to_hsv(red / 255, green / 255, blue / 255)
            # The source background is blue/cyan. Gold, wood, and dark trophy
            # details have different hues and remain intact.
            blue_background = (
                blue > 145 and blue >= green >= red
            ) or (
                0.46 <= hue <= 0.73 and saturation > 0.08 and blue > 175
            )
            if blue_background:
                pixels[x, y] = (red, green, blue, 0)
            elif bounds[1] + y >= shelf_top and red > green > blue and green < 205 and blue > 65:
                # Remove the shared wood shelf behind each model while keeping
                # its dark pedestal and the bright gold foot.
                pixels[x, y] = (red, green, blue, 0)
    crop.save(DEST / f"trophy-{index:02}.webp", format="WEBP", quality=94, method=6)
