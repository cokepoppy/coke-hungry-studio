from __future__ import annotations

import json
import math
import random
from pathlib import Path

ROOT = Path(__file__).parent
annotations = json.loads((ROOT / "source-visible-anchors.json").read_text())
source = annotations["source"]["families"]

# These affine coefficients are fitted from the fresh 390×844 baseline CDP
# capture; they reconstruct actual DOM centers within 0.02 source px.
X0, XCOL, XLAYER, XJITTER = 26.71034583, 39.46649128, 3.76902018, 45.89231439
Y0, YROW, YLAYER, YJITTER = 261.20329271, 43.85427060, -4.55050056, 46.15899415
FILLERS = ["Carrot", "Corn", "Broccoli", "Egg"]


class JsRandom:
    def __init__(self, seed: int):
        self.value = seed & 0xFFFFFFFF

    def __call__(self) -> float:
        self.value = (self.value + 0x6D2B79F5) & 0xFFFFFFFF
        n = self.value
        n = ((n ^ (n >> 15)) * (n | 1)) & 0xFFFFFFFF
        n = (n ^ ((n + (((n ^ (n >> 7)) * (n | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF)) & 0xFFFFFFFF
        return ((n ^ (n >> 14)) & 0xFFFFFFFF) / 4294967296


def shuffle(values: list, rng: JsRandom) -> list:
    values = values[:]
    for index in range(len(values) - 1, 0, -1):
        swap = int(rng() * (index + 1))
        values[index], values[swap] = values[swap], values[index]
    return values


def seeded_layout(seed: int) -> dict[str, list[tuple[float, float]]]:
    rng = JsRandom(seed)
    surface = [(row + 1, col, 1) for row in range(3) for col in range(7)]
    base = [(row, col, 0) for row in range(6) for col in range(7)]
    cells = shuffle(surface, rng) + base
    groups = [["Bunny"] * 3 for _ in range(6)]
    for index in range(15):
        groups.append([FILLERS[index % len(FILLERS)]] * 3)
    pieces = [piece for group in groups[:2] for piece in group]
    remainder = [piece for group in groups[2:] for piece in group]
    pieces += shuffle(remainder, rng)
    locations: dict[str, list[tuple[float, float]]] = {}
    for (row, col, layer), family in zip(cells, pieces):
        _tilt = round((rng() - 0.5) * 44)
        jitter_x = (rng() - 0.5) * 1.08
        jitter_y = (rng() - 0.5) * 0.9
        _visual_scale = 0.84 + rng() * 0.32
        point = (
            X0 + col * XCOL + layer * XLAYER + jitter_x * XJITTER,
            Y0 + row * YROW + layer * YLAYER + jitter_y * YJITTER,
        )
        locations.setdefault(family, []).append(point)
    return locations


def score(seed: int) -> tuple[float, dict[str, float]]:
    local = seeded_layout(seed)
    per_family: dict[str, float] = {}
    for family, source_points in source.items():
        candidates = local[family]
        distances = [min(math.hypot(sx - lx, sy - ly) for lx, ly in candidates) for sx, sy in source_points]
        per_family[family] = sum(distances) / len(distances)
    return sum(per_family.values()) / len(per_family), per_family


BASELINE = 0x4D4F5532
baseline_score, baseline_families = score(BASELINE)
rng = random.Random(20261204)
seeds = [rng.getrandbits(32) for _ in range(30000)]
seeds.append(BASELINE)
best = sorted(((*score(seed), seed) for seed in seeds), key=lambda item: item[0])[:10]
report = {
    "method": "Seed search for manual same-family visible anchors, with replacement for each source point. This is a deterministic level layout search, not a scoring/randomness claim about the source game.",
    "candidateCount": len(seeds),
    "sourceAnnotations": "source-visible-anchors.json; approximate centers ±4 px",
    "baselineSeedHex": hex(BASELINE),
    "baselineMeanNearestDistancePx": round(baseline_score, 3),
    "baselineByFamilyMeanNearestPx": {key: round(value, 3) for key, value in baseline_families.items()},
    "bestCandidates": [
        {
            "seedHex": hex(seed),
            "meanNearestDistancePx": round(total, 3),
            "byFamilyMeanNearestPx": {key: round(value, 3) for key, value in families.items()},
        }
        for total, families, seed in best
    ],
    "warning": "Single-frame anchor fitting can overfit one source sample. Compare the rendered frame and preserve a regular/replayable gameplay sequence before accepting a candidate.",
}
(ROOT / "seed-search-results.json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps(report, indent=2))
