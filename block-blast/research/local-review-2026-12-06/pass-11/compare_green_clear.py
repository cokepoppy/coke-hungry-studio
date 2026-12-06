import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw


HERE = Path(__file__).resolve().parent
SOURCE = HERE.parents[1] / "local-review-2026-12-04" / "pass-07" / "source-frames" / "frame-33.png"
SOURCE_TIME = 27.366667
SOURCE_PTS = 420352
SOURCE_TIMESCALE = 15360
BOARD_BOX = (34, 284, 578, 828)
BOARD_SIZE = (540, 540)
VISIBLE_LOWER = (0, 160, 540, 540)
GREEN_LANE = (240, 160, 365, 540)


def load_local(name):
    return np.asarray(Image.open(HERE / name).convert("RGB"), dtype=np.int16)


def green_distribution(image, box):
    x0, y0, x1, y1 = box
    crop = image[y0:y1, x0:x1].astype(np.int16)
    red, green, blue = crop[:, :, 0], crop[:, :, 1], crop[:, :, 2]
    chroma = (green > 55) & (green > red * 1.18) & (green > blue * 1.08) & ((green - red) > 18)
    bright = (green > 110) & (green > red * 1.2) & (green > blue * 1.15) & ((green - red) > 35)
    return {
        "roi_xyxy_px": list(box),
        "green_chroma_fraction": round(float(chroma.mean()), 4),
        "bright_green_fraction": round(float(bright.mean()), 4),
    }


def main():
    source_image = Image.open(SOURCE).convert("RGB")
    source_board = source_image.crop(BOARD_BOX).resize(BOARD_SIZE, Image.Resampling.LANCZOS)
    source = np.asarray(source_board, dtype=np.int16)
    before = load_local("pass11-before-board-067ms-540x540.png")
    after = load_local("pass11-green-board-067ms-540x540.png")

    # The promo banner hides upper cells and the test-only deal is inferred, so report
    # only color occupancy in the manually selected effect lane; do not call it pixel MAE.
    source_lane = green_distribution(source, GREEN_LANE)
    before_lane = green_distribution(before, GREEN_LANE)
    after_lane = green_distribution(after, GREEN_LANE)

    comparison = {
        "status": "focused green-column clear effect comparison; whole-game fidelity not passed",
        "source": {
            "url": "https://www.youtube.com/watch?v=v1fSYaYFghE",
            "frame": "../../local-review-2026-12-04/pass-07/source-frames/frame-33.png",
            "time_seconds": SOURCE_TIME,
            "pts": SOURCE_PTS,
            "timescale": SOURCE_TIMESCALE,
            "sha256": "8b7ff2faf153201dde6595866bdaf8d18a76fec1a8526fa04d446572dd122911",
            "board_crop_source_px": list(BOARD_BOX),
            "banner_overlap": "The promotional banner covers upper board rows; only the lower visible board is used for the numeric comparison.",
        },
        "local": {
            "browser": "Chrome 158 Android/Pixel 8 user-agent emulation with touch, not a physical handset",
            "viewport_css_px": [390, 693],
            "dpr": 1,
            "fixture_note": "Three upper seed cells and the exact prior state are inferred because the source banner hides them. The green vertical five-piece touch-clears column 4; this is an effect fixture, not a full source-deal reconstruction.",
            "before": "pass11-before-board-067ms-540x540.png",
            "after": "pass11-green-board-067ms-540x540.png",
            "touch_trace": "pass11-green-touch-replay.json",
        },
        "method": "Resize the approximate 544 px square source board crop to 540x540, then report green-chroma and bright-green pixel occupancy in a selected source-visible lane ROI. The banner hides upper cells, local seed cells are inferred, and the source also has an adjacent amber glow. This is color-distribution evidence only, not a same-state pixel error or whole-screen similarity score.",
        "green_effect_roi": {
            "mask_thresholds": "green_chroma: G>55, G>1.18R, G>1.08B, G-R>18; bright_green: G>110, G>1.2R, G>1.15B, G-R>35",
            "source": source_lane,
            "local_before": before_lane,
            "local_after": after_lane,
            "green_chroma_increase_percent_from_local_before": round((after_lane["green_chroma_fraction"] - before_lane["green_chroma_fraction"]) / before_lane["green_chroma_fraction"] * 100, 2),
            "bright_green_increase_percent_from_local_before": round((after_lane["bright_green_fraction"] - before_lane["bright_green_fraction"]) / before_lane["bright_green_fraction"] * 100, 2),
        },
    }
    (HERE / "green-clear-comparison.json").write_text(json.dumps(comparison, indent=2) + "\n")

    # Keep the promotional banner hidden from the visual crop; show matched lower rows.
    y0 = VISIBLE_LOWER[1]
    panels = [
        (source_board.crop((0, y0, 540, 540)), "Source frame 33 · lower board"),
        (Image.open(HERE / "pass11-before-board-067ms-540x540.png").convert("RGB").crop((0, y0, 540, 540)), "Local baseline · 67 ms"),
        (Image.open(HERE / "pass11-green-board-067ms-540x540.png").convert("RGB").crop((0, y0, 540, 540)), "Local revised · 67 ms"),
    ]
    triptych = Image.new("RGB", (1620, 420), "white")
    draw = ImageDraw.Draw(triptych)
    for index, (panel, label) in enumerate(panels):
        x = index * 540
        draw.text((x + 8, 6), label, fill="black")
        triptych.paste(panel, (x, 30))
    triptych.save(HERE / "green-clear-source-local-triptych.png")
    print(json.dumps(comparison, indent=2))


if __name__ == "__main__":
    main()
