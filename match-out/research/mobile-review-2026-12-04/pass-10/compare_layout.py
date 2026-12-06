from __future__ import annotations

import json
import math
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).parent
annotations = json.loads((ROOT / "source-visible-anchors.json").read_text())
source_families = annotations["source"]["families"]
baseline_replay = json.loads((ROOT / annotations["baselineLocalReplay"]).read_text())
candidate_replay = json.loads((ROOT / annotations["localReplay"]).read_text())


def compare_replay(replay: dict, family: str, source_points: list[list[float]]) -> dict:
    local_items = [item for item in replay["openingItems"] if item["family"] == family]
    local_points = [item["center294x640"] for item in local_items]
    topmost_count = sum(item["centerIsTopmost"] for item in local_items)
    distances = [
        [math.hypot(sx - lx, sy - ly) for lx, ly in local_points]
        for sx, sy in source_points
    ]

    @lru_cache(None)
    def solve(source_index: int, used: int) -> tuple[float, tuple[int, ...]]:
        if source_index >= len(source_points):
            return 0.0, ()
        best_cost = float("inf")
        best_path: tuple[int, ...] = ()
        for local_index, distance in enumerate(distances[source_index]):
            bit = 1 << local_index
            if used & bit:
                continue
            remainder, path = solve(source_index + 1, used | bit)
            cost = distance + remainder
            if cost < best_cost:
                best_cost = cost
                best_path = (local_index,) + path
        return best_cost, best_path

    if len(local_items) < len(source_points):
        raise ValueError(f"Need more local {family} items than source anchor points")
    _, assignment = solve(0, 0)
    unique_distances = [distances[i][j] for i, j in enumerate(assignment)]
    nearest_distances = [min(row) for row in distances]
    source_centroid = [sum(point[axis] for point in source_points) / len(source_points) for axis in (0, 1)]
    local_centroid = [sum(point[axis] for point in local_points) / len(local_points) for axis in (0, 1)]
    centroid_offset = [local_centroid[i] - source_centroid[i] for i in (0, 1)]
    return {
        "viewportCssPx": replay["viewportCssPx"],
        "localDomObjectCount": len(local_items),
        "localCenterIsTopmostCount": int(topmost_count),
        "localCentroid294x640": [round(value, 2) for value in local_centroid],
        "centroidOffsetLocalMinusSourcePx": [round(value, 2) for value in centroid_offset],
        "centroidDistancePx": round(math.hypot(*centroid_offset), 2),
        "nearestCenterMeanPxWithReuse": round(sum(nearest_distances) / len(nearest_distances), 2),
        "uniqueCenterPairMeanPx": round(sum(unique_distances) / len(unique_distances), 2),
        "uniqueCenterPairMedianPx": round(sorted(unique_distances)[len(unique_distances) // 2], 2),
    }


result: dict[str, object] = {
    "source": {
        "file": annotations["source"]["file"],
        "timeSeconds": annotations["source"]["decodedTimeSeconds"],
        "dimensions": annotations["source"]["dimensions"],
        "visibleCenterAnnotationUncertainty": "Manual centers, approximately ±4 px; this counts identifiable visible object centers, not total source board pieces.",
    },
    "coordinateSpace": "DOM object centers mapped from 390×844 CSS px to the 294×640 source frame by independent axis scaling.",
    "baseline": annotations["baselineLocalReplay"],
    "candidate": annotations["localReplay"],
    "sourceVisibleCenterCountsByFamily": {family: len(points) for family, points in source_families.items()},
    "families": {},
    "interpretation": "Anchor distances assign each manually annotated source center to a distinct local object center of the same family. Local nodes can be partly occluded. CenterIsTopmost is a DOM hit-test observation at the local node center, not a semantic segmentation count. This comparison measures one inferred sample layout; it does not assess source 3D materials or whole-game similarity.",
}

for family, source_points in source_families.items():
    baseline = compare_replay(baseline_replay, family, source_points)
    candidate = compare_replay(candidate_replay, family, source_points)
    result["families"][family] = {
        "sourceVisibleCenterEstimate": len(source_points),
        "sourceCentroid294x640": [round(sum(point[i] for point in source_points) / len(source_points), 2) for i in (0, 1)],
        "baseline": baseline,
        "candidate": candidate,
        "uniqueCenterPairMeanImprovementPx": round(baseline["uniqueCenterPairMeanPx"] - candidate["uniqueCenterPairMeanPx"], 2),
    }

(ROOT / "layout-comparison.json").write_text(json.dumps(result, indent=2) + "\n")
print(json.dumps(result, indent=2))
