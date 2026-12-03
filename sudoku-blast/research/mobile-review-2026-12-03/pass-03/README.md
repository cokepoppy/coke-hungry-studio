# Sudoku Blast first-level unlock pass — 2026-12-03

## Source anchor

The [current Apple App Store listing](https://apps.apple.com/us/app/sudoku-blast/id1618041797) is version 2.6.8 (Apple lookup release date 2026-11-26). Its description says Arrow Master is an arrow puzzle about observation and directional reasoning, One Line is a one-line spatial-reasoning puzzle, and both unlock after the first Sudoku level.

Current iPhone screenshot 5 shows a horizontal home row of Daily Challenge, Arrow Master, and One Line cards; the latter two have Start labels. Below it, the screenshot shows Sudoku Master, Day Streak, level progress, New Game, and Home/Daily/Statistics navigation. Screenshot 5 was fetched from this official Apple CDN asset:

`https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/9f/31/a0/9f31a01e-d3dc-6d0b-22cc-0862cc33d7be/5.png/320x480bb.jpg`

Its temporary download SHA-256 was `2201af146f7b9ea573886644e0efb1a1bfa83449bf7e5a461f2de559c6711e4c`. The image itself is not copied into the repository.

## Changes

- Added a persisted first-level unlock state. Existing saved Sudoku progress migrates to the unlocked state; a fresh playthrough unlocks after the first non-daily win.
- The first win message names Arrow Master and One Line and points the player back to the home screen.
- Added the three-card Daily Sudoku / Arrow Master / One Line strip after unlock, with blue arrow-puzzle and green one-line previews.

The mini-game cards are informational and do not have Start actions. Store text and screenshot 5 do not expose their actual puzzle boards, input rules, levels, or success states, so gameplay was not invented. The source screenshot's Start buttons remain a known gap.

## Mobile replay

Run with a static server and clean Chrome profile:

```sh
CDP_PORT=<port> APP_ORIGIN=http://127.0.0.1:<server-port> node research/mobile-review-2026-12-03/pass-03/replay.cjs
```

The 2026-12-03 run used Chrome 158.0.8127.91, a 392×854 CSS viewport at DPR 1, and `Input.dispatchTouchEvent` `touchStart`/`touchEnd`. It verified the cards were hidden before the first solve; tapped keypad cells and controls for correct entry, pause/resume, notes/undo, wrong-entry/life restoration and a hint; completed the board with 30 additional correct entries after the hint; observed the board flourish and result dialog; then tapped back to the visible home and confirmed both cards plus persisted unlock state.

The replay record is [`touch-replay-2026-12-03.json`](touch-replay-2026-12-03.json), and the runnable no-dependency harness is [`replay.cjs`](replay.cjs). Captures show the [home before the first solve](home-before-first-solve-392x854-dpr1.png) and [home after unlock](home-after-first-solve-392x854-dpr1.png), plus the existing [gameplay](gameplay-392x854-dpr1-2026-12-03.png), [entry](entry-392x854-dpr1-2026-12-03.png), and [win flourish](win-392x854-dpr1-2026-12-03.png) states. The screenshot hashes are in [`SHA256SUMS.txt`](SHA256SUMS.txt).

This is Chrome mobile touch emulation, not a physical Android-device test.

## Remaining gaps

| Area | Verified | Missing |
|---|---|---|
| Unlock flow | First non-daily Sudoku win, completion message, persistent home cards | The original app's exact transition/animation and whether daily completion counts toward unlock |
| Arrow Master | Name, directional-arrow puzzle theme, home card color/label | Actual board, gestures, rules, level sequence, win/loss flow |
| One Line | Name, one-line spatial puzzle theme, home card color/label | Actual board, tracing rules, gestures, level sequence, win/loss flow |
| Home UI | Official screenshot shows the three-card row and broader home sections | Most of the Sudoku level/home layout, bottom navigation, and card Start interactions are still different or missing |
| Audio | The official YouTube ad mix is known to be promotional | No clean in-game music or isolated entry/error/win sounds; local audio remains original synthesized approximation |

The Google Play YouTube source remains a six-second promotional edit, not a gameplay recording. Its temporary MP4/AAC files are no longer present in the worktree. This pass does not establish 80–90% whole-game fidelity; no overall percentage is claimed.
