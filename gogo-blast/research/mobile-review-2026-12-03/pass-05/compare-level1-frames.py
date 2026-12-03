#!/usr/bin/env python3
"""Compare the source Level 1 0–4 s states with same-size local captures."""

import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def pixels(path: Path) -> np.ndarray:
    image = Image.open(path).convert("RGB")
    if image.size != (290, 640):
        raise ValueError(f"{path}: expected 290×640, got {image.width}×{image.height}")
    return np.asarray(image, dtype=np.int16)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source_dir", type=Path, help="folder containing the extracted source PNGs")
    parser.add_argument("--local-dir", type=Path, default=Path(__file__).parent, help="pass-05 local capture folder")
    parser.add_argument("--context-frame", type=Path, help="optional Level 3 result source frame, typically frame-27-27.000s.png")
    args = parser.parse_args()

    rows = []
    for second in range(5):
        source = args.source_dir / f"frame-{second:02d}-{second:.3f}s.png"
        local = args.local_dir / ("level1-start-290x640.png" if second == 0 else f"level1-{second:02d}s-290x640.png")
        difference = np.abs(pixels(source) - pixels(local))
        rows.append({
            "sourceSecond": second,
            "sourceFile": source.name,
            "sourceSha256": digest(source),
            "localFile": local.name,
            "localSha256": digest(local),
            "rgbMeanAbsoluteError": round(float(difference.mean()), 4),
            "pixelsWithin16MaxChannelPct": round(float((difference.max(axis=2) <= 16).mean() * 100), 2),
            "pixelsWithin32MaxChannelPct": round(float((difference.max(axis=2) <= 32).mean() * 100), 2),
        })
    report = {"level1Frames": rows}
    if args.context_frame:
        source_bytes = args.context_frame.read_bytes()
        local_path = args.local_dir / "level3-result-style-probe-290x640.png"
        difference = np.abs(pixels(args.context_frame) - pixels(local_path))
        report["level3ResultStyleProbe"] = {
            "sourceFile": args.context_frame.name,
            "sourceSha256": hashlib.sha256(source_bytes).hexdigest(),
            "localFile": local_path.name,
            "localSha256": digest(local_path),
            "rgbMeanAbsoluteError": round(float(difference.mean()), 4),
            "pixelsWithin16MaxChannelPct": round(float((difference.max(axis=2) <= 16).mean() * 100), 2),
            "pixelsWithin32MaxChannelPct": round(float((difference.max(axis=2) <= 32).mean() * 100), 2),
        }
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
