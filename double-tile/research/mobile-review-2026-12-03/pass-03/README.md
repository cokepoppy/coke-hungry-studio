# Level 2 deterministic replay and Combo 3 timing — 2026-12-03

## Reference and evidence boundary

- First-party reference: [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.mahjong), updated 2026-12-01. It confirms pair matching and Hint/Shuffle, and currently exposes 15 screenshots. It does not publish the Level 2 tile map, pair availability, or score schedule.
- Gameplay reference: [Double Tile! - Levels 1–20](https://www.youtube.com/watch?v=SMKgqPO_QaE), KHG, published 2026-01-26. Prior review records source SHA-256 `a782ff2f674be95be1f8f5d7e7787f0f707e1cd4da2d2d2fc7148e1b649a9abd`, 346×640, 29 fps, 1,254.8 s.
- The source MP4 and the temporary PTS manifest are absent from this worktree. The source frame timeline seconds and PNG hashes from the earlier pass are listed in [`source-frame-index.json`](source-frame-index.json), with `ptsSeconds: null`. This pass did not recover exact PTS or re-decode those frames. The original frame PNGs are not committed.
- The source checkpoints available for this comparison are 14.0 s `+240` transient, 15.0 s settled score 240, 17.0 s score 520 / `COMBO 3`, 17.2 s mascot/sparkles visible, 17.6 s still visible, and 18.0 s gone. Their individual hashes are in the source frame index. Only the 240 first-pair and 520 third-match totals are score anchors; no general formula is known.

## Change

Level 2's generated face sequence now uses a fixed local replay seed (`15729`) so repeated checks start from the same reconstructed tile arrangement. The seed was selected to preserve the previous local trace's first three touch pairs; it is **not** a recovered source-game seed or exact board. Later levels still use the existing generator.

The Combo 3 banner and mascot animation were lengthened from 680 ms to 980 ms. The source samples show the effect still present around 600 ms and gone by about 1,000 ms. The tile icons, character illustration, and detailed animation curve remain approximations.

## Mobile touch replay

Chrome 158 headless, Android-style mobile emulation, 346×640 CSS px / DPR 1. The replay used CDP `Input.dispatchTouchEvent` start/end events at live tile centers. It used a fresh local save and bypassed the service worker/cache so the changed JavaScript loaded; this is not a physical Android Chrome or offline check.

The full Level 1 tutorial path returned `Well Done`, score 720, and advanced to Level 2. The deterministic Level 2 board had 56 tiles and 26 currently available tiles. Three legal pairs produced:

| Pair | Tiles | Score | Matches |
|---|---|---:|---:|
| 1 | Reindeer 0 + 14 | 0 → 240 | 1 |
| 2 | Snowflake 1 + 30 | 240 → 360 | 2 |
| 3 | Tree 2 + 4 | 360 → 520 | 3, Combo 3 visible |

The 360 intermediate score is local reconstruction only. Runtime exception count was 0. Full coordinates, states, and local screenshot hashes are in [`touch-trace.json`](touch-trace.json); [`replay.mjs`](replay.mjs) reproduces this local touch sequence when the local page and CDP port are available. File hashes are independently checked in [`SHA256SUMS.txt`](SHA256SUMS.txt).

The original Combo 3 capture request was made 235 ms, 600 ms, and 1,009 ms after the second touch ended. The banner was visible in the first two captures and hidden in the last. The later [pass-05 replay](../pass-05/README.md) corrects a stale-availability race in this harness and stores a fresh set of local screenshots and hashes; use pass 05 for current replay timing.

## Visual comparison and unresolved gaps

At Level 2, the local `#board` element measures x=50, y=94.819, w=246, h=508.234. The union of the 56 rendered tile rectangles measures x=50, y=94.819, w=216, h=474.219. The previous pass estimated the source stack at roughly x=51–295, y=95–568, but retained no source PNG with which to re-check the boundary. That estimate may refer to the board container rather than visible tile edges, so it is not a same-primitive comparison; the apparent 28 px horizontal difference remains a gap to investigate. No pixel IoU or full-screen similarity score is claimed.

Still open: exact Level 2 tile arrangement and source PTS, source-matched tile illustrations and character art, full later level layouts and progression, complete scoring/booster rules, physical Android behavior, and isolated original music/effects. The third-party video's audio is mixed and cannot identify individual source cues.

**Status: Not passed at 80–90% fidelity.** This pass makes one observed gameplay slice repeatable and aligns the observed first/third score checkpoints and broad Combo 3 visibility window. It does not prove whole-game fidelity.
