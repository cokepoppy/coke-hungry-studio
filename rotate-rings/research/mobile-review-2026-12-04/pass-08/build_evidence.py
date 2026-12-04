#!/usr/bin/env python3
"""Rebuild and verify Rotate Rings Level 11 pass-08 frame evidence."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw


HERE = Path(__file__).resolve().parent
SOURCE_DIR = HERE / "source-frames" / "opening-states"
DENSE_DIR = HERE / "source-frames" / "final-sequence"
SOURCE_URL = "https://www.youtube.com/watch?v=tJ0kVDFUmQU"
SOURCE_VIDEO_SHA256 = "41a79e76cda16a56d5d2769e6802c125de112719aae725408c82ac7c5a8e2dd8"
SOURCE_AUDIO_SHA256 = "6ae3c17ac455347fc2d514f5c58d583839f85f1f6770402d43da6deb667f38ac"
BOARD = (20, 460, 568, 1010)


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def load_rgb(path: Path) -> np.ndarray:
    return np.asarray(Image.open(path).convert("RGB"), dtype=np.int16)


def mae(a: np.ndarray, b: np.ndarray, rect: tuple[int, int, int, int] | None = None) -> float:
    if rect:
        x1, y1, x2, y2 = rect
        a, b = a[y1:y2, x1:x2], b[y1:y2, x1:x2]
    if a.shape != b.shape:
        raise ValueError(f"image size mismatch: {a.shape} != {b.shape}")
    return float(np.abs(a - b).mean())


def source_entries(folder: Path) -> dict[float, dict]:
    manifest = json.loads((folder / "manifest.json").read_text())
    entries = {round(float(frame["requested_seconds"]), 3): frame for frame in manifest["frames"]}
    for frame in manifest["frames"]:
        path = folder / frame["filename"]
        if path.exists() and sha256(path) != frame["png_sha256"]:
            raise ValueError(f"source frame hash mismatch: {path}")
    return entries


def local_image(name: str) -> Path:
    return HERE / name


def write_board_sheet(rows: list[tuple[str, Path, Path]]) -> None:
    cell_w, cell_h = 274, 280
    sheet = Image.new("RGB", (cell_w * 2, cell_h * len(rows)), "#292633")
    draw = ImageDraw.Draw(sheet)
    for row_index, (label, source_path, local_path) in enumerate(rows):
        y = row_index * cell_h
        for col, (tag, path) in enumerate((("SOURCE", source_path), ("LOCAL", local_path))):
            crop = Image.open(path).convert("RGB").crop(BOARD).resize((cell_w, cell_h - 22))
            x = col * cell_w
            sheet.paste(crop, (x, y + 22))
            draw.rectangle((x, y, x + cell_w - 1, y + 21), fill="#252333")
            draw.text((x + 5, y + 5), f"{label} · {tag}", fill="white")
    sheet.save(HERE / "level-11-board-state-comparisons.png")


def write_result_sheet(source_path: Path, reveal_path: Path, stable_path: Path) -> None:
    cell_w, cell_h = 294, 640
    sheet = Image.new("RGB", (cell_w * 3, cell_h + 22), "#292633")
    draw = ImageDraw.Draw(sheet)
    for col, (label, path) in enumerate((("SOURCE 237s", source_path), ("LOCAL REVEAL", reveal_path), ("SOURCE 238s / LOCAL STABLE", stable_path))):
        image = Image.open(path).convert("RGB").resize((cell_w, cell_h))
        x = col * cell_w
        sheet.paste(image, (x, 22))
        draw.rectangle((x, 0, x + cell_w - 1, 21), fill="#252333")
        draw.text((x + 5, 5), label, fill="white")
    sheet.save(HERE / "level-11-result-state-comparison.png")


def write_level10_sheet(rows: list[tuple[str, Path, Path, Path]]) -> None:
    cell_w, cell_h = 147, 320
    sheet = Image.new("RGB", (cell_w * 3, (cell_h + 22) * len(rows)), "#292633")
    draw = ImageDraw.Draw(sheet)
    for row_index, (label, source_path, prior_path, current_path) in enumerate(rows):
        y = row_index * (cell_h + 22)
        for col, (tag, path) in enumerate((("SOURCE", source_path), ("PASS 06/07", prior_path), ("CURRENT", current_path))):
            image = Image.open(path).convert("RGB").resize((cell_w, cell_h))
            x = col * cell_w
            sheet.paste(image, (x, y + 22))
            draw.rectangle((x, y, x + cell_w - 1, y + 21), fill="#252333")
            draw.text((x + 4, y + 5), f"{label} · {tag}", fill="white")
    sheet.save(HERE / "level-10-adjacent-spot-check.png")


def main() -> None:
    source = source_entries(SOURCE_DIR)
    dense = source_entries(DENSE_DIR)
    touch = json.loads((HERE / "touch-replay.json").read_text())
    captures = touch["local"]["screenshots"]
    metrics = []
    compare_specs = [
        (210.0, "opening", 0, 8, "Level 11 opens with eight pieces"),
        (214.0, "afterULock", 100, 7, "Red U-lock clears first"),
        (222.0, "afterVioletEast", 200, 6, "Violet east clears second"),
        (224.0, "afterGreenNorth", 300, 5, "Green north clears third"),
        (230.0, "afterAmberNorth", 400, 4, "Amber north clears fourth"),
        (232.0, "afterGreenWest", 500, 3, "Green west clears fifth"),
        (234.0, "afterVioletWest", 600, 2, "Violet west clears sixth"),
        (236.0, "afterFinalPair", 800, 0, "Final green and violet pair clears together"),
    ]
    for second, local_key, score, remaining, note in compare_specs:
        frame = source[second]
        source_path = SOURCE_DIR / frame["filename"]
        local_meta = captures[local_key]
        local_path = local_image(local_meta["filename"])
        local_hash = sha256(local_path)
        if local_hash != local_meta["sha256"]:
            raise ValueError(f"local capture hash mismatch: {local_path}")
        src_rgb, local_rgb = load_rgb(source_path), load_rgb(local_path)
        local_state = touch["local"]["states"][local_key]
        metrics.append({
            "source_seconds": second,
            "source_pts": frame["source_pts"],
            "source_timescale": 15360,
            "source_png": frame["filename"],
            "source_png_sha256": frame["png_sha256"],
            "local_state": local_key,
            "local_png": local_path.name,
            "local_png_sha256": local_hash,
            "score": score,
            "pieces_remaining": remaining,
            "visible_pieces_during_capture": len(local_state["pieces"]),
            "note": note,
            "full_frame_rgb_mae": round(mae(src_rgb, local_rgb), 4),
            "board_rgb_mae_rect_20_460_568_1010": round(mae(src_rgb, local_rgb, BOARD), 4),
        })

    source237 = SOURCE_DIR / source[237.0]["filename"]
    source238 = SOURCE_DIR / source[238.0]["filename"]
    reveal = local_image(captures["resultReveal"]["filename"])
    stable = local_image(captures["result"]["filename"])
    result_metrics = {
        "reveal": {
            "source_seconds": 237.0,
            "source_pts": source[237.0]["source_pts"],
            "source_png_sha256": source[237.0]["png_sha256"],
            "local_png": reveal.name,
            "local_png_sha256": sha256(reveal),
            "local_elapsed_from_final_touch_ms": touch["local"]["states"]["resultReveal"]["elapsedFromFinalTouchMs"],
            "full_frame_rgb_mae": round(mae(load_rgb(source237), load_rgb(reveal)), 4),
            "result_region_rgb_mae_rect_0_200_588_800": round(mae(load_rgb(source237), load_rgb(reveal), (0, 200, 588, 800)), 4),
        },
        "stable": {
            "source_seconds": 238.0,
            "source_pts": source[238.0]["source_pts"],
            "source_png_sha256": source[238.0]["png_sha256"],
            "local_png": stable.name,
            "local_png_sha256": sha256(stable),
            "local_elapsed_from_final_touch_ms": touch["local"]["states"]["result"]["elapsedFromFinalTouchMs"],
            "score_details_revealed_elapsed_ms": next((e["elapsedFromFinalTouchMs"] for e in touch["replay"]["revealEvents"] if e["type"] == "scoreDetailsShown"), None),
            "full_frame_rgb_mae": round(mae(load_rgb(source238), load_rgb(stable)), 4),
            "result_region_rgb_mae_rect_0_200_588_800": round(mae(load_rgb(source238), load_rgb(stable), (0, 200, 588, 800)), 4),
        },
    }

    old = HERE.parent / "pass-07" / "local-level-11-after-touch-transition-588x1280.png"
    current_opening = local_image(captures["opening"]["filename"])
    before_after = {
        "source_seconds": 210.0,
        "board_rect": list(BOARD),
        "pass_07_opening_board_rgb_mae": round(mae(load_rgb(SOURCE_DIR / source[210.0]["filename"]), load_rgb(old), BOARD), 4),
        "pass_08_opening_board_rgb_mae": round(mae(load_rgb(SOURCE_DIR / source[210.0]["filename"]), load_rgb(current_opening), BOARD), 4),
        "pass_07_opening_full_frame_rgb_mae": round(mae(load_rgb(SOURCE_DIR / source[210.0]["filename"]), load_rgb(old)), 4),
        "pass_08_opening_full_frame_rgb_mae": round(mae(load_rgb(SOURCE_DIR / source[210.0]["filename"]), load_rgb(current_opening)), 4),
        "interpretation": "RGB mean absolute error on same-size captures; this is not a fidelity percentage.",
    }

    level10_specs = [
        (185.0, "opening", "level-10-opening-current-588x1280.png", "local-level-10-opening-588x1280.png", 0, 8),
        (195.8, "four-piece state", "level-10-after-blue-cyan-pair-current-588x1280.png", "local-level-10-after-blue-cyan-pair-588x1280.png", 400, 4),
        (204.5, "stable result", "level-10-result-current-588x1280.png", "local-level-10-result-588x1280.png", 800, 0),
    ]
    level10_rows = []
    level10_metrics = []
    for second, label, current_name, old_name, score, remaining in level10_specs:
        folder = HERE / "source-frames" / "level10-spot-check" / f"{second:g}"
        frame_data = json.loads((folder / "manifest.json").read_text())["frames"][0]
        source_path = folder / frame_data["filename"]
        if sha256(source_path) != frame_data["png_sha256"]:
            raise ValueError(f"Level 10 source hash mismatch: {source_path}")
        prior_path = HERE.parent / ("pass-06" if second < 204 else "pass-07") / old_name
        current_path = HERE / "level10-spot-check" / current_name
        source_rgb, prior_rgb, current_rgb = load_rgb(source_path), load_rgb(prior_path), load_rgb(current_path)
        level10_metrics.append({
            "source_seconds": second,
            "source_pts": frame_data["source_pts"],
            "source_png": frame_data["filename"],
            "source_png_sha256": frame_data["png_sha256"],
            "state": label,
            "score": score,
            "pieces_remaining": remaining,
            "prior_local_png": str(prior_path.relative_to(HERE.parent)),
            "prior_local_sha256": sha256(prior_path),
            "current_local_png": current_path.name,
            "current_local_sha256": sha256(current_path),
            "prior_full_frame_rgb_mae": round(mae(source_rgb, prior_rgb), 4),
            "current_full_frame_rgb_mae": round(mae(source_rgb, current_rgb), 4),
            "prior_board_rgb_mae": round(mae(source_rgb, prior_rgb, BOARD), 4),
            "current_board_rgb_mae": round(mae(source_rgb, current_rgb, BOARD), 4),
        })
        level10_rows.append((f"{second}s · score {score}", source_path, prior_path, current_path))
    write_level10_sheet(level10_rows)

    write_board_sheet([
        ("210s · score 0 · 8 pieces", SOURCE_DIR / source[210.0]["filename"], current_opening),
        ("222s · score 200 · 6 pieces", SOURCE_DIR / source[222.0]["filename"], local_image(captures["afterVioletEast"]["filename"])),
        ("234s · score 600 · 2 pieces", SOURCE_DIR / source[234.0]["filename"], local_image(captures["afterVioletWest"]["filename"])),
        ("236s · score 800 · pair fading", SOURCE_DIR / source[236.0]["filename"], local_image(captures["afterFinalPair"]["filename"])),
    ])
    write_result_sheet(source237, reveal, stable)

    report = {
        "source": {"url": SOURCE_URL, "video_sha256": SOURCE_VIDEO_SHA256, "audio_sha256": SOURCE_AUDIO_SHA256, "frame_hash_type": "SHA-256 of saved PNG bytes"},
        "local": {"browser": "Chrome 158.0.8127.91 CDP mobile emulation", "viewport_css_px": [392, 853], "device_scale_factor": 1.5, "screenshot_px": [588, 1280]},
        "opening_before_after": before_after,
        "state_comparisons": metrics,
        "result_comparisons": result_metrics,
        "level10_adjacent_spot_check": level10_metrics,
        "source_frame_counts": {"one_second_window_210_240": len(source), "dense_final_sequence_234_3_236_2_at_20fps": len(dense)},
        "touch_replay": [{"piece_id": e["pieceId"], "score": e["resultingScore"], "pieces_remaining": e["remainingPieces"], "angle_before_deg": e["angleBefore"], "release_deg": e["requestedReleaseAngle"], "touch_start_css_px": e["touchStartCssPx"], "touch_end_css_px": e["touchEndCssPx"]} for e in touch["replay"]["touchEvents"]],
        "runtime_errors": touch["replay"]["runtimeErrors"],
        "audio_limit": touch["source"]["sourceAudioLimit"],
        "whole_game_status": "NOT PASSED: gameplay evidence covers Levels 10–11 only; other campaign levels, physical Android touch, complete 3D collision behavior, and source-separated audio remain unverified.",
    }
    (HERE / "pixel-comparison.json").write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps({"opening_before_after": before_after, "states": metrics, "results": result_metrics, "runtime_errors": report["runtime_errors"]}, indent=2))


if __name__ == "__main__":
    main()
