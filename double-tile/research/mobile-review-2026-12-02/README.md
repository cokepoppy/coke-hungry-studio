# Double Tile! mobile touch review — 2026-12-02

## Setup and method

- Chrome 158.0.8127.91, Android 14 / Pixel 7a user-agent, mobile viewport 346×640 CSS pixels, device scale factor 1. This matches the third-party recording's 346×640 frame size; it is a desktop Chrome emulation, not a physical phone.
- Touches were sent as Chrome DevTools Protocol `Input.dispatchTouchEvent` start/end pairs at the centers of rendered tile buttons. Each point was measured from that button's current on-screen bounds immediately before the touch. No DOM `.click()` calls were used for the gameplay path.
- Fresh local storage was used. The local board is randomized outside the fixed Level 1 tutorial. The local screenshot sequence and browser-observed state are in [`touch-trace.json`](touch-trace.json).
- Source review: [third-party Levels 1–20 recording](https://www.youtube.com/watch?v=SMKgqPO_QaE), not an official Hungry Studio video. The source movie remains outside Git; the committed PNGs below are local build screenshots only.

## Touch sequence and outcome

| Step | Touches / state | Reference comparison |
|---|---|---|
| Level 1 opens | Six tiles; upper lotus pair highlighted, hand points at the right lotus. | Source at 4.0 s shows the same six-tile teaching setup, including Skip and the upper-tile prompt. |
| Upper pair | Tapped lotus tiles 4 and 5. After the transient +7 phase, the score settled at 240; four lower tiles remained and the instruction advanced. | Source at 5.0 s shows +7 and the side-tile instruction; at 6.0 s the score is 240 and the instruction reads “Match Identical Tiles!”. |
| Side pair | Tapped exposed edge T tiles 0 and 3; score 398, two butterfly tiles remained. | Source at 7.0 s shows score 398 and the separated butterfly pair. |
| Final pair | Tapped butterfly tiles 1 and 2; the result overlay opened with “Well Done”, score 720, and Level 2 CTA. | Source at 8.0 s begins the same victory transition and displays “Well Done”; the score settles at 720 in the following frames. |
| Level 2 (initial pass) | Tapped three exposed matching pairs. The local score reached 87 and the illustrated Combo 3 overlay appeared on the third pair. | Source frame samples at 14.0–17.6 s show 240 at the first settled checkpoint and 520 at Combo 3; the initial local score formula did not match these values. |
| Level 2 (score follow-up) | On a fresh run, tapped three available matching pairs. Local settled scores were 240, 360, and 520; Combo 3 appeared on the third pair. | This matches the two recorded score anchors (240 after the first pair and 520 at Combo 3) on a different randomized board. The middle 360 and local increments are not claimed as source rules. See [calibrated screenshot](local-level2-combo3-calibrated.png) and `touch-trace.json`. |

The Level 1 tutorial was therefore exercised to completion by touch, including the intended edge-pair order. The HUD deliberately remains at Matches 1 for this source tutorial, matching the sampled tutorial frames. The Level 2 test confirms three valid matches, score updates, and the Combo 3 trigger; it does not prove that later level layouts or scoring are exact.

## Saved screenshots

All screenshots are 346×640 PNGs. Their SHA-256 hashes are recorded for reproducibility.

| Local view | SHA-256 |
|---|---|
| [Home](local-home.png) | `e17d3e0a97e8f5df65700ef5a400e9865234891f140f5ae5880851fd1c4bfb38` |
| [Level 1 tutorial](local-level1-tutorial.png) | `7b939d7432e97f15a5c5924841dc39d915c5e4f6fe1e3a136913e77ee6e5f118` |
| [Level 1 after upper pair](local-level1-after-top-pair.png) | `0a09ade1b46ad163cc151abc254e32d2c9c38a037caddc69385566ec53e1e6dc` |
| [Level 1 after side pair](local-level1-after-side-pair.png) | `146b02708c281119d8043fa42306a24cf868974de5fa045d06e9d48bbc616c77` |
| [Level 1 result](local-level1-result.png) | `3d5ff2427819cdac7d1bc8cbee57f1e707db227302d5a475fa04eaad60076d36` |
| [Level 2 board](local-level2-board.png) | `f51a85ee77dc26cf93ca86307553a63920f61f7ba0f36d430f61be7b3869c55e` |
| [Level 2 Combo 3](local-level2-combo3.png) | `94ecafbf46e44bc547458ce84be930d9e4cc856f626921fc76be361a7f220787` |
| [Level 2 Combo 3 after score calibration](local-level2-combo3-calibrated.png) | `f7db566dcae4fd56cf775da93e358116717823705d5dc8202e601831645996b1` |

## Confirmed remaining gaps

- The initial local score formula produced 87 after three pairs on a different randomized board. The score follow-up now matches the source's sampled 240 first-pair and 520 Combo 3 checkpoints; local increments and the general formula remain unverified.
- The new mascot is original inline SVG art and the combo word/three-count, position, shadow, and brief sparkle motion approximate the sampled effect. It is not the source character asset or a frame-exact animation.
- Level 2 has the measured board footprint and layer count, but tile coordinates and holiday/letter artwork remain generated approximations. Other levels and end-state transitions were not audited here.
- Source audio is a third-party capture with music and effects mixed together. This pass did not isolate or compare individual source cues; local sound remains synthesized.
- Only Chrome mobile emulation was checked; physical Android/iOS devices and their audio output were not checked. No automated test suite was run; `node --check` and `git diff --check` passed.
