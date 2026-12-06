#!/usr/bin/env python3
from pathlib import Path
import json
from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent.parent / 'mobile-review-2026-12-04' / 'pass-05' / 'source-portrait-1500ms-pts23040.png'
LOCAL = HERE / 'local-406x720-source-sample.png'
TRACE = json.loads((HERE / 'touch-replay.json').read_text())
PREVIOUS = Image.open(HERE.parent.parent / 'mobile-review-2026-12-04' / 'pass-07' / 'local-406x720-source-sample-state.png').convert('RGB')
source = Image.open(SOURCE).convert('RGB')
local = Image.open(LOCAL).convert('RGB')
assert source.size == local.size == (406, 720), (source.size, local.size)
source_px, local_px = source.load(), local.load()

def metrics(image, box=None):
    x0,y0,x1,y1 = box or (0,0,406,720)
    src_px, dst_px = source.load(), image.load()
    error = 0
    within = 0
    count = (x1-x0)*(y1-y0)
    for y in range(y0,y1):
        for x in range(x0,x1):
            delta = [abs(a-b) for a,b in zip(src_px[x,y],dst_px[x,y])]
            error += sum(delta)
            within += max(delta) <= 16
    return {'rgbMaePerChannel255':round(error/(count*3),4),'maxChannelDelta16SharePercent':round(within/count*100,4)}

full = metrics(local)
board = metrics(local,(15,158,403,611))
previous = {'fullFrame':metrics(PREVIOUS),'boardRoi':metrics(PREVIOUS,(15,158,403,611))}
anchors = TRACE['stagedSourceSnapshot']['anchors']
mean_anchor = TRACE['stagedSourceSnapshot']['meanAnchorErrorPx']
max_anchor = TRACE['stagedSourceSnapshot']['maxAnchorErrorPx']
comparison = {
    'source': TRACE['source'],
    'sourceSize': list(source.size),
    'localSize': list(local.size),
    'measurements': {
        'beforePass07': previous,
        'afterPass08': {'fullFrame':full,'boardRoi':board},
        'annotatedVisibleFaceCount': len(anchors),
        'meanAnnotatedCenterDistancePx': mean_anchor,
        'maxAnnotatedCenterDistancePx': max_anchor,
        'sourceBoardBoundsPx': [15,158,403,611],
        'caveat': 'The 28 manually measured source faces are placed at their observed centers. This is a single mid-play frame; the added hidden layer is local inferred filler and does not recover the source deal or cover graph. Pixel errors are diagnostics, not a similarity percentage.'
    }
}
(HERE/'comparison.json').write_text(json.dumps(comparison,indent=2)+'\n')
pad, gap, title_h, note_h = 14, 12, 28, 65
sheet = Image.new('RGB',(pad*2+source.width*2+gap,pad*2+title_h+source.height+note_h),'#edf3f8')
draw = ImageDraw.Draw(sheet)
font = ImageFont.load_default()
y = pad + title_h
sheet.paste(source,(pad,y)); sheet.paste(local,(pad+source.width+gap,y))
draw.text((pad,pad+7),'SOURCE · 1.500 s · PTS 23040',fill='#17344c',font=font)
draw.text((pad+source.width+gap,pad+7),'LOCAL · 28 source centers + inferred covered layer',fill='#17344c',font=font)
note_y=y+source.height+7
draw.text((pad,note_y),f'Full RGB MAE {full["rgbMaePerChannel255"]}/255 · board ROI {board["rgbMaePerChannel255"]}/255 · 28 center mean {mean_anchor}px / max {max_anchor}px',fill='#38556b',font=font)
draw.text((pad,note_y+17),'The source is mid-level footage; full initial deal and cover graph are unknown. The hidden local fillers are inferred, not source data.',fill='#38556b',font=font)
draw.text((pad,note_y+34),'Tile silhouettes/materials, harbor art, tray skin, icons and original audio remain visibly different.',fill='#38556b',font=font)
sheet.save(HERE/'source-local-comparison.png',optimize=True)
print(json.dumps(comparison['measurements'],indent=2))
