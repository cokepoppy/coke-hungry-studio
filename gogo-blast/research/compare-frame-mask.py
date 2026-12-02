#!/usr/bin/env python3
"""Compare colored Level 4 board masks in two same-size 290×640 screenshots."""

import argparse
from pathlib import Path

import numpy as np
from PIL import Image


def read_mask(path: Path) -> np.ndarray:
    image = Image.open(path).convert("HSV")
    if image.size != (290, 640):
        raise ValueError(f"{path}: expected 290×640, got {image.width}×{image.height}")
    hsv = np.asarray(image)
    hue, saturation, value = hsv[:, :, 0], hsv[:, :, 1], hsv[:, :, 2]
    game_hues = (
        ((hue >= 125) & (hue <= 170))
        | (hue < 12)
        | (hue > 235)
        | ((hue >= 10) & (hue <= 45))
        | ((hue >= 82) & (hue <= 125))
    )
    mask = (saturation > 65) & (value > 90) & game_hues
    mask[:180] = False
    mask[480:] = False
    return mask


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="source video frame PNG")
    parser.add_argument("local", type=Path, help="local mobile Chrome screenshot PNG")
    args = parser.parse_args()
    source = read_mask(args.source)
    local = read_mask(args.local)
    intersection = np.logical_and(source, local).sum()
    union = np.logical_or(source, local).sum()
    score = intersection / union if union else 1.0
    print(f"colored board mask: source={source.sum()} local={local.sum()} intersection={intersection}")
    print(f"unregistered pixel IoU: {score:.3f} ({score * 100:.1f}%)")
    source_neighborhood = np.zeros_like(source)
    local_neighborhood = np.zeros_like(local)
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            source_neighborhood[
                max(0, dy):min(640, 640 + dy), max(0, dx):min(290, 290 + dx)
            ] |= source[
                max(0, -dy):min(640, 640 - dy), max(0, -dx):min(290, 290 - dx)
            ]
            local_neighborhood[
                max(0, dy):min(640, 640 + dy), max(0, dx):min(290, 290 + dx)
            ] |= local[
                max(0, -dy):min(640, 640 - dy), max(0, -dx):min(290, 290 - dx)
            ]
    precision = np.logical_and(local, source_neighborhood).sum() / local.sum()
    recall = np.logical_and(source, local_neighborhood).sum() / source.sum()
    tolerant_f1 = 2 * precision * recall / (precision + recall) if precision + recall else 1.0
    print(f"2 px tolerant path F1: {tolerant_f1:.3f} ({tolerant_f1 * 100:.1f}%)")


if __name__ == "__main__":
    main()
