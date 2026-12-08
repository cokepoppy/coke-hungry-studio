import json
import statistics
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SOURCE = ROOT / 'block-blast/research/local-review-2026-12-07/pass-13/source-green-board/frame-00029-req-029.966657-pts-459776.png'
BASELINE = ROOT / 'block-blast/research/local-review-2026-12-07/pass-13/pass13-green-opening-390x693.png'
REVISED = HERE / 'pass14-red-tune-opening-390x693.png'
TRACE = json.loads((HERE / 'pass14-red-tune-touch-replay.json').read_text())
BOARD_RECT = TRACE['opening']['boardRect']
SOURCE_CROP = (38, 334, 683, 979)
CELLS = [(5, 0), (6, 0), (6, 1), (7, 0), (7, 1)]  # (5,1) is covered by the local Combo callout.

source = Image.open(SOURCE).convert('RGB')
baseline = Image.open(BASELINE).convert('RGB')
revised = Image.open(REVISED).convert('RGB')
sx, sy, sx1, sy1 = SOURCE_CROP
lx, ly = BOARD_RECT['x'], BOARD_RECT['y']
lw, lh = BOARD_RECT['width'], BOARD_RECT['height']
sw, sh = sx1 - sx, sy1 - sy

def med_rgb(image, cx, cy, radius=5):
    pixels = [image.getpixel((x, y)) for y in range(round(cy)-radius, round(cy)+radius+1)
              for x in range(round(cx)-radius, round(cx)+radius+1)]
    return [round(statistics.median(pixel[i] for pixel in pixels)) for i in range(3)]

def cell_crop(image, x, y, width, height, row, col):
    pad = .12
    x0 = x + (col + pad) * width / 8
    x1 = x + (col + 1 - pad) * width / 8
    y0 = y + (row + pad) * height / 8
    y1 = y + (row + 1 - pad) * height / 8
    return image.crop((round(x0), round(y0), round(x1), round(y1)))

def mae(left, right):
    left = left.resize((48, 48), Image.Resampling.LANCZOS)
    right = right.resize((48, 48), Image.Resampling.LANCZOS)
    a, b = list(left.get_flattened_data()), list(right.get_flattened_data())
    return sum(abs(x-y) for pa, pb in zip(a, b) for x, y in zip(pa, pb)) / (len(a) * 3)

rows = []
for row, col in CELLS:
    source_center = (sx + (col + .5) * sw / 8, sy + (row + .5) * sh / 8)
    local_center = (lx + (col + .5) * lw / 8, ly + (row + .5) * lh / 8)
    source_chip = cell_crop(source, sx, sy, sw, sh, row, col)
    before_chip = cell_crop(baseline, lx, ly, lw, lh, row, col)
    after_chip = cell_crop(revised, lx, ly, lw, lh, row, col)
    rows.append({
        'cell': [row, col],
        'source_center_rgb': med_rgb(source, *source_center),
        'baseline_center_rgb': med_rgb(baseline, *local_center),
        'revised_center_rgb': med_rgb(revised, *local_center),
        'mae_before': round(mae(source_chip, before_chip), 4),
        'mae_after': round(mae(source_chip, after_chip), 4),
        '_chips': [source_chip, before_chip, after_chip],
    })

before = sum(item['mae_before'] for item in rows) / len(rows)
after = sum(item['mae_after'] for item in rows) / len(rows)
metrics = {
    'status': 'visible red-tile color calibration only; not whole-game fidelity',
    'source': {
        'youtube_url': 'https://www.youtube.com/watch?v=v1fSYaYFghE',
        'video_sha256': '57d438a879d984f98e038bec6dcda1e32dfa03f3e8d98b12e944336e22b3b045',
        'frame_file': str(SOURCE.relative_to(ROOT)),
        'pts': 459776,
        'actual_seconds': 29.933333,
        'board_crop_approximate_source_px': list(SOURCE_CROP),
    },
    'local': {
        'baseline_file': str(BASELINE.relative_to(ROOT)),
        'revised_file': str(REVISED.relative_to(ROOT)),
        'viewport_css_px': TRACE['runtime']['viewportCssPx'],
        'board_rect_css_px': BOARD_RECT,
        'touch_trace_file': 'pass14-red-tune-touch-replay.json',
        'physical_android_chrome': False,
    },
    'method': 'For five visibly unobscured cells in the red lower-left cluster, map the approximate 8x8 source crop to the local board rect. Compare the central 76% of each corresponding cell after resampling to 48x48 RGB pixels. The sixth red cell at row 5, column 1 is excluded because the local Combo callout covers it. This measures a focused color/texture region; it is not a whole-board or full-game similarity percentage.',
    'cells': [{k: v for k, v in item.items() if k != '_chips'} for item in rows],
    'aggregate_cell_interior_mae': {
        'before': round(before, 4),
        'after': round(after, 4),
        'absolute_reduction': round(before - after, 4),
        'reduction_percent': round(100 * (before - after) / before, 2),
    },
    'limitations': [
        'The video has a promo banner and Combo overlay, and the source board crop is approximate.',
        'The local seed is a test fixture, not a recovered complete source deal.',
        'Only five corresponding red cells are compared; other colors, HUD, effects, full gameplay, source audio, and physical Android remain unverified.',
    ],
}
(HERE / 'red-tile-comparison.json').write_text(json.dumps(metrics, indent=2) + '\n')

font = ImageFont.load_default()
thumb = 112
margin, gap, header, row_h = 14, 10, 42, 126
labels = ['Official video\n29.933 s', 'Local before\n#CB2F2E', 'Local revised\n#C32D2F']
canvas = Image.new('RGB', (margin*2 + 3*thumb + 2*gap, header + len(rows)*row_h + 10), '#f2f1ee')
draw = ImageDraw.Draw(canvas)
for col, label in enumerate(labels):
    x = margin + col * (thumb + gap)
    draw.multiline_text((x, 9), label, fill='#222', font=font, spacing=3)
for idx, item in enumerate(rows):
    y = header + idx * row_h
    draw.text((margin, y + 45), f"cell {tuple(item['cell'])}", fill='#222', font=font)
    for col, chip in enumerate(item['_chips']):
        x = margin + col * (thumb + gap)
        preview = chip.resize((thumb, thumb), Image.Resampling.NEAREST)
        canvas.paste(preview, (x, y + 4))
canvas.save(HERE / 'red-tile-comparison.png')
print(json.dumps(metrics['aggregate_cell_interior_mae'], indent=2))
