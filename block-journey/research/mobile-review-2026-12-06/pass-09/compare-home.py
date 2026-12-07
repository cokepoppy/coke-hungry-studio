from pathlib import Path
import hashlib
import json
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT.parent.parent / 'mobile-review-2026-12-04/pass-07/source-frames/source-req-120.000-pts-4565594.png'
LOCAL = ROOT / 'local-home-390x844.png'
OUT = ROOT / 'source-home-390x844.png'
CONTACT = ROOT / 'home-source-local-comparison.png'
CHAPTER_SOURCE = ROOT.parent.parent / 'mobile-review-2026-12-04/pass-07/source-frames/source-req-113.200-pts-4307193.png'
CHAPTER_LOCAL = ROOT / 'local-hub-390x844.png'
CHAPTER_NORMALIZED = ROOT / 'source-chapter-390x844.png'
CHAPTER_CONTACT = ROOT / 'chapter-source-local-comparison.png'

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

source = Image.open(SOURCE).convert('RGB')
local = Image.open(LOCAL).convert('RGB')
scale = local.width / source.width
scaled = source.resize((local.width, round(source.height * scale)), Image.Resampling.LANCZOS)
canvas = Image.new('RGB', local.size, scaled.getpixel((scaled.width // 2, scaled.height - 1)))
canvas.paste(scaled, (0, 0))
canvas.save(OUT)

a = np.asarray(canvas, dtype=np.int16)
b = np.asarray(local, dtype=np.int16)
regions = {
    'whole_phone': (0, 0, 390, 844),
    'logo_and_title': (60, 175, 330, 290),
    'mode_buttons': (55, 475, 335, 655),
    'blue_background': (0, 0, 390, 180),
}
metrics = {}
for name, (x0, y0, x1, y1) in regions.items():
    delta = np.abs(a[y0:y1, x0:x1] - b[y0:y1, x0:x1])
    metrics[name] = {
        'rect': [x0, y0, x1, y1],
        'rgb_mae_255': round(float(delta.mean()), 4),
        'max_channel_delta_le_16_percent': round(float((delta.max(axis=2) <= 16).mean() * 100), 4),
    }

chapter_source = Image.open(CHAPTER_SOURCE).convert('RGB')
chapter_local = Image.open(CHAPTER_LOCAL).convert('RGB')
chapter_scale = chapter_local.width / chapter_source.width
chapter_scaled = chapter_source.resize((chapter_local.width, round(chapter_source.height * chapter_scale)), Image.Resampling.LANCZOS)
chapter_canvas = Image.new('RGB', chapter_local.size, chapter_scaled.getpixel((chapter_scaled.width // 2, chapter_scaled.height - 1)))
chapter_canvas.paste(chapter_scaled, (0, 0))
chapter_canvas.save(CHAPTER_NORMALIZED)
chapter_a = np.asarray(chapter_canvas, dtype=np.int16)
chapter_b = np.asarray(chapter_local, dtype=np.int16)
chapter_regions = {
    'whole_phone': (0, 0, 390, 844),
    'header': (0, 0, 390, 95),
    'sunset_scene': (0, 95, 390, 530),
    'kayaker_and_lower_controls': (70, 560, 320, 810),
}
chapter_metrics = {}
for name, (x0, y0, x1, y1) in chapter_regions.items():
    delta = np.abs(chapter_a[y0:y1, x0:x1] - chapter_b[y0:y1, x0:x1])
    chapter_metrics[name] = {
        'rect': [x0, y0, x1, y1],
        'rgb_mae_255': round(float(delta.mean()), 4),
        'max_channel_delta_le_16_percent': round(float((delta.max(axis=2) <= 16).mean() * 100), 4),
    }

contact = Image.new('RGB', (780, 868), '#111')
for x, image, label in ((0, canvas, 'SOURCE 120.0s, width-scaled'), (390, local, 'LOCAL 390×844')):
    contact.paste(image, (x, 24))
    ImageDraw.Draw(contact).text((x + 8, 6), label, fill='white')
contact.save(CONTACT)
chapter_contact = Image.new('RGB', (780, 868), '#111')
for x, image, label in ((0, chapter_canvas, 'SOURCE 113.2s width-scaled'), (390, chapter_local, 'LOCAL chapter hub 390×844')):
    chapter_contact.paste(image, (x, 24))
    ImageDraw.Draw(chapter_contact).text((x + 8, 6), label, fill='white')
chapter_contact.save(CHAPTER_CONTACT)
result = {
    'source': {'url':'https://www.youtube.com/watch?v=H10hwYY9xy0', 'requestedSeconds':120, 'decodedSeconds':119.9893298, 'pts':4565594, 'timescale':38050, 'file':str(SOURCE), 'sha256':sha(SOURCE), 'size':list(source.size)},
    'local': {'file':LOCAL.name, 'sha256':sha(LOCAL), 'size':list(local.size), 'viewportCssPx':[390,844], 'deviceScaleFactor':1, 'captureMethod':'fresh Chrome 158 headless CDP mobile emulation; home captured before tapping Journey', 'serviceWorkerCache':'block-journey-shell-v26'},
    'normalization': {'scale':scale, 'scaledSourceHeight':scaled.height, 'bottomPadPx':local.height-scaled.height, 'method':'scale source frame to local viewport width, align top edges, pad only bottom using source last-row center color; no crop or color correction'},
    'metrics':metrics,
    'contactSheet': {'file':CONTACT.name, 'sha256':sha(CONTACT)},
    'chapterReference': {
        'source': {'file':str(CHAPTER_SOURCE), 'requestedSeconds':113.2, 'decodedSeconds':113.1982392, 'pts':4307193, 'timescale':38050, 'sha256':sha(CHAPTER_SOURCE)},
        'local': {'file':CHAPTER_LOCAL.name, 'sha256':sha(CHAPTER_LOCAL), 'captureMethod':'fresh Chrome 158 headless CDP mobile emulation after tapping Journey', 'serviceWorkerCache':'block-journey-shell-v26'},
        'normalization': {'scale':chapter_scale, 'scaledSourceHeight':chapter_scaled.height, 'bottomPadPx':chapter_local.height-chapter_scaled.height, 'method':'width-scale to 390px, align top edges, pad only the lower viewport with source bottom-center color'},
        'metrics':chapter_metrics,
        'contactSheet': {'file':CHAPTER_CONTACT.name, 'sha256':sha(CHAPTER_CONTACT)},
        'note':'The local chapter hub is a static menu and the source checkpoint is mid-transition; color/pixel diagnostics do not establish the same animation state or a similarity percentage.'
    },
    'note':'RGB MAE and threshold share describe one static mode-selector frame, not whole-game fidelity. The main menu received a source-timed layout/color adjustment. Source 3D art and background texture remain different.'
}
(ROOT/'home-comparison.json').write_text(json.dumps(result, indent=2)+'\n')
print(json.dumps(result, indent=2))
