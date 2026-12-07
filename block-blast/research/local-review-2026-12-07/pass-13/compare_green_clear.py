import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw


HERE = Path(__file__).resolve().parent
SOURCE = HERE / "source-green-board" / "frame-00030-req-029.999990-pts-460288.png"
SOURCE_CROP = (38, 334, 683, 979)
BOARD_SIZE = (540, 540)
GREEN_LANE = (470, 100, 540, 500)


def load_rgb(path):
    return np.asarray(Image.open(path).convert("RGB"), dtype=np.int16)


def green_distribution(image, box):
    x0, y0, x1, y1 = box
    crop = image[y0:y1, x0:x1]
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
    source_board = source_image.crop(SOURCE_CROP).resize(BOARD_SIZE, Image.Resampling.LANCZOS)
    source = np.asarray(source_board, dtype=np.int16)
    before = load_rgb(HERE / "pass13-before-board-016ms-540x540.png")
    after = load_rgb(HERE / "pass13-green-board-016ms-540x540.png")
    touch_trace = json.loads((HERE / "pass13-green-touch-replay.json").read_text())
    before_trace = json.loads((HERE / "pass13-before-touch-replay.json").read_text())
    timed_capture = next(item for item in touch_trace["captures"] if item["targetElapsedMs"] == 16)
    before_capture = next(item for item in before_trace["captures"] if item["targetElapsedMs"] == 16)

    source_lane = green_distribution(source, GREEN_LANE)
    before_lane = green_distribution(before, GREEN_LANE)
    after_lane = green_distribution(after, GREEN_LANE)
    green_error_before = abs(before_lane["green_chroma_fraction"] - source_lane["green_chroma_fraction"])
    green_error_after = abs(after_lane["green_chroma_fraction"] - source_lane["green_chroma_fraction"])
    bright_error_before = abs(before_lane["bright_green_fraction"] - source_lane["bright_green_fraction"])
    bright_error_after = abs(after_lane["bright_green_fraction"] - source_lane["bright_green_fraction"])
    comparison = {
        "status": "focused effect comparison only; whole-game fidelity not passed",
        "source": {
            "url": "https://www.youtube.com/watch?v=v1fSYaYFghE",
            "source_video_sha256": "57d438a879d984f98e038bec6dcda1e32dfa03f3e8d98b12e944336e22b3b045",
            "pre_event_frame": {
                "file": "source-green-board/frame-00029-req-029.966657-pts-459776.png",
                "actual_seconds_from_pts": 29.933333,
                "pts": 459776,
                "sha256": "6adeee96c3fba16d732f495c470e9edc6d5416b63b5b41d6d0e8d57fed1fdbfc",
                "visual_note": "Score 695; green column flash not yet visible.",
            },
            "effect_frame": {
                "file": "source-green-board/frame-00030-req-029.999990-pts-460288.png",
                "actual_seconds_from_pts": 29.966667,
                "pts": 460288,
                "timescale": 15360,
                "sha256": "28f967f2a5d9305e58b902df90f0a6afb7525b8e243e0317a66ffc4a09e91aee",
                "visual_note": "Score 696, Combo 8, a narrow green right-edge shaft and square fragments. The promo banner and Combo overlay obscure part of the board.",
            },
            "board_crop_approximate_source_px": list(SOURCE_CROP),
        },
        "local": {
            "browser": "Chrome 158, Android Pixel 8 user-agent emulation with CDP touch; desktop browser, not a physical handset",
            "viewport_css_px": [390, 693],
            "dpr": 1,
            "capture_target_ms_after_touch": 16,
            "capture_actual_ms_after_touch": round(timed_capture["actualElapsedMs"], 1),
            "before_capture_actual_ms_after_touch": round(before_capture["actualElapsedMs"], 1),
            "before_after_capture_delta_ms": round(timed_capture["actualElapsedMs"] - before_capture["actualElapsedMs"], 1),
            "fixture": "The rightmost column uses three inferred green cells under the promo banner and a green vertical five-piece placed at row 3, column 7. Score 691 and combo 7 are seeded so the placement frame displays 696 and Combo 8; these display values are fixture alignment only and do not validate score rules. The source deal is not reconstructed.",
            "before": "pass13-before-board-016ms-540x540.png",
            "after": "pass13-green-board-016ms-540x540.png",
            "touch_trace": "pass13-green-touch-replay.json",
        },
        "method": "Resize the approximate 645x645 source board crop to 540x540 and calculate green-chroma/bright-green occupancy in the rightmost lane ROI. The source transition is bracketed by two 30 fps frames 33.3 ms apart; the local capture targeted 16 ms but recorded 44.7 ms after touch, so no precise source-to-local elapsed-time match is claimed. The baseline and revised local captures also differ by 16.1 ms due to animation-frame scheduling. The promo banner, Combo 8 overlay, hidden cells, and local inferred fixture differ. These directional effect-color diagnostics are not time-synchronized pixel error or whole-screen similarity.",
        "thresholds": {
            "green_chroma": "G>55, G>1.18R, G>1.08B, G-R>18",
            "bright_green": "G>110, G>1.2R, G>1.15B, G-R>35",
        },
        "green_effect_roi": {
            "source": source_lane,
            "local_before": before_lane,
            "local_after": after_lane,
            "absolute_green_chroma_error_before": round(green_error_before, 4),
            "absolute_green_chroma_error_after": round(green_error_after, 4),
            "green_chroma_absolute_error_reduction_percent": round((1 - green_error_after / green_error_before) * 100, 1),
            "absolute_bright_green_error_before": round(bright_error_before, 4),
            "absolute_bright_green_error_after": round(bright_error_after, 4),
            "bright_green_absolute_error_reduction_percent": round((1 - bright_error_after / bright_error_before) * 100, 1),
        },
    }
    (HERE / "green-clear-comparison.json").write_text(json.dumps(comparison, indent=2) + "\n")

    panels = [
        (source_board, "Official video · actual 29.9667 s"),
        (Image.open(HERE / "pass13-before-board-016ms-540x540.png").convert("RGB"), "Local baseline · 16 ms target"),
        (Image.open(HERE / "pass13-green-board-016ms-540x540.png").convert("RGB"), "Local revised · 16 ms target"),
    ]
    triptych = Image.new("RGB", (1620, 570), "white")
    draw = ImageDraw.Draw(triptych)
    for index, (panel, label) in enumerate(panels):
        x = index * 540
        draw.text((x + 8, 6), label, fill="black")
        triptych.paste(panel.resize(BOARD_SIZE, Image.Resampling.LANCZOS), (x, 30))
    triptych.save(HERE / "green-clear-source-local-triptych.png")
    print(json.dumps(comparison["green_effect_roi"], indent=2))


if __name__ == "__main__":
    main()
