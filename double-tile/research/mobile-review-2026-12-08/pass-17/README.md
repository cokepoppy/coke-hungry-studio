# Double Tile source-frame coverage pass — 2026-12-08 (Pass 17)

## Decision

**Not passed for the requested 80–90% whole-game fidelity.** This pass reduces the opening-frame board difference with 17 additional frame crops and rechecks touch/offline play. The crop composition still has visible seams, the newly mapped faces remain unidentified, and one opening frame cannot verify the whole game. Do not publish this build as a fidelity-complete game.

## Source and scope

- Source still: KHG Levels 1–20 gameplay recording at [YouTube](https://www.youtube.com/watch?v=SMKgqPO_QaE), requested `12.6817s`, decoded `12.681656s`, PTS `1141349/90000`, native `346×640`, SHA-256 `039f6511fb21273666e17989a6e439a8642943c8936da183c9d7fe7bf3a49b85`.
- The [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.mahjong) remains the public product reference; no new official source recording or isolated audio stems were found for this pass.
- Added frame crops for local fixture IDs `2, 3, 5–9, 11, 17, 18, 20–23, 25, 26, 29`. Their rectangles follow the visible five-column base grid in the source still. The recording does not make these tile identities reliably readable, so the face assignments remain unknown and these local IDs are not source game IDs.
- Level 2 now uses source pixels on all 56 local fixtures: 48 crops of the full source frame and 8 previously isolated card crops. The 17 added rectangles are layout/crop anchors, not recovered original per-card assets. Frame crops inherit nearby/occluding pixels from the screenshot, so their composite still has cut edges and seams.

## Same-frame measurements

Captured Pass 16 and Pass 17 at the same native `346×640`, DPR 1, with direct RGB comparison and no alignment or color correction. MAE is an error diagnostic, not a similarity percentage.

| Region | Pass 16 MAE | Pass 17 MAE | Change |
|---|---:|---:|---:|
| Full frame | 20.2807 | 13.6085 | −6.6722 |
| Board | 27.9631 | 16.2087 | −11.7544 |
| Tile footprint | 28.9149 | 16.2525 | −12.6624 |
| Annotated front stack | 21.4063 | 10.4568 | −10.9495 |
| Lower stack | 31.7615 | 20.0012 | −11.7603 |
| Newly mapped crop union | 42.6465 | 8.7623 | −33.8842 |

HUD (`9.8525`) and boosters (`21.4758`) are unchanged. The drop is driven by source pixels covering the 17 added rectangles. It does not establish 80–90% overall fidelity. See [comparison.json](comparison.json), [source / Pass 16 / Pass 17 sheet](source-before-after-sheet.png), [source still](source-12.6817s.png), and [Pass 17 capture](local-after-346x640.png).

## Mobile touch and offline evidence

- Chrome 158 touch emulation at `390×844`, DPR 1. It hit-tested and selected the source-framed ID 0, then tapped the exposed edge of ID 31 and matched ID 47. The board changed `56→54` tiles, score reached `240`, Matches showed `4`, and there were no runtime errors. This is browser touch emulation, not a physical Android phone. Trace: [touch-pair.json](touch-pair.json); screenshots: [selected](local-390x844-source-frame-selected.png) and [pair cleared](local-390x844-source-frame-pair-cleared.png).
- Offline check installed `double-tile-shell-v45`, loaded the 56-card opening and the frame/eight isolated crop assets with network disabled, then cleared the same pair. It reached `54` tiles / score `240` / Matches `4`, with no runtime errors. See [offline-check.json](offline-check.json) and [offline pair screenshot](offline-level2-source-frame-pair-390x844.png).

## Remaining gaps

- The 17 added faces are not identified; local board IDs and grid anchors do not prove the source board's exact hidden tile order, blocker graph, or move sequence.
- Screenshot crops still carry edge pixels from neighboring/overlapping cards. The opening and pair-cleared screenshots visibly retain crop seams/ghosted partial art; the MAE improvement must not be treated as a percentage score.
- This pass did not compare or alter music, effects, and voice audio. The available video has mixed game audio and recording noise, without isolated stems.
- Home/tutorial/result screens, boosters and recovery states, later boards, rule/scoring progression, animation timing, and physical Android behavior are not verified against a complete source path.

No deployment is recommended from this pass. Next useful work is clean, isolated per-card art and additional source states; continue to keep the whole-game fidelity decision **NOT PASSED**.
