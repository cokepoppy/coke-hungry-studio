# Zoodoku first-dog tutorial pass — 2026-12-04

## Source and observed gap

The official [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.zoodoku) describes exactly one animal in every row, column and colored region, and forbids animals from touching diagonally. It currently exposes 18 store screenshots and says the app supports daily puzzles and offline play.

The tutorial timing comes from the third-party [IOSTouchplayHD gameplay upload](https://www.youtube.com/watch?v=7kaByCyzFGA), not a developer channel. The 00:06–00:12 segment asks the player to double-tap to place the first dog; 00:14–00:20 demonstrates hand-drawn X marks and explains that dogs need space. The former local tutorial reused the Level 1 seed with its given dog already visible, so it asked for another placement instead of the first one. It also dismissed onboarding immediately after a swipe and could leave the “tap again” toast over the next instruction.

## Changes

- The first-run tutorial now uses the same 4×4 territory layout and solution without a pre-filled dog. A correct double-tap places the first dog.
- A manual swipe still draws X marks. It now advances to a short reminder that dogs need one square of space, including diagonals, then dismisses and persists tutorial completion after 1.8 seconds.
- Successful placement clears the stale quick-tap toast; the first tutorial round does not show the generic success toast over source-like instructions.
- After the tutorial result’s single Level 1 action, the normal Level 1 board restores its one given dog, three hearts and four animal progress tokens.

The 1.8-second reminder dwell is a local timing choice. The source shows the reminder sequence, but the exact production timing is not established from the available upload.

## Mobile replay

- Browser: Google Chrome 158.0.8127.108, headless DevTools Protocol.
- Viewport: 392×854 CSS pixels, DPR 2, mobile emulation with one touch point.
- Input: actual CDP touch start/end events for double taps and touch start/move/end for the swipe; no DOM click injection.
- Fresh storage began with zero animals, zero given cells and one highlighted target. A double-tap placed one dog. A two-cell swipe wrote two Xs and showed the diagonal-spacing reminder without a toast. After the reminder, tutorial completion persisted. Three further placements completed the tutorial and showed its Level 1 handoff. Tapping that handoff opened Level 1 with one given dog and all three hearts.
- Result: all expected states passed; zero runtime exceptions and zero console errors.
- This is Chrome touch emulation, not a physical Android test.

Reproduce with a local server and a clean Chrome profile with DevTools listening on port 19261:

    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' --headless=new --remote-debugging-port=19261 --user-data-dir=/tmp/zoodoku-pass-03 about:blank
    python3 -m http.server 18129 --bind 127.0.0.1
    APP_ORIGIN=http://127.0.0.1:18129/zoodoku/ CDP_PORT=19261 node zoodoku/research/mobile-review-2026-12-04/pass-03/replay.cjs

## Evidence

- [Replay script](replay.cjs)
- [Touch replay record](touch-replay.json)
- [Runtime error record](runtime-errors.json)
- [Fresh tutorial board](tutorial-empty-first-dog-392x854-dpr2.png)
- [First dog placed](tutorial-first-dog-392x854-dpr2.png)
- [Spacing reminder after swipe](tutorial-space-reminder-392x854-dpr2.png)
- [Tutorial result and handoff](tutorial-complete-level-handoff-392x854-dpr2.png)
- [Level 1 given-dog board](level-one-given-dog-392x854-dpr2.png)
- [SHA-256 hashes](SHA256SUMS.txt)

## Remaining gaps and decision

The capture is third-party, and the current app-store build may have changed since it was recorded. This pass aligns one tutorial sequence, not all current-version screens or the full catalog. The original animal art/celebration assets and clean game-only music/effects remain unavailable; the local art and synthesized audio are approximations. Later puzzle layouts and wider screen-flow comparisons also remain open.

**NOT PASSED at the requested 80–90% whole-game fidelity target.** The first-placement handoff and touch path are now closer to the observed video, but full-game visual, progression and audio comparison evidence is not sufficient for a pass or a percentage claim.
