from __future__ import annotations
import hashlib, json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
ROOT=Path(__file__).parent
SOURCE=ROOT.parent.parent/'mobile-review-2026-12-07'/'pass-12'/'source-level-2-25.9853.png'
BASELINE=ROOT.parent.parent/'mobile-review-2026-12-07'/'pass-12'/'pass12-candidate-level-2-opening-390x844.png'
CANDIDATE=ROOT/'pass13-candidate-level-2-opening-390x844.png'
SIZE=(294,640)
REGIONS={
 'fullFrame':(0,0,294,640),
 'headerGoal':(0,0,294,141),
 'goalIconAndCount':(117,78,177,144),
 'boardCollection':(0,141,294,545),
 'boardTopBlank':(0,141,294,187),
 'boosters':(0,545,294,614),
}
def read(path):
 raw=path.read_bytes(); image=Image.open(path).convert('RGB'); arr=np.asarray(image.resize(SIZE,Image.Resampling.LANCZOS),dtype=np.int16); return arr,image,raw
source_img=Image.open(SOURCE).convert('RGB'); source=np.asarray(source_img,dtype=np.int16)
result={'method':'294x640 third-party video frame compared with Chrome 390x844 DPR1 screenshots resized using Pillow Lanczos; no crop, registration, or color correction. Pass 12 candidate is the direct baseline.','reference':{'url':'https://www.youtube.com/watch?v=LTIpQTqAdgE&t=26s','kind':'Third-party gameplay capture, not an official Hungry Studio recording','decodedTimeSeconds':25.9853039412,'sha256':hashlib.sha256(SOURCE.read_bytes()).hexdigest(),'size':[294,640]},'browser':'Chrome 158.0.8127.108 headless mobile emulation','baseline':{},'candidate':{},'regions':{},'limits':['One Level 2 opening still only; this does not estimate whole-game fidelity.','The change addresses only source-visible goal icon/count arrangement and size.','Local bunny drawing remains an approximation of the source toy model.','Source audio is mixed and no original music/effect stems are isolated.','Chrome emulation is not a physical Android test.']}
frames=[]
for name,path in [('baseline',BASELINE),('candidate',CANDIDATE)]:
 arr,img,raw=read(path); d=np.abs(source-arr); md=d.max(axis=2); rr={}
 for region,(x0,y0,x1,y1) in REGIONS.items():
  px=d[y0:y1,x0:x1]; mx=md[y0:y1,x0:x1]; rr[region]={'rgbMae255':round(float(px.mean()),4),'pixelsWithinMaxChannelDelta16Percent':round(float((mx<=16).mean()*100),2)}
 result[name]={'file':str(path.relative_to(ROOT)) if path.is_relative_to(ROOT) else str(path.relative_to(ROOT.parent.parent.parent.parent)),'sha256':hashlib.sha256(raw).hexdigest(),'nativeSize':list(img.size),'regions':rr}
 frames.append(Image.fromarray(arr.astype(np.uint8)))
result['regions']={region:{'pass12RgbMae255':result['baseline']['regions'][region]['rgbMae255'],'pass13RgbMae255':result['candidate']['regions'][region]['rgbMae255'],'deltaPass13MinusPass12':round(result['candidate']['regions'][region]['rgbMae255']-result['baseline']['regions'][region]['rgbMae255'],4),'pass12Within16Percent':result['baseline']['regions'][region]['pixelsWithinMaxChannelDelta16Percent'],'pass13Within16Percent':result['candidate']['regions'][region]['pixelsWithinMaxChannelDelta16Percent']} for region in REGIONS}
sheet=Image.new('RGB',(294*3,670),'white'); draw=ImageDraw.Draw(sheet)
for i,(label,im) in enumerate(zip(('Source 25.9853s','Pass 12','Pass 13'),(source_img,*frames))): draw.text((i*294+6,8),label,fill=(25,28,45)); sheet.paste(im,(i*294,30))
sheet.save(ROOT/'source-local-pass13.png')
diff=np.abs(source-np.asarray(frames[-1],dtype=np.int16)); Image.fromarray(np.clip(diff*3,0,255).astype(np.uint8)).save(ROOT/'pass13-absolute-difference-x3.png')
(ROOT/'comparison.json').write_text(json.dumps(result,indent=2)+'\n'); print(json.dumps(result,indent=2))
