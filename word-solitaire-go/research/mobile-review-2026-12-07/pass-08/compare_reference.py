#!/usr/bin/env python3
"""Compare the current Apple gameplay still with the local stock tray and background."""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).parent
APP = HERE.parents[2]
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('/tmp/wsg-pass08/official-1.jpg')
SOURCE_URL = 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/73/17/67/7317671a-3409-398f-eee7-1abf5ae293cb/WSG_game_1_1.jpg/320x480bb.jpg'
LISTING = 'https://apps.apple.com/us/app/word-solitaire-go/id6758197491'
BEFORE_JSON = HERE / 'before/touch-replay-390x844-dpr3.json'
AFTER_JSON = HERE / 'after/touch-replay-390x844-dpr3.json'
BEFORE_IMAGE = HERE / 'before/opening-390x844-dpr3.png'
AFTER_IMAGE = HERE / 'after/three-card-waste-390x844-dpr3.png'


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def local_capture(path: Path, size: tuple[int, int]) -> np.ndarray:
    return np.asarray(Image.open(path).convert('RGB').resize(size, Image.Resampling.LANCZOS), dtype=np.int16)


def metrics(source: np.ndarray, local: np.ndarray, mask: np.ndarray) -> dict[str, float | int]:
    delta = np.abs(source[mask].astype(np.int16) - local[mask].astype(np.int16))
    per_pixel = delta.max(axis=1)
    return {
        'masked_source_pixels': int(mask.sum()),
        'rgb_mae_0_255': round(float(delta.mean()), 4),
        'pixel_rgb_channel_max_delta_le_16': round(float((per_pixel <= 16).mean()), 4),
    }


def read_state(path: Path, prefix: str) -> dict:
    data = json.loads(path.read_text())
    return next(action['state'] for action in data['actions'] if action['action'].startswith(prefix))


source_image = Image.open(SOURCE).convert('RGB')
if source_image.size != (221, 480):
    raise SystemExit(f'Expected the current Apple still at 221x480; got {source_image.size}')
source_pixels = np.asarray(source_image, dtype=np.int16)
before_pixels = local_capture(BEFORE_IMAGE, source_image.size)
after_pixels = local_capture(AFTER_IMAGE, source_image.size)
y, x = np.mgrid[0:480, 0:221]
# Eight-pixel side strips exclude HUD controls and the former full-width tray.
# No cards occupy the strips; the crop tracks the backdrop only.
background_mask = ((x < 10) | (x >= 211)) & (y < 450) & ~((y >= 28) & (y <= 67)) & ~((y >= 312) & (y <= 386))
background_before = metrics(source_pixels, before_pixels, background_mask)
background_after = metrics(source_pixels, after_pixels, background_mask)

before_state = read_state(BEFORE_JSON, 'fresh Level 1')
after_state = read_state(AFTER_JSON, 'draw three word cards')
after_touch = json.loads(AFTER_JSON.read_text())
after_360_path = HERE / 'after-360/touch-replay-360x640-dpr3.json'
after_360_touch = json.loads(after_360_path.read_text())
viewport_scale = [221 / 390, 480 / 844]
tray = after_state['bounds']['tray']
tray_box_after = [tray['x'] * viewport_scale[0], tray['y'] * viewport_scale[1], (tray['x'] + tray['width']) * viewport_scale[0], (tray['y'] + tray['height']) * viewport_scale[1]]
old_tray = before_state['bounds']['tray']
tray_box_before = [old_tray['x'] * viewport_scale[0], old_tray['y'] * viewport_scale[1], (old_tray['x'] + old_tray['width']) * viewport_scale[0], (old_tray['y'] + old_tray['height']) * viewport_scale[1]]
source_tray_box = [36, 313, 185, 385]  # estimated from the visible rounded outer rim
edge_error_before = float(np.mean(np.abs(np.asarray(tray_box_before) - np.asarray(source_tray_box))))
edge_error_after = float(np.mean(np.abs(np.asarray(tray_box_after) - np.asarray(source_tray_box))))

# Build a review strip from the same bottom-screen crop, without archiving the full Apple screenshot.
tray_crop = (20, 290, 200, 410)
scale = 3
panels = [
    ('APPLE STORE STILL', source_image.crop(tray_crop)),
    ('LOCAL BEFORE', Image.open(BEFORE_IMAGE).convert('RGB').resize(source_image.size, Image.Resampling.LANCZOS).crop(tray_crop)),
    ('LOCAL AFTER 3 DRAWS', Image.open(AFTER_IMAGE).convert('RGB').resize(source_image.size, Image.Resampling.LANCZOS).crop(tray_crop)),
]
panel_width, panel_height = 180 * scale, 120 * scale
strip = Image.new('RGB', (panel_width * len(panels), panel_height + 32), (15, 25, 40))
draw = ImageDraw.Draw(strip)
for index, (label, image) in enumerate(panels):
    draw.text((index * panel_width + 8, 8), label, fill=(244, 246, 249))
    strip.paste(image.resize((panel_width, panel_height), Image.Resampling.NEAREST), (index * panel_width, 32))
strip.save(HERE / 'tray-comparison.png')

report = {
    'result': 'The rounded stock tray, three-card waste fan and word-only stock now align with the current Apple gameplay still and listing instructions. This is a local UI/rule match only; whole-game fidelity remains NOT PASSED.',
    'source': {
        'listing': LISTING,
        'screenshot_url': SOURCE_URL,
        'sha256': sha(SOURCE),
        'size_px': list(source_image.size),
        'current_store_version': '1.3.1',
        'official_rule_description': 'The listing says group cards establish foundations first, then new word cards are drawn and placed into their matching sets.',
        'visible_state': {'moves': 15, 'stock_count': 3, 'foundations': ['Sea life 4/5', 'Numbers 1/3', 'Flowers 0/5'], 'waste_faces': 3},
        'tray_bounds_px_estimated_from_rounded_rim_xyxy': source_tray_box,
        'limitations': 'Store still has no exact matching Level 1 deal, hidden-card map, action timing or sound. The local board state differs; card order remains unverified.'
    },
    'local': {
        'viewport_css': [390, 844],
        'device_scale_factor': 3,
        'comparison_px': [221, 480],
        'before': {'file': str(BEFORE_IMAGE.relative_to(APP)), 'sha256': sha(BEFORE_IMAGE), 'state': 'fresh local Level 1, empty waste'},
        'after': {'file': str(AFTER_IMAGE.relative_to(APP)), 'sha256': sha(AFTER_IMAGE), 'state': 'three stock taps; stock 6→3; three latest waste cards rendered with only the latest selectable'},
        'rule_change': 'All group cards are kept in the tableau; the stock contains word cards only, matching the store description sequence. Exact deal order remains unknown.',
        'tray_bounds_css': tray,
        'tray_bounds_px_scaled_xyxy': [round(value, 2) for value in tray_box_after],
        'stock_bounds_css': after_state['bounds']['stock'],
        'waste_bounds_css': after_state['bounds']['waste'],
        'waste_fan': after_state['wasteFan'],
        'tray_to_toolbar_clearance_css': next(action['trayGapToToolbar'] for action in after_touch['actions'] if action['action'].startswith('draw three word cards')),
        'service_worker_shell': 'word-solitaire-go-shell-v10'
    },
    'measurements': {
        'tray_outer_edge_mean_abs_error_px': {'before': round(edge_error_before, 3), 'after': round(edge_error_after, 3), 'interpretation': 'Approximate source rim bounds; geometry diagnostic, not image similarity.'},
        'source_backdrop_side_roi': {'mask': 'x<10 or x>=211; y<450; omit y=28..67 HUD and y=312..386 tray band', 'before': background_before, 'after': background_after},
    },
    'touch_and_runtime': {
        '390x844': {'wrong_category_drop': 'moves 26→26; no foundation opened', 'correct_group_then_word': 'moves 26→25→24; progress Sea life 1/5', 'stock_after_three_taps': after_state['stock'], 'waste_cards_after_three_taps': len(after_state['wasteFan']), 'word_only_stock_draws_checked': next(action['drawsChecked'] for action in after_touch['actions'] if action['action'].startswith('drain the remaining stock')), 'runtime_errors': after_touch['runtimeErrors']},
        '360x640': {'same_touch_path': True, 'word_only_stock_draws_checked': next(action['drawsChecked'] for action in after_360_touch['actions'] if action['action'].startswith('drain the remaining stock')), 'tray_to_toolbar_clearance_css': next(action['trayGapToToolbar'] for action in after_360_touch['actions'] if action['action'].startswith('draw three word cards')), 'runtime_errors': after_360_touch['runtimeErrors']},
        'audio': 'No attributable clean source soundtrack or isolated effects were available; no audio comparison is claimed.'
    }
}
(HERE / 'comparison.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps(report, indent=2))
