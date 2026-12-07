#!/usr/bin/env python3
"""Compare the retained 240.0 s source frame with Pass 09 and Pass 10."""
from __future__ import annotations
import hashlib, json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent.parent / "mobile-review-2026-12-04/pass-08/source-frames/opening-states/frame-00030-req-240.000000-pts-3686400.png"
BASELINE = HERE / "local-level-12-pass09-588x1280.png"
AFTER = HERE / "local-level-12-after-588x1280.png"
BOARD = (20,330,568,1050)
HUD_REGIONS = {"level_title":(205,112,383,170),"score_label":(180,246,408,318),"settings_button":(492,103,578,180)}
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def arr(p): return np.asarray(Image.open(p).convert('RGB'), dtype=np.int16)
def metric(a,b,box=None):
    if box:
        x1,y1,x2,y2=box; a=a[y1:y2,x1:x2]; b=b[y1:y2,x1:x2]
    d=np.abs(a-b)
    return {"rgb_mae_0_255":round(float(d.mean()),4),"max_channel_delta_le_16_fraction":round(float(np.all(d<=16,axis=2).mean()),6)}
s, b, a = arr(SOURCE), arr(BASELINE), arr(AFTER)
if not (s.shape==b.shape==a.shape==(1280,588,3)): raise ValueError((s.shape,b.shape,a.shape))
result={"reference":{"url":"https://www.youtube.com/watch?v=tJ0kVDFUmQU","attribution":"IOSTouchplayHD third-party gameplay recording","time_seconds":240.0,"pts":3686400,"timescale":15360,"png":SOURCE.name,"sha256":sha(SOURCE),"dimensions_px":[588,1280]},"method":"Same-size raw RGB comparison; no crop, registration, or color correction. Pixel metrics are not similarity percentages.","board_crop_xyxy":list(BOARD),"captures":{}}
for name,pix,path in (("pass09",b,BASELINE),("pass10",a,AFTER)):
    result['captures'][name]={"png":path.name,"sha256":sha(path),"full_frame":metric(s,pix),"hud_y0_330":metric(s,pix,(0,0,588,330)),"board":metric(s,pix,BOARD),"hud_components":{key:{"xyxy":list(box),**metric(s,pix,box)} for key,box in HUD_REGIONS.items()},"lower_y1050_1280":metric(s,pix,(0,1050,588,1280))}
result['change']={k:round(result['captures']['pass10'][k]['rgb_mae_0_255']-result['captures']['pass09'][k]['rgb_mae_0_255'],4) for k in ('full_frame','board')}
result['interpretation']="Negative deltas indicate lower RGB error for this single Level 12 opening frame; they do not imply whole-game fidelity."
(HERE/'comparison.json').write_text(json.dumps(result,indent=2)+'\n')
sheet=Image.new('RGB',(294*3,664),'#272522'); draw=ImageDraw.Draw(sheet)
for i,(label,path) in enumerate((("SOURCE · 240s",SOURCE),("PASS 09",BASELINE),("PASS 10",AFTER))):
    im=Image.open(path).convert('RGB').resize((294,640)); x=i*294; sheet.paste(im,(x,24)); draw.text((x+6,6),label,fill='white')
sheet.save(HERE/'level-12-opening-comparison.png')
print(json.dumps(result,indent=2))
