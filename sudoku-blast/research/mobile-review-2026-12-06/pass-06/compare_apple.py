#!/usr/bin/env python3
"""Compare only app-view ROIs from official Apple store promo screenshots."""
import hashlib
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageStat

HERE = Path(__file__).resolve().parent
SOURCE_BOARD = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('/tmp/sudoku-blast-apple-6-large.jpg')
SOURCE_HEADER = Path(sys.argv[2]) if len(sys.argv) > 2 else Path('/tmp/sudoku-blast-apple-1-large.jpg')
LOCAL_PATH = HERE / 'apple-shot6-matched-board-360x790-dpr3.png'
REPLAY = json.loads((HERE / 'touch-replay.json').read_text())
LOCAL = Image.open(LOCAL_PATH).convert('RGB')
BOARD = Image.open(SOURCE_BOARD).convert('RGB')
HEADER = Image.open(SOURCE_HEADER).convert('RGB')
if BOARD.size != (552, 1200) or HEADER.size != (552, 1200):
    raise SystemExit(f'Expected 552×1200 Apple CDN assets; got board={BOARD.size}, header={HEADER.size}')
if LOCAL.size != (1080, 2370):
    raise SystemExit(f'Expected 1080×2370 local DPR3 capture; got {LOCAL.size}')

def crop_dom(rect):
    dpr = REPLAY['viewport']['dpr']
    bounds = tuple(round(value * dpr) for value in (rect['x'], rect['y'], rect['x'] + rect['width'], rect['y'] + rect['height']))
    return LOCAL.crop(bounds)

def mae(a, b):
    b = b.resize(a.size, Image.Resampling.LANCZOS)
    diff = ImageChops.difference(a, b)
    return round(sum(ImageStat.Stat(diff).mean) / 3, 4)

regions = [
    {
        'name': 'board', 'source': BOARD, 'source_box': (70, 388, 485, 802),
        'local': crop_dom(REPLAY['before']['boardWrap']),
        'local_css': REPLAY['before']['boardWrap'],
        'note': 'Screenshot 6 exact clue layout and selected 3; promotional phone frame excluded.',
    },
    {
        'name': 'tools', 'source': BOARD, 'source_box': (68, 807, 486, 879),
        'local': crop_dom(REPLAY['before']['tools']),
        'local_css': REPLAY['before']['tools'],
        'note': 'Screenshot 6 tool row; app crop only.',
    },
    {
        'name': 'number_pad', 'source': BOARD, 'source_box': (67, 887, 486, 974),
        'local': crop_dom(REPLAY['before']['numberPad']),
        'local_css': REPLAY['before']['numberPad'],
        'note': 'Screenshot 6 keypad with the same 41-given puzzle and per-number remaining counts.',
    },
    {
        'name': 'header', 'source': HEADER, 'source_box': (70, 254, 484, 309),
        'local': crop_dom(REPLAY['before']['header']),
        'local_css': REPLAY['before']['header'],
        'note': 'Screenshot 1 top controls and 00:13 timer; marketing title, phone frame, and OS status excluded.',
    },
    {
        'name': 'status', 'source': HEADER, 'source_box': (62, 310, 492, 343),
        'local': crop_dom(REPLAY['before']['status']),
        'local_css': REPLAY['before']['status'],
        'note': 'Screenshot 1 Master, star 0, and 3/3 lives; marketing board overlay begins below this crop.',
    },
]

report = {
    'interpretation': 'Raw RGB MAE per channel after resizing each local app crop to its official-source ROI; a screen-region error diagnostic, not a fidelity percentage.',
    'source': {
        'listing': REPLAY['source']['listing'],
        'version': REPLAY['source']['version'],
        'board_asset_sha256': hashlib.sha256(SOURCE_BOARD.read_bytes()).hexdigest(),
        'header_asset_sha256': hashlib.sha256(SOURCE_HEADER.read_bytes()).hexdigest(),
        'assets': 'Apple CDN 1200x1200bb JPEG variants, delivered at 552×1200; full image includes promotional title and phone mock-up.',
    },
    'local': {'size': list(LOCAL.size), 'viewport': REPLAY['viewport'], 'sha256': hashlib.sha256(LOCAL_PATH.read_bytes()).hexdigest()},
    'regions': [],
}

montage_regions = []
for item in regions:
    source_crop = item['source'].crop(item['source_box']).convert('RGB')
    local_crop = item['local'].resize(source_crop.size, Image.Resampling.LANCZOS)
    report['regions'].append({
        'name': item['name'], 'source_box_pixels': list(item['source_box']),
        'local_dom_box_css_px': item['local_css'], 'source_roi_size': list(source_crop.size),
        'local_roi_before_resize': list(item['local'].size), 'rgb_mae_0_to_255': mae(source_crop, item['local']),
        'note': item['note'],
    })
    montage_regions.append((item['name'], source_crop, local_crop))

(HERE / 'comparison.json').write_text(json.dumps(report, indent=2) + '\n')

pad = 24
label_height = 28
row_heights = [max(source.size[1], local.size[1]) + label_height for _, source, local in montage_regions]
width = max(source.size[0] + local.size[0] for _, source, local in montage_regions)
height = sum(row_heights) + pad * (len(montage_regions) + 1)
montage = Image.new('RGB', (width + pad * 3, height), '#edf0f6')
draw = ImageDraw.Draw(montage)
y = pad
for name, source, local in montage_regions:
    draw.text((pad, y), f'{name} · official source', fill='#26314b')
    draw.text((pad + source.width + pad, y), f'{name} · local recreation', fill='#26314b')
    y += label_height
    montage.paste(source, (pad, y))
    montage.paste(local, (pad + source.width + pad, y))
    y += max(source.height, local.height) + pad
montage.save(HERE / 'source-local-roi-comparison.jpg', quality=88, optimize=True)
print(json.dumps(report, indent=2))
