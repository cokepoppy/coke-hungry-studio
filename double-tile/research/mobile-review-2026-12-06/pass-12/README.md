# Double Tile! — Level 2 source-layout pass 12

Date: 2026-12-06 · branch `codex/double-tile`

## Source and scope

The comparison uses KHG's third-party [Levels 1–20 recording](https://www.youtube.com/watch?v=SMKgqPO_QaE), frame `12.681656s`, PTS `1141349/90000`, 346×640, SHA-256 `039f6511fb21273666e17989a6e439a8642943c8936da183c9d7fe7bf3a49b85`. The retained source PNG and prior annotations are in [Pass 10](../../../../research/mobile-review-2026-12-04/pass-10/README.md). The source images from 12.68–18s in Pass 07 show score/combo transitions; the local touch run below checks the same sampled HUD states, but it does not identify the source game's tapped tile IDs.

## What changed

- Added a per-card visible-source map with 39 local fixture IDs, source rectangles, before/after DOM rectangles, face/rectangle confidence, and notes. Local fixture IDs are not claimed to be source-game IDs. Covered faces and unobserved deal data remain unknown.
- Repositioned Level 2's visible irregular front stack and mapped several source-visible lower faces. Level 2 cover and side-blocking now use source-rectangle intersections for these mapped cards, while retaining logical layer order for unknown cards. This is a geometry approximation from one compressed third-party frame, not a recovered source cover graph.
- Kept all captures and scripts in this pass directory. Pass 10 and Pass 11 evidence files were not changed.

## Measurements

`compare_pass12.py` compares the pre-edit Pass 11 rendering copied to `local-before-346x640.png` with the new 346×640 capture. It applies no alignment or color correction. RGB MAE is an error measure on a 0–255 channel scale, not a similarity percentage.

| Region | Before RGB MAE | After RGB MAE | Low-delta pixel fraction before → after |
|---|---:|---:|---:|
| Full frame | 47.1160 | 45.8080 | 0.432212 → 0.435784 |
| Board | 75.2369 | 72.9353 | 0.163084 → 0.169337 |
| Tile footprint | 79.7715 | 77.2855 | 0.127646 → 0.134781 |
| Mapped lower stack | 82.5464 | 79.2408 | 0.127642 → 0.137083 |

The board MAE falls by 2.3016 points, while the source board still has substantial art, overlap, and face-order differences. This is a measured local improvement, not evidence of 80–90% whole-game fidelity.

## Touch replay and limits

The dedicated port 19261 CDP session at 390×844 cleared three pairs with touchStart/touchEnd events: Snowman IDs 30+49, H-blue IDs 31+47, and V IDs 19+45. The tile count moved 56→54→52→50; score `0→240→240→520`; visible Matches `3→4→5→4`; runtime errors `[]`. The selected local pairs use faces visible in the source opening. This is Chrome touch emulation on desktop, not a physical handset test. The v36 service worker did not control this capture, so Pass 12 makes no offline-reload claim.

The source is a mixed third-party video track; separable original music and effects remain unavailable. Exact source tile identities, hidden-face map, later level maps, general scoring, full cover rules, and original audio remain unresolved.

**Fidelity decision: not passed for the requested 80–90% target.**
