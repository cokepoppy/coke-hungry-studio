#!/usr/bin/env python3
"""Compare a source-cleaned Apple home viewport with matching local captures."""

from pathlib import Path
import hashlib
import json

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
SOURCE = Path('/tmp/sudoku-blast-apple-home-large-2026-12-08.jpg')
SOURCE_URL = 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/9f/31/a0/9f31a01e-d3dc-6d0b-22cc-0862cc33d7be/5.png/1200x1200bb.jpg'
EXPECTED_SOURCE_SHA256 = '884199e81cba12462570b43816e72a35365cd2672014f106bc2b78867c5c47f1'
SOURCE_VIEWPORT_BOX = (58, 230, 495, 1124)  # phone display, excluding the status bar, bezel and App Store headline
SIZE = (390, 800)
REGIONS = {
    'top-shortcuts': (260, 16, 390, 74),
    'game-cards': (0, 92, 390, 342),
    'identity-and-streak': (20, 356, 370, 500),
    'level-and-new-game': (0, 545, 390, 714),
    'bottom-navigation': (0, 722, 390, 800),
}


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def mae(a: Image.Image, b: Image.Image) -> float:
    aa = a.convert('RGB')
    bb = b.convert('RGB')
    if aa.size != bb.size:
        raise ValueError(f'Image sizes do not match: {aa.size} != {bb.size}')
    import numpy as np
    return float(np.abs(np.asarray(aa, dtype=np.int16) - np.asarray(bb, dtype=np.int16)).mean())


source_sha = sha256(SOURCE)
if source_sha != EXPECTED_SOURCE_SHA256:
    raise SystemExit(f'Apple screenshot SHA-256 changed: {source_sha}')
source = Image.open(SOURCE).convert('RGB').crop(SOURCE_VIEWPORT_BOX).resize(SIZE, Image.Resampling.LANCZOS)
source_path = HERE / 'source-home-crop-390x800.png'
source.save(source_path, optimize=True)
before_path = HERE / 'local-before-390x800.png'
after_path = HERE / 'local-after-390x800.png'
before = Image.open(before_path).convert('RGB')
after = Image.open(after_path).convert('RGB')

comparisons = {}
for label, local in [('before', before), ('after', after)]:
    comparisons[label] = {'full': {'rgb_mae': round(mae(source, local), 4)}}
    for name, box in REGIONS.items():
        comparisons[label][name] = {'rgb_mae': round(mae(source.crop(box), local.crop(box)), 4)}

sheet = Image.new('RGB', (SIZE[0] * 3, SIZE[1] + 32), '#fff')
draw = ImageDraw.Draw(sheet)
for index, (label, frame) in enumerate([('SOURCE', source), ('BEFORE', before), ('AFTER', after)]):
    x = index * SIZE[0]
    sheet.paste(frame, (x, 32))
    draw.text((x + 8, 9), label, fill='#27344f')
sheet.save(HERE / 'source-before-after-home.png', optimize=True)

result = {
    'method': 'Official App Store home screenshot crop resized to 390x800 and compared to local mobile-emulation screenshots; source marketing headline, phone bezel, status bar and iOS status icons are excluded. Raw RGB MAE is a pixel error diagnostic, not a similarity percentage.',
    'source': {'url': SOURCE_URL, 'file': SOURCE.name, 'sha256': source_sha, 'dimensions': [552, 1200], 'phoneScreenCrop': list(SOURCE_VIEWPORT_BOX), 'normalizedSize': list(SIZE)},
    'local': {
        'before': {'file': before_path.name, 'sha256': sha256(before_path)},
        'after': {'file': after_path.name, 'sha256': sha256(after_path)},
    },
    'regions': {name: list(box) for name, box in REGIONS.items()},
    'comparisons': comparisons,
    'sheet': {'file': 'source-before-after-home.png', 'sha256': sha256(HERE / 'source-before-after-home.png')},
}
(HERE / 'home-comparison.json').write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps(result, indent=2))
