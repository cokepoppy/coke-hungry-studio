#!/usr/bin/env python3
"""Compare Level 2 source frames with same-size mobile Chrome captures."""
from __future__ import annotations
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = Path(__file__).resolve().parent
FILES = {
    'openingSource': 'source-level2-06s-290x640.png',
    'openingBefore': 'level2-opening-before-290x640.png',
    'openingAfter': 'level2-opening-after-290x640.png',
    'exitSource': 'source-level2-07s-290x640.png',
    'exitBefore': 'level2-exit-200ms-before-290x640.png',
    'exitAfter': 'level2-exit-200ms-after-290x640.png',
    'clearedSource': 'source-level2-08s-290x640.png',
    'clearedAfter': 'level2-after-first-exit-after-290x640.png',
}
images = {key: Image.open(HERE / name).convert('RGB') for key, name in FILES.items()}
if any(image.size != (290, 640) for image in images.values()):
    raise SystemExit('Every comparison frame must be 290x640.')

def sha(file: Path) -> str:
    return hashlib.sha256(file.read_bytes()).hexdigest()

def stats(a: Image.Image, b: Image.Image, crop: tuple[int, int, int, int] | None = None) -> dict:
    aa, bb = np.asarray(a), np.asarray(b)
    if crop:
        x1, y1, x2, y2 = crop
        aa, bb = aa[y1:y2, x1:x2], bb[y1:y2, x1:x2]
    diff = np.abs(aa.astype(np.int16) - bb.astype(np.int16))
    return {
        'rgbMeanAbsoluteError': round(float(diff.mean()), 4),
        'pixelsWithin16MaxChannelPct': round(float((diff.max(axis=2) <= 16).mean() * 100), 2),
        'pixelsWithin32MaxChannelPct': round(float((diff.max(axis=2) <= 32).mean() * 100), 2),
        'regionPx': [aa.shape[1], aa.shape[0]],
    }

def orange_box(image: Image.Image, crop=(142, 90, 165, 360)) -> dict:
    arr = np.asarray(image).astype(np.int16)
    x1, y1, x2, y2 = crop
    a = arr[y1:y2, x1:x2]
    mask = (a[:, :, 0] > 170) & (a[:, :, 1] > 65) & (a[:, :, 1] < 185) & (a[:, :, 2] < 85) & ((a[:, :, 0] - a[:, :, 1]) > 45)
    ys, xs = np.where(mask)
    if not len(xs):
        return {'count': 0, 'bbox': None, 'medianRgb': None}
    px = a[mask]
    return {
        'count': int(len(xs)),
        'bbox': [int(xs.min() + x1), int(ys.min() + y1), int(xs.max() + x1 + 1), int(ys.max() + y1 + 1)],
        'medianRgb': [int(v) for v in np.median(px, axis=0)],
    }

pairs = {
    'level2Opening': ('openingSource', 'openingBefore', 'openingAfter', (74, 245, 218, 425)),
    'level2FirstExitAtSource7s': ('exitSource', 'exitBefore', 'exitAfter', (142, 90, 165, 360)),
    'level2AfterFirstExitAtSource8s': ('clearedSource', None, 'clearedAfter', (74, 245, 218, 425)),
}
report = {
    'viewportPx': [290, 640],
    'metricsAre': 'raw still-frame pixel diagnostics; not an overall game similarity score',
    'files': {key: {'file': name, 'sha256': sha(HERE / name)} for key, name in FILES.items()},
    'pairs': {},
    'orangeExitTrailRoi': {'roiPx': [142, 90, 165, 360], **{key: orange_box(images[key]) for key in ['exitSource', 'exitBefore', 'exitAfter']}},
}
for name, (source_key, before_key, after_key, crop) in pairs.items():
    source = images[source_key]
    row = {'source': source_key, 'after': after_key, 'crop': list(crop), 'fullScreenAfter': stats(source, images[after_key]), 'boardOrTrailAfter': stats(source, images[after_key], crop)}
    if before_key:
        row['before'] = before_key
        row['fullScreenBefore'] = stats(source, images[before_key])
        row['boardOrTrailBefore'] = stats(source, images[before_key], crop)
    report['pairs'][name] = row
(HERE / 'pixel-comparison.json').write_text(json.dumps(report, indent=2) + '\n')

font = ImageFont.load_default()
rows = [
    ('Level 2 opening · source 6s vs local before/after', ['openingSource', 'openingBefore', 'openingAfter'], ['Source · 6.000s / PTS 92160', 'Local · before', 'Local · after']),
    ('First exit · source 7s vs local before/after', ['exitSource', 'exitBefore', 'exitAfter'], ['Source · 7.000s / PTS 107520', 'Local · 261ms after touch', 'Local · 261ms after touch']),
    ('After first exit · source 8s vs local settled', ['clearedSource', 'clearedAfter'], ['Source · 8.000s / PTS 122880', 'Local · 842ms after touch']),
]
canvas = Image.new('RGB', (290 * 3, len(rows) * 640 + 50), 'white')
draw = ImageDraw.Draw(canvas)
y = 0
for title, keys, labels in rows:
    draw.text((6, y + 3), title, fill='black', font=font)
    y += 20
    for col, (key, label) in enumerate(zip(keys, labels)):
        draw.text((col * 290 + 6, y + 3), label, fill='black', font=font)
        canvas.paste(images[key], (col * 290, y + 18))
    y += 658
canvas.crop((0, 0, 870, y)).save(HERE / 'source-local-comparison.png')
print(json.dumps({'output': 'pixel-comparison.json', 'comparisonSheet': 'source-local-comparison.png', 'pairs': report['pairs'], 'orangeExitTrailRoi': report['orangeExitTrailRoi']}, indent=2))
