#!/usr/bin/env python3
"""Compare source-approximated Combo 7 geometry with Pass 09/10 local runs."""

from __future__ import annotations

import csv
import hashlib
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parent
PREVIOUS = ROOT.parent / "pass-09" / "pass09-touch-replay.json"
CURRENT = ROOT / "pass10-touch-replay.json"
SOURCE_CSV = ROOT.parent / "pass-07" / "source-frames.csv"
SOURCE_DIR = ROOT.parent / "pass-07" / "source-frames"
SOURCE_APPROX = [
    {"source_percent": 0, "width_percent": 47, "center_x_percent": 55},
    {"source_percent": 33, "width_percent": 79, "center_x_percent": 60},
    {"source_percent": 67, "width_percent": 64, "center_x_percent": 58},
]


def read_json(path: Path) -> dict:
    return json.loads(path.read_text())


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


old = read_json(PREVIOUS)
new = read_json(CURRENT)
with SOURCE_CSV.open(newline="") as handle:
    ledger = {int(row["frame_index"]): row for row in csv.DictReader(handle)}
old_by_time = {item["targetElapsedFromAnimationMs"]: item for item in old["comboSnapshots"]}
new_by_time = {item["targetElapsedFromAnimationMs"]: item for item in new["comboSnapshots"]}
items = []
for target in SOURCE_APPROX:
    t = target["source_percent"]
    before = old_by_time[t]
    after = new_by_time[t]
    source_frame_number = 37 + [0, 1, 2][SOURCE_APPROX.index(target)]
    row = ledger[source_frame_number]
    source_path = SOURCE_DIR / row["source_frame_png"].split("/")[-1]
    items.append({
        "animation_elapsed_ms": t,
        "source": {
            "video_seconds": float(row["source_time_seconds"]),
            "pts": int(row["pts"]),
            "timescale": int(row["timescale"]),
            "frame": source_frame_number,
            "png_sha256": row["png_sha256"],
            "width_percent_of_board_approx": target["width_percent"],
            "center_x_percent_of_board_approx": target["center_x_percent"],
        },
        "pass09_local": {
            "width_percent_of_board": round(before["widthToBoard"] * 100, 2),
            "center_x_percent_of_board": round(before["centerInBoard"]["x"] * 100, 2),
            "screenshot": before["file"],
            "screenshot_sha256": before["sha256"],
        },
        "pass10_local": {
            "width_percent_of_board": round(after["widthToBoard"] * 100, 2),
            "center_x_percent_of_board": round(after["centerInBoard"]["x"] * 100, 2),
            "screenshot": after["file"],
            "screenshot_sha256": after["sha256"],
        },
    })

result = {
    "method": "Source Combo 7 callout widths/centers are approximate manual readings from the official video frames; local measurements use the rendered DOM bounding box at 390x844 CSS px, DPR 1. This is geometry comparison, not pixel MAE or a similarity percentage.",
    "source_video": {
        "url": "https://www.youtube.com/watch?v=v1fSYaYFghE",
        "original_video_sha256": "57d438a879d984f98e038bec6dcda1e32dfa03f3e8d98b12e944336e22b3b045",
        "source_frame_ledger": "../pass-07/source-frames.csv",
    },
    "previous_local": {"file": "../pass-09/pass09-touch-replay.json", "width_percent": [round(x["widthToBoard"] * 100, 2) for x in old["comboSnapshots"]]},
    "current_local": {"file": "pass10-touch-replay.json", "width_percent": [round(x["widthToBoard"] * 100, 2) for x in new["comboSnapshots"]]},
    "states": items,
}
(ROOT / "callout-comparison.json").write_text(json.dumps(result, indent=2) + "\n")
print(json.dumps({"pass09_width_percent": result["previous_local"]["width_percent"], "pass10_width_percent": result["current_local"]["width_percent"], "states": len(items)}, indent=2))
