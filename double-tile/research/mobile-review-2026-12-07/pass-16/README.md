# Double Tile source-visible card pass — 2026-12-08 (Pass 16)

## Decision

**Not passed for the requested 80–90% whole-game fidelity.** This pass improves one Level 2 opening frame and verifies touch/offline behavior, but the board still has obvious composite artifacts and most screens, levels, rules, animation and source-matched audio are not verified.

## Reference and method

- Reused the KHG Levels 1–20 recording frame documented in Pass 12: requested 12.6817 s, decoded at 12.681656 s, PTS `1141349/90000`, native 346×640, SHA-256 `039f6511fb21273666e17989a6e439a8642943c8936da183c9d7fe7bf3a49b85`. The frame is from the [KHG YouTube recording](https://www.youtube.com/watch?v=SMKgqPO_QaE); the [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.mahjong) and [App Store listing](https://apps.apple.com/us/app/mahjong-tile-match/id1601883180) were consulted for game identity and public gameplay description. No new official game recording or isolated audio source was found in this pass.
- Compared source, Pass 15 and Pass 16 captures at the same native 346×640 viewport, with no alignment or color correction. `comparison.json` records raw RGB MAE and a channel-delta threshold diagnostic. These are error measurements, not percentages of similarity.
- Applied source-frame regions to 11 additional visible local fixture IDs: `0, 1, 4, 10, 12, 13, 14, 15, 16, 27, 34`. The Level 2 opening now has 39 of 56 local fixture cards assigned source-visible art; 31 use a crop from the full frame and 8 use existing isolated PNG crops. Local fixture IDs are not source game IDs. Crop rectangles and map assumptions are retained in Pass 12's `source-visible-board-map.json` and in `game.js`.

## Same-frame measurements

| Region | Pass 15 RGB MAE | Pass 16 RGB MAE | Change |
|---|---:|---:|---:|
| Full frame | 26.6298 | 20.2807 | −6.3491 |
| Board | 39.1476 | 27.9631 | −11.1845 |
| Tile footprint | 40.9400 | 28.9149 | −12.0251 |
| Annotated front stack | 29.9292 | 21.4063 | −8.5229 |
| Newly mapped crop union | 58.7316 | 8.6643 | −50.0673 |

HUD and booster crops did not change (`9.8525` and `21.4758` respectively). The newly mapped source crop regions now align much more closely, but the composite screenshot still shows crop seams and pixels from neighboring/overlapping cards. The remaining board MAE is high, and a same-state image comparison covers only this single opening frame. See [the source / before / after sheet](source-before-after-sheet.png), [metrics](comparison.json), [source frame](source-12.6817s.png), and [local capture](local-after-346x640.png).

## Mobile and offline checks

- Chrome 158 Headless touch emulation at 390×844 CSS px / DPR 1, with touch enabled, hit-tested a newly source-framed exposed card (local ID 0), selected and deselected it, then selected source-framed local ID 31 and paired it with ID 47. Tiles changed `56→54`, score reached `240`, Matches changed to `4`, and no runtime errors were recorded. `touch-pair.json` and screenshots retain the trace. This is browser emulation, not a physical Android phone.
- A fresh browser profile installed service-worker cache `double-tile-shell-v44`, loaded all eight isolated crops plus the full source frame, then ran with network disabled. The offline opening had 56 tiles, 39 source-art fixture IDs and 31 source-frame fixture IDs; tile 0 remained touch-selectable and pair 31+47 cleared to 54 tiles / score 240 / Matches 4, with zero runtime errors. See `offline-check.json` and `offline-level2-source-frame-pair-390x844.png`.

## Remaining gaps

- The 17 other Level 2 fixture cards are not assigned recovered source pixels; the exact hidden board order, full blocker graph, source IDs and later board states remain unknown. Some direct screenshot crops include nearby card-edge pixels and visibly create seams, so the 39-card mapping is not a clean asset reconstruction.
- The 346×640 board error remains `27.9631/255`; this raw error cannot support an 80–90% claim. No other source screen has a same-frame comparison in this pass.
- Tutorial, home, result, boosters, failure/recovery, complete level catalog, later scoring, complete animation timing and Android-device behavior remain partially approximated or unverified.
- The recording contains mixed game audio and recording noise; no isolated music/effect/voice stems were available. This pass changed no audio and does not claim a sound match.

No deployment is recommended from this pass. Revisit crop isolation and recover the full source board/state sequence before a release decision.
