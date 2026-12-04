from pathlib import Path
import hashlib
import json
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent
FRAMES = ROOT / "source-frames"
SOURCE = FRAMES / "source-req-112.500-pts-4279671.png"
LOCAL = ROOT / "pass07-level3-after-opening-hand-390x844.png"
NORMALIZED = ROOT / "source-level3-after-hand-390x844.png"

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

source = Image.open(SOURCE).convert("RGB")
local = Image.open(LOCAL).convert("RGB")
scale = local.width / source.width
scaled_height = round(source.height * scale)
scaled = source.resize((local.width, scaled_height), Image.Resampling.LANCZOS)
pad_color = scaled.getpixel((scaled.width // 2, scaled.height - 1))
normalized = Image.new("RGB", local.size, pad_color)
normalized.paste(scaled, (0, 0))
normalized.save(NORMALIZED)

source_board = {"x": 69, "y": 339, "width": 582, "height": 582}
predicted = {key: value * scale for key, value in source_board.items()}
replay = json.loads((ROOT / "pass07-touch-replay.json").read_text())
local_board = replay["afterOpeningHand"]["boardRect"]
frame_names = [
    "source-req-112.500-pts-4279671.png",
    "source-req-112.800-pts-4291903.png",
    "source-req-113.000-pts-4299548.png",
    "source-req-113.200-pts-4307193.png",
    "source-req-115.000-pts-4374469.png",
    "source-req-120.000-pts-4565594.png",
    "source-req-122.280-pts-4652747.png",
]
tiles = []
for name in frame_names:
    path = FRAMES / name
    image = Image.open(path).convert("RGB").resize((240, 427), Image.Resampling.LANCZOS)
    tile = Image.new("RGB", (240, 451), "#202020")
    tile.paste(image, (0, 24))
    ImageDraw.Draw(tile).text((6, 6), name.replace("source-req-", "").split("-pts")[0], fill="white")
    tiles.append(tile)
contact = Image.new("RGB", (720, 1353), "#101010")
for index, tile in enumerate(tiles):
    contact.paste(tile, ((index % 3) * 240, (index // 3) * 451))
contact.save(ROOT / "source-timeline-contact.png")

result = {
    "source": {"file": str(SOURCE.relative_to(ROOT)), "size": list(source.size), "sha256": sha(SOURCE)},
    "local": {"file": str(LOCAL.relative_to(ROOT)), "size": list(local.size), "sha256": sha(LOCAL)},
    "normalizedSource": {
        "file": NORMALIZED.name,
        "size": list(normalized.size),
        "sha256": sha(NORMALIZED),
        "method": "Scale source to local viewport width, keep top edge aligned, pad only the bottom to 844px using the source bottom-center color; no crop or color correction.",
        "scale": scale,
        "scaledHeight": scaled_height,
        "bottomPaddingPx": local.height - scaled_height,
    },
    "boardGeometry": {
        "sourcePx": source_board,
        "sourceScaledTo390": predicted,
        "localCssPx": local_board,
        "absoluteDifferencesPx": {key: round(abs(local_board[key] - predicted[key]), 3) for key in predicted},
    },
    "contactSheet": {"file": "source-timeline-contact.png", "sha256": sha(ROOT / "source-timeline-contact.png")},
    "note": "Canvas dimensions are matched for review. The source was width-scaled and bottom-padded to preserve the observed board's screen coordinates; this is not a full-screen pixel-similarity score.",
}
(ROOT / "source-local-comparison.json").write_text(json.dumps(result, indent=2) + "\n")
print(json.dumps(result, indent=2))
