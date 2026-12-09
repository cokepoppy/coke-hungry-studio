#!/usr/bin/env python3
"""Compare source-timed early Nut Sort frames with 392x854 local touch captures."""
import json
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat

ROOT = Path(__file__).resolve().parent
L12_SOURCE = ROOT / 'source-frames'
L3_SOURCE = ROOT / 'source-frames'
LOCAL = ROOT

PAIRS = {
    'l12': [
        ('Opening + rule tip (11.0 s)', '../pass-19/source-frames/l12-opening-11.0.png', 'pass24-level1-392x854-online-frame-opening.png', 'opening'),
        ('Clear onset (18.1 s / +0 ms)', 'l12-clear-onset-18.1.png', 'pass24-level1-392x854-online-frame-clear-onset-000ms.png', 'clear'),
        ('Score +4 (18.3 s / +200 ms)', 'l12-clear-score-18.3.png', 'pass24-level1-392x854-online-frame-clear-score-200ms.png', 'clear'),
        ('Green ribbon begins (18.5 s / +400 ms)', 'l12-clear-ribbon-18.5.png', 'pass24-level1-392x854-online-frame-clear-ribbon-400ms.png', 'clear'),
        ('Wordmark expanded (19.0 s / +900 ms)', 'l12-clear-expanded-19.0.png', 'pass24-level1-392x854-online-frame-clear-expanded-900ms.png', 'clear'),
        ('Settled ribbon (19.4 s / +1300 ms)', 'l12-clear-settled-19.4.png', 'pass24-level1-392x854-online-frame-clear-settled-1300ms.png', 'clear'),
        ('Effects continue (20.2 s / +2100 ms)', 'l12-clear-effects-20.2.png', 'pass24-level1-392x854-online-frame-clear-effects-2100ms.png', 'clear'),
        ('Result reveal (20.6 s / +2500 ms)', 'l12-result-reveal-20.6.png', 'pass24-level1-392x854-online-frame-result-reveal.png', 'result'),
    ],
    'l3': [
        ('Opening (37.0 s)', '../pass-19/source-frames/l3-opening-37.0.png', 'pass24-level3-392x854-online-frame-opening.png', 'opening'),
        ('Clear onset (41.0 s / +0 ms)', 'l3-clear-score-8-41.0.png', 'pass24-level3-392x854-online-frame-clear-onset-000ms.png', 'clear'),
        ('Score +4 (41.2 s / +200 ms)', 'l3-clear-score-12-41.2.png', 'pass24-level3-392x854-online-frame-clear-score-200ms.png', 'clear'),
        ('Green ribbon begins (41.4 s / +400 ms)', 'l3-clear-ribbon-41.4.png', 'pass24-level3-392x854-online-frame-clear-ribbon-400ms.png', 'clear'),
        ('Wordmark expanded (42.0 s / +900 ms)', 'l3-clear-expanded-42.0.png', 'pass24-level3-392x854-online-frame-clear-expanded-900ms.png', 'clear'),
        ('Settled + flash (42.4 s / +1300 ms)', 'l3-clear-settled-42.4.png', 'pass24-level3-392x854-online-frame-clear-settled-1300ms.png', 'clear'),
        ('Effects continue (43.0 s / +2100 ms)', 'l3-clear-effects-43.0.png', 'pass24-level3-392x854-online-frame-clear-effects-2100ms.png', 'clear'),
        ('Result reveal (43.5 s / +2500 ms)', 'l3-result-reveal-43.5.png', 'pass24-level3-392x854-online-frame-result-reveal.png', 'result'),
    ],
}

def mae(left, right):
    return round(sum(ImageStat.Stat(ImageChops.difference(left, right)).mean) / 3, 3)

font = ImageFont.load_default()
header, gutter = 28, 8
diagnostics = []
for level, pairs in PAIRS.items():
    canvas = Image.new('RGB', (392 * 2 + gutter * 3, len(pairs) * (854 + header)), '#151629')
    draw = ImageDraw.Draw(canvas)
    for index, (label, source_name, local_name, kind) in enumerate(pairs):
        source_root = ROOT.parent / 'pass-19' / 'source-frames' if source_name.startswith('../') else ROOT.parent / 'pass-23' / 'source-frames'
        source = Image.open(source_root / Path(source_name).name).convert('RGB')
        local = Image.open(LOCAL / local_name).convert('RGB')
        if source.size != (392, 854) or local.size != source.size:
            raise ValueError(f'Expected matched 392x854 images for {label}: {source.size}, {local.size}')
        full = mae(source, local)
        row_y = index * (854 + header)
        draw.text((gutter, row_y + 7), f'{label} | left source | right local | full RGB MAE {full}', font=font, fill='#fff')
        canvas.paste(source, (gutter, row_y + header))
        canvas.paste(local, (392 + gutter * 2, row_y + header))
        item = {
            'level': level,
            'state': label,
            'source': f'source-frames/{Path(source_name).name}' if not source_name.startswith('../') else source_name[3:],
            'local': local_name,
            'dimensions': [392, 854],
            'fullFrameRGBMAE': full,
            'interpretation': 'Localized RGB image-distance diagnostic, not a fidelity percentage.',
        }
        if kind in ('clear', 'opening'):
            board = (60, 270, 340, 540)
            hud = (110, 70, 280, 175)
            item['boardRegionRGBMAE'] = mae(source.crop(board), local.crop(board))
            item['boardRegion'] = list(board)
            item['scoreAndTitleRegionRGBMAE'] = mae(source.crop(hud), local.crop(hud))
            item['scoreAndTitleRegion'] = list(hud)
        if kind == 'opening' and level == 'l12':
            tip = (18, 520, 374, 670)
            item['tutorialRegionRGBMAE'] = mae(source.crop(tip), local.crop(tip))
            item['tutorialRegion'] = list(tip)
        if kind == 'clear':
            banner = (0, 330, 392, 505)
            item['clearBannerRegionRGBMAE'] = mae(source.crop(banner), local.crop(banner))
            item['clearBannerRegion'] = list(banner)
        diagnostics.append(item)
    canvas.save(ROOT / f'pass24-{level}-source-local-comparison.png', optimize=True)
(ROOT / 'pass24-image-diagnostics.json').write_text(json.dumps(diagnostics, indent=2) + '\n')
