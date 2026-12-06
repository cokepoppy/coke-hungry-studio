# Double Tile! — Pass 11 source-visible Level 2 faces

Date: 2026-12-06 · branch `codex/double-tile`

## Source and change

- The pixel reference is the KHG third-party [Levels 1–20 video](https://www.youtube.com/watch?v=SMKgqPO_QaE), not a first-party capture. This pass reuses the exact 346×640 opening frame at requested 12.6817 s, decoded 12.681656 s, PTS `1141349/90000`, SHA-256 `039f6511fb21273666e17989a6e439a8642943c8936da183c9d7fe7bf3a49b85` from Pass 10.
- The eight source front cards from Pass 10 remain unchanged. This pass assigns 21 additional identifiable faces to deterministic local Level 2 fixture tiles. The map records the source rectangle and confidence for each face in [`source-face-assignments.json`](source-face-assignments.json). New blue snowflake-orb and red/green stocking vectors reflect faces visible in the frame. Covered/unreadable faces stay generated; balancing swaps only unassigned tiles to retain even counts and a playable local fixture.
- Local IDs are fixture IDs, not recovered original game IDs. No full cover graph, tile count, hidden face or deal algorithm is inferred from this single frame.

## Same-frame measurement

The [comparison sheet](source-before-after-sheet.png) places the unchanged source, Pass 10 local baseline and this local rendering side by side at 346×640. The script uses the same source PTS and fixed regions without alignment or color correction. Raw RGB MAE changes:

| Region | Pass 10 baseline | Pass 11 | Change |
|---|---:|---:|---:|
| Full frame | 47.7155 | 47.1160 | −0.5995 |
| Board | 76.2932 | 75.2369 | −1.0563 |
| Tile footprint | 80.9101 | 79.7715 | −1.1386 |
| Annotated front-stack crop | 73.0243 | 73.0925 | +0.0682 |

The additional assignments improve broad board/tile regions modestly but slightly worsen the already-annotated top stack crop. These measurements are error diagnostics, not similarity percentages; the board remains visibly different and fidelity is **NOT PASSED**.

## Touch replay

- Chrome 158 Headless CDP emulated a 390×844 viewport at DPR 1 with one touch point. The replay chooses exposed pairs whose center is physically hit-testable, taps three pairs, and verifies score/counter states `0→240→240→520` and `3→4→5→4`; tile count goes `56→50` with no JavaScript runtime exceptions.
- The tested pairs are local `V` (`19+34`), `ornament` (`25+43`), and `snowflake` (`26+40`). The source video supports the score/counter checkpoints, but does not establish these local tile IDs or pair sequence.
- The active worker used cache `double-tile-shell-v35` in this run but did not control the opening page at its checkpoint; Pass 11 does not claim an offline v35 reload. Pass 10's cache result remains specific to v34. This is desktop Chrome mobile/touch emulation, not a physical Android handset.

Touch traces and state screenshots are in [`touch-replay-390x844.json`](touch-replay-390x844.json). [`touch-replay-390x844.mjs`](touch-replay-390x844.mjs) and [`capture-opening.mjs`](capture-opening.mjs) reproduce the checks using a dedicated local Chrome profile/debug port. [`compare_pass11.py`](compare_pass11.py) regenerates comparison diagnostics.

## Audio and remaining gap

No audio code changed. The source segment is a mixed third-party recording with no isolated original music, clear, combo or voice stems; the local synthesized audio remains unverified against source timbre and cue timing. Exact board overlap/layout, remaining source face artwork, campaign levels, booster details, source-complete win/loss behavior, physical Android Chrome, and original audio are unresolved. **This pass is a small source-frame face improvement, not 80–90% whole-game fidelity.**
