# Double Tile Level 1 → 2 touch replay — 2026-12-03

## Scope and reference boundary

This reruns the deterministic Level 1 tutorial and Level 2 Combo 3 slice on the local build. The gameplay source is KHG's [Levels 1–20 recording](https://www.youtube.com/watch?v=SMKgqPO_QaE), previously indexed at Level 2 source timeline 14.0, 15.0, 17.0, 17.2, 17.6, and 18.0 seconds. The source MP4 and source frame PNGs are absent from this worktree, so this pass does not re-decode PTS or perform a source/local pixel diff.

The first-party [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.mahjong) confirms pair matching, Hint/Shuffle, levels, offline play, and a calm audio/visual theme. It does not publish the Level 2 board or rules.

## Replay method and result

- Chrome 158.0.8127.91, mobile viewport 346×640 CSS px, DPR 1, CDP touch start/end events at live tile centers. This is browser emulation, not a physical Android handset.
- Fresh Level 1 state, Music and Sound Effects disabled, HTTP cache disabled, service worker bypassed.
- Tapped the three Level 1 tutorial pairs in sequence. The result overlay read **Well Done**, **720**, and **Level 2**.
- Level 2 fixture: 56 tiles, 26 exposed; legal pairs `[0,14]`, `[1,30]`, `[2,4]` yielded **240 → 360 → 520**, with Combo 3 on the third pair. Only the first and third totals are source-recorded anchors; 360, seed `15729`, and this board map remain local reconstruction data.
- Combo capture request offsets from the second touch were 223 ms, 602 ms, and 1,003 ms. The banner was visible in the first two and hidden in the third. No uncaught runtime exceptions.

The replay also corrected its own timing race. The application adds score as soon as a pair begins, but its tile-clear/reflow takes 280 ms. The earlier harness read `aria-label` availability before that reflow completed and once rejected tile 2 at roughly 270 ms. It now waits for `.is-clearing` to end before the next-pair check, while capturing the Combo frames at the intended offsets. This was a harness race; the replay passed after the correction.

## Artifacts

- [`touch-trace.json`](touch-trace.json): browser/version, viewport, all touch actions, board geometry, score steps, capture request/return offsets, and exception count.
- [`level2-initial.png`](level2-initial.png), [`level2-after-pair1.png`](level2-after-pair1.png), and the three Combo captures preserve the local states.
- [`SHA256SUMS.txt`](SHA256SUMS.txt) records each artifact hash.
- The repeatable script is [`../pass-03/replay.mjs`](../pass-03/replay.mjs).

**Decision: still not passed at 80–90% fidelity.** This verifies a local touch sequence and timing. Without the source frame pixels and exact Level 2 state, it cannot verify whole-screen similarity or exact level logic.
