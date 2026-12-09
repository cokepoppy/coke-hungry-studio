#!/usr/bin/env python3
"""Compare the Level 3 settled clear frame with its source-video checkpoint."""
import json
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat

ROOT = Path(__file__).resolve().parent
source_path = ROOT.parent / 'pass-23/source-frames/l3-clear-settled-42.4.png'
local_path = ROOT / 'pass28-level3-392x854-online-frame-clear-settled-1300ms.png'
source = Image.open(source_path).convert('RGB')
local = Image.open(local_path).convert('RGB')
if source.size != (392, 854) or local.size != source.size:
    raise ValueError(f'Expected matched 392x854 frames, got {source.size} and {local.size}')

def mae(left, right):
    return round(sum(ImageStat.Stat(ImageChops.difference(left, right)).mean) / 3, 3)

regions = {
    'fullFrame': (0, 0, 392, 854),
    'banner': (0, 350, 392, 435),
    'board': (60, 270, 340, 540),
    'ring': (190, 180, 392, 410),
}
diagnostics = {
    'source': 'pass-23/source-frames/l3-clear-settled-42.4.png',
    'local': local_path.name,
    'dimensions': [392, 854],
    'captureMethod': 'Page.captureScreenshot; request 1300 ms, completion offset +111.3 ms',
    'regions': {
        name: {
            'bounds': list(bounds),
            'rgbMAE': mae(source.crop(bounds), local.crop(bounds)),
        }
        for name, bounds in regions.items()
    },
    'interpretation': 'RGB distance is a frame diagnostic, not a fidelity percentage. The screenshot is approximately 111 ms after the requested source checkpoint.',
}
(ROOT / 'pass28-image-diagnostics.json').write_text(json.dumps(diagnostics, indent=2) + '\n')

header, gutter = 30, 8
comparison = Image.new('RGB', (392 * 2 + gutter * 3, 854 + header), '#151629')
draw = ImageDraw.Draw(comparison)
font = ImageFont.load_default()
draw.text((gutter, 7), f'Source 42.4s | Local request +1300 ms | full RGB MAE {diagnostics["regions"]["fullFrame"]["rgbMAE"]}', font=font, fill='white')
comparison.paste(source, (gutter, header))
comparison.paste(local, (392 + gutter * 2, header))
comparison.save(ROOT / 'pass28-source-local-comparison.png', optimize=True)
