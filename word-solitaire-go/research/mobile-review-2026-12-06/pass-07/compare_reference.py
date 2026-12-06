#!/usr/bin/env python3
"""Compare official toolbar and matched local game-action captures."""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops

HERE = Path(__file__).parent
APP = HERE.parents[2]
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('/tmp/wsg-pass07-source.jpg')
BEFORE = APP / 'research/mobile-review-2026-12-04/pass-06/after-word-390x844-dpr3.png'
AFTER = HERE / 'after-word-390x844-dpr3.png'
REGIONS = {
    'toolbar_and_badges': (10, 390, 211, 430),
    'toolbar_symbols': (12, 390, 210, 426),
}
ICON_CENTERS = [(32, 405), (72, 405), (112, 405), (152, 405), (191, 405)]


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def metrics(ref: Image.Image, candidate: Image.Image, box: tuple[int, int, int, int]) -> dict[str, float]:
    a = np.asarray(ref.crop(box), dtype=np.int16)
    b = np.asarray(candidate.crop(box), dtype=np.int16)
    delta = np.abs(a - b)
    return {
        'rgb_mae_0_255': round(float(delta.mean()), 4),
        'pixels_max_channel_delta_le_16': round(float((delta <= 16).all(axis=2).mean()), 6),
    }


source = Image.open(SOURCE).convert('RGB')
if source.size != (221, 480):
    raise SystemExit(f'Expected current Apple screenshot at 221x480, got {source.size}')
before_raw = Image.open(BEFORE).convert('RGB')
after_raw = Image.open(AFTER).convert('RGB')
before = before_raw.resize(source.size, Image.Resampling.LANCZOS)
after = after_raw.resize(source.size, Image.Resampling.LANCZOS)
icon_boxes = [(x - 5, y - 5, x + 6, y + 6) for x, y in ICON_CENTERS]
icon_before = Image.new('RGB', (len(icon_boxes) * 11, 11), (24, 24, 24))
icon_after = Image.new('RGB', (len(icon_boxes) * 11, 11), (24, 24, 24))
for index, box in enumerate(icon_boxes):
    icon_before.paste(before.crop(box), (index * 11, 0))
    icon_after.paste(after.crop(box), (index * 11, 0))
icon_source = Image.new('RGB', (len(icon_boxes) * 11, 11), (24, 24, 24))
for index, box in enumerate(icon_boxes):
    icon_source.paste(source.crop(box), (index * 11, 0))
icon_center_report = {
    'crop_boxes_xyxy': [list(box) for box in icon_boxes],
    'purpose': 'Centered 11x11 symbol cores, excluding most of the circular button rim and lower-right count/cost badge. Centers are estimated from the official 221x480 still.',
    'reference_vs_pass06': metrics(icon_source, icon_before, (0, 0, icon_source.width, icon_source.height)),
    'reference_vs_pass07': metrics(icon_source, icon_after, (0, 0, icon_source.width, icon_source.height)),
    'pass06_vs_pass07': metrics(icon_before, icon_after, (0, 0, icon_source.width, icon_source.height)),
    'per_control_rgb_mae_pass06_to_pass07': [
        {
            'control': name,
            'source_vs_pass06': metrics(source, before, box)['rgb_mae_0_255'],
            'source_vs_pass07': metrics(source, after, box)['rgb_mae_0_255'],
        }
        for name, box in zip(['undo', 'hint', 'circular-arrows', 'magnet', 'settings'], icon_boxes)
    ],
}

report = {
    'result': 'Narrow symbol-core improvement; larger toolbar crops are effectively unchanged, with magnet and gear cores regressing. Whole-game fidelity remains NOT PASSED.',
    'method': 'Pass 06 and Pass 07 local captures are the same deterministic post-word action at 390x844 CSS / DPR3 and were resized to 221x480 with Lanczos. The official still is a different scene, so reference-vs-local RGB values remain diagnostics, not a fidelity percentage. No registration or color correction.',
    'source': {
        'listing': 'https://apps.apple.com/us/app/word-solitaire-go/id6758197491',
        'url': 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/73/17/67/7317671a-3409-398f-eee7-1abf5ae293cb/WSG_game_1_1.jpg/320x480bb.jpg',
        'sha256': sha(SOURCE),
        'size_px': list(source.size),
        'observed_toolbar': ['undo arrow', 'bulb', 'circular arrows', 'magnet', 'gear'],
        'visible_progress_in_still': ['Sea life 4/5', 'Numbers 1/3', 'Flowers 0/5'],
        'limits': 'The still identifies visible symbols only. It does not establish exact button functions, action animation, sound, or gameplay state.'
    },
    'local': {
        'viewport_css': [390, 844],
        'device_scale_factor': 3,
        'comparison_px': [221, 480],
        'matched_action': 'Numbers group placed, Hundred placed (Numbers 1/3), Sea life group placed, Tide placed (Sea life 1/5); Undo is enabled in both captures.',
        'before_png': {'file': str(BEFORE.relative_to(APP)), 'sha256': sha(BEFORE)},
        'after_png': {'file': AFTER.name, 'sha256': sha(AFTER)},
        'change': 'Replace five text/emoji characters with inline SVGs resembling the five source symbols, enlarge their silhouettes, and shift the button row 1 CSS px right. Click handlers and game rules remain unchanged. Source-unknown local tool behavior is still unknown.'
    },
    'regions': {
        name: {
            'crop_xyxy': list(box),
            'reference_vs_pass06': metrics(source, before, box),
            'reference_vs_pass07': metrics(source, after, box),
            'pass06_vs_pass07': metrics(before, after, box),
        }
        for name, box in REGIONS.items()
    },
    'symbol_center_roi': icon_center_report,
    'interpretation': 'The 11x11 symbol-center ROI improves in aggregate, driven by undo, hint, and circular arrows. Magnet and gear cores regress, while the larger toolbar crop changes by only about 0.03 RGB levels and should be treated as effectively unchanged. This supports a narrow icon-silhouette match only; badge values, magnet/gear details, button rim, source/local progress mismatch, exact original vectors, functions, animation and audio remain unverified. This is not a toolbar-wide or whole-game fidelity pass.'
}
(HERE / 'comparison.json').write_text(json.dumps(report, indent=2) + '\n')

strip = Image.new('RGB', (source.width * 3, source.height), (24, 24, 24))
strip.paste(source, (0, 0))
strip.paste(after, (source.width, 0))
strip.paste(ImageChops.difference(source, after), (source.width * 2, 0))
strip.save(HERE / 'source-local-diff-strip.png')
toolbar = Image.new('RGB', (source.width * 3, 50), (24, 24, 24))
toolbar.paste(source.crop((0, 390, 221, 440)), (0, 0))
toolbar.paste(before.crop((0, 390, 221, 440)), (221, 0))
toolbar.paste(after.crop((0, 390, 221, 440)), (442, 0))
toolbar.save(HERE / 'toolbar-source-before-after.png')
icons = Image.new('RGB', (icon_source.width, 33), (24, 24, 24))
icons.paste(icon_source, (0, 0))
icons.paste(icon_before, (0, 11))
icons.paste(icon_after, (0, 22))
icons.save(HERE / 'icon-core-comparison.png')
print(json.dumps(report, indent=2))
