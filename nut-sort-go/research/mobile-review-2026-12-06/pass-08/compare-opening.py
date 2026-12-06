#!/usr/bin/env python3
"""Compare the source Level 4 opening with Pass 07 and Pass 08 at native size."""
from __future__ import annotations
import hashlib, json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SOURCE = ROOT / 'nut-sort-go/research/mobile-review-2026-12-04/pass-05/source-frames/opening-46.3-pts-1384000.png'
BASELINE = ROOT / 'nut-sort-go/research/mobile-review-2026-12-04/pass-07/pass07-level4-opening-local-392x854.png'
CURRENT = HERE / 'pass08-level4-opening-local-392x854.png'
REGIONS = {
  'full_frame': (0, 0, 392, 854),
  'bolt_field': (96, 282, 332, 562),
  'empty_center_bolt': (180, 430, 246, 558),
  'empty_right_bolt': (258, 430, 324, 558),
}

def digest(path: Path) -> str:
  return hashlib.sha256(path.read_bytes()).hexdigest()

def pixels(path: Path) -> np.ndarray:
  return np.asarray(Image.open(path).convert('RGB'), dtype=np.int16)

def mae(a: np.ndarray, b: np.ndarray, box: tuple[int,int,int,int]) -> float:
  x0,y0,x1,y1=box
  return round(float(np.abs(a[y0:y1,x0:x1]-b[y0:y1,x0:x1]).mean()),4)

source, baseline, current = map(pixels, (SOURCE, BASELINE, CURRENT))
assert source.shape == baseline.shape == current.shape == (854,392,3)
records = {
  'source': {'file': str(SOURCE.relative_to(ROOT)), 'sha256': digest(SOURCE), 'frame': {'seconds':46.3,'pts':1384000,'timescale':29909,'size':[392,854]}},
  'pass07': {'file': str(BASELINE.relative_to(ROOT)), 'sha256': digest(BASELINE)},
  'pass08': {'file': str(CURRENT.relative_to(ROOT)), 'sha256': digest(CURRENT)},
  'method': 'Raw RGB mean absolute error on unscaled 392x854 source/local PNGs. Values are region diagnostics, not visual similarity percentages.',
  'regions': {name: {'crop_xyxy':list(box),'pass07_mae_0_255':mae(source,baseline,box),'pass08_mae_0_255':mae(source,current,box)} for name,box in REGIONS.items()}
}
(HERE/'opening-comparison.json').write_text(json.dumps(records,indent=2)+'\n')
# Full-screen contact sheet at half-size, then native-size bolt-field crops.
thumbs=[Image.open(p).convert('RGB').resize((196,427),Image.Resampling.LANCZOS) for p in (SOURCE,BASELINE,CURRENT)]
labels=['Official source 46.3s / PTS 1384000','Pass 07 local','Pass 08 local']
font=ImageFont.load_default(); gutter=8; label_h=24
full=Image.new('RGB',(3*196+4*gutter,427+label_h),'white'); draw=ImageDraw.Draw(full)
for i,(im,label) in enumerate(zip(thumbs,labels)):
  x=gutter+i*(196+gutter); full.paste(im,(x,label_h)); draw.text((x,4),label,fill='black',font=font)
box=REGIONS['bolt_field']; x0,y0,x1,y1=box
crops=[Image.open(p).convert('RGB').crop(box) for p in (SOURCE,BASELINE,CURRENT)]
roi=Image.new('RGB',(3*(x1-x0)+4*gutter,(y1-y0)+label_h),'white'); draw=ImageDraw.Draw(roi)
for i,(im,label) in enumerate(zip(crops,labels)):
  x=gutter+i*(im.width+gutter); roi.paste(im,(x,label_h)); draw.text((x,4),label,fill='black',font=font)
sheet=Image.new('RGB',(max(full.width,roi.width),full.height+roi.height),(236,238,242));sheet.paste(full,(0,0));sheet.paste(roi,(0,full.height))
sheet.save(HERE/'opening-comparison.png')
print(json.dumps(records,indent=2))
