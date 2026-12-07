#!/usr/bin/env python3
"""Recompute the matched Level 4 source/local screenshot diagnostics."""
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SOURCE = ROOT / 'nut-sort-go/research/mobile-review-2026-12-04/pass-05/source-frames/opening-46.3-pts-1384000.png'
BASELINE = ROOT / 'nut-sort-go/research/mobile-review-2026-12-06/pass-08/pass08-level4-opening-local-392x854.png'
CURRENT = HERE / 'pass09-level4-opening-local-392x854.png'
REGIONS = {
    'restart_button': (12, 38, 68, 94),
    'restart_icon': (20, 46, 61, 87),
    'top_hud': (10, 38, 382, 160),
    'full_frame': (0, 0, 392, 854),
}

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def mae(reference, candidate, box):
    x0, y0, x1, y1 = box
    return round(float(np.abs(reference[y0:y1, x0:x1] - candidate[y0:y1, x0:x1]).mean()), 4)

paths = [SOURCE, BASELINE, CURRENT]
images = [np.asarray(Image.open(path).convert('RGB'), dtype=np.int16) for path in paths]
assert all(image.shape == (854, 392, 3) for image in images)
source, baseline, current = images
result = {
    'source': {
        'file': str(SOURCE.relative_to(ROOT)), 'sha256': digest(SOURCE),
        'video': 'https://www.youtube.com/watch?v=IMDGCcRem4s',
        'video_sha256': '31b8e31b5959a0096927fd99e47e4c1c61464f28909e470625652c67ef826fb0',
        'time_seconds': 46.3, 'pts': 1384000, 'timescale': 29909, 'size': [392, 854],
    },
    'pass08': {'file': str(BASELINE.relative_to(ROOT)), 'sha256': digest(BASELINE)},
    'pass09': {'file': str(CURRENT.relative_to(ROOT)), 'sha256': digest(CURRENT)},
    'method': 'Raw RGB mean absolute error at native 392x854. No scaling, registration or color correction. These ROI diagnostics are not similarity percentages.',
    'regions': {},
}
for name, box in REGIONS.items():
    result['regions'][name] = {
        'crop_xyxy': list(box),
        'pass08_mae_0_255': mae(source, baseline, box),
        'pass09_mae_0_255': mae(source, current, box),
    }
(HERE / 'comparison.json').write_text(json.dumps(result, indent=2) + '\n')

labels = ['Source 46.3 s / PTS 1384000', 'Pass 08 local', 'Pass 09 local']
full = Image.new('RGB', (3 * 196 + 32, 451), 'white')
draw = ImageDraw.Draw(full)
for index, (path, label) in enumerate(zip(paths, labels)):
    x = 8 + index * 204
    draw.text((x, 5), label, fill='black')
    full.paste(Image.open(path).convert('RGB').resize((196, 427)), (x, 24))
icons = Image.new('RGB', (3 * 168 + 32, 200), 'white')
draw = ImageDraw.Draw(icons)
for index, (path, label) in enumerate(zip(paths, labels)):
    x = 8 + index * 168
    draw.text((x, 3), label, fill='black')
    draw_crop = Image.open(path).convert('RGB').crop(REGIONS['restart_button']).resize((168, 168))
    icons.paste(draw_crop, (x, 24))
canvas = Image.new('RGB', (max(full.width, icons.width), full.height + icons.height), (236, 238, 242))
canvas.paste(full, (0, 0))
canvas.paste(icons, (0, full.height))
canvas.save(HERE / 'comparison.png')
print(json.dumps(result['regions'], indent=2))
