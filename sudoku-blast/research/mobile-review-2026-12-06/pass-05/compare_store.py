#!/usr/bin/env python3
"""Compare a Google Play store screenshot to a source-sized local capture.

The official screenshot is not stored in Git. Download it from the URL in the
Pass 05 README and pass its path as argv[1].
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageStat

HERE = Path(__file__).resolve().parent
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('/tmp/sudoku-blast-store-notes.webp')
LOCAL = HERE / 'pencil-notes-axis-highlight-360x640-dpr3.png'
SOURCE_HASH = '75a6ed5a57877f1803ac3ad9c47af200f0e3739b012dfda2fb483bd3bc6c836f'

source = Image.open(SOURCE).convert('RGB')
local = Image.open(LOCAL).convert('RGB')
if source.size != (1080, 1920) or local.size != source.size:
    raise SystemExit(f'Expected matching 1080×1920 frames; source={source.size}, local={local.size}')

regions = {
    'full_frame': (0, 0, 1080, 1920),
    'board': (40, 340, 1040, 1350),
    'header_and_status': (0, 0, 1080, 340),
    'tools': (30, 1390, 1050, 1640),
    'number_pad': (0, 1640, 1080, 1850),
}
metrics = {}
for name, box in regions.items():
    diff = ImageChops.difference(source.crop(box), local.crop(box))
    metrics[name] = round(sum(ImageStat.Stat(diff).mean) / 3, 4)

metrics['interpretation'] = 'Raw RGB MAE per channel on a single official store still; not a game-wide similarity percentage.'
metrics['source_sha256_expected'] = SOURCE_HASH
metrics['source_size'] = list(source.size)
metrics['local_size'] = list(local.size)
metrics['board_geometry_css_px'] = {'source_estimate': {'x': 15, 'y': 116, 'width': 330, 'height': 330}, 'local_measured': {'x': 15, 'y': 116, 'width': 330, 'height': 330}}
metrics['selected_cell_pixels'] = {'source_rgb': list(source.getpixel((550, 840))), 'local_rgb': list(local.getpixel((550, 840)))}
(HERE / 'comparison.json').write_text(json.dumps(metrics, indent=2) + '\n')

# A review montage, not a copy of the store asset by itself.
preview_width = 540
preview_height = 960
left = source.resize((preview_width, preview_height), Image.Resampling.LANCZOS)
right = local.resize((preview_width, preview_height), Image.Resampling.LANCZOS)
montage = Image.new('RGB', (preview_width * 2, preview_height + 34), '#e9edf5')
montage.paste(left, (0, 34))
montage.paste(right, (preview_width, 34))
montage_draw = __import__('PIL.ImageDraw', fromlist=['ImageDraw']).Draw(montage)
montage_draw.text((12, 10), 'OFFICIAL GOOGLE PLAY · NOTES SCREEN', fill='#29354e')
montage_draw.text((preview_width + 12, 10), 'LOCAL · MASTER NOTES · MOBILE CHROME', fill='#29354e')
montage.save(HERE / 'source-local-comparison.png', optimize=True)
print(json.dumps(metrics, indent=2))
