# Block Blast Lite combo score review — 2026-12-02

## Source evidence

- [Official Block Blast Lite Google Play listing](https://play.google.com/store/apps/details?gl=us&hl=en&id=com.blockblast.lite): describes the familiar 8×8 game, row/column clears, combos and high scores; its update text says Lite keeps the full gameplay experience. It does not state clear scores or combo multipliers.
- [Official Block Blast YouTube channel](https://www.youtube.com/@BlockBlastOfficial) and exact-title/package searches did not surface a Lite-specific playthrough.
- [Official 60-second challenge clip](https://www.youtube.com/watch?v=v1fSYaYFghE) is the shared Block Blast reference, **not** a Lite capture. Around 29.5–31.5 s it shows Combo 8, a `+90` reward, Combo 10, then `+220 Good!`. The timeline and neighboring values are recorded in [`../REFERENCE_NOTES.md`](../REFERENCE_NOTES.md).

The new clear reward follows `10 × cleared lines × current consecutive-clear count`, with placed-block points added separately. The rule is inferred across versions from the Lite listing's “full gameplay” statement and the shared challenge clip. The video does not reveal the exact Lite implementation or the board/streak state associated with each popup.

## Controlled touch replay

`touch-score-replay.json` records the seeded board fixtures, source event timestamps, CDP touch coordinates, UI checkpoints and resulting scores. Temporary fixture code was removed before committing the game build.

- **One line:** seeded prior streak 8; a one-cell cyan piece completed row 7. Chrome showed Combo 9 and `+90` during the clear, then score/best `91` after the separate one-point placement award and 90-point clear reward.
- **Two lines:** seeded prior streak 10; a vertical cyan domino completed rows 6–7. Chrome showed Combo 11 and `+220` during the clear, then score/best `222` after two placement points plus 220 clear points. “Good!” appeared after the clear.
- **Environment:** Chrome 158.0.8127.91, 390×844 CSS px, DPR 2, CDP touch emulation. These are controlled local fixtures, not normal randomized sessions or physical Android tests.

After removing the fixture code, a second smoke replay loaded the ordinary route with service-worker bypass enabled. The randomized first piece was a two-cell blue domino; a touch drag to the upper-left cell changed score `0→2` and consumed tray slot 1. The best score stayed 222 from the previous controlled replay in the temporary Chrome profile. The route, state and input are in [`normal-touch-smoke.json`](./normal-touch-smoke.json), and the capture hash is in the manifest.

## Local captures

All images show the local Lite recreation, not source frames.

| Scenario | Before | Clear phase | After |
|---|---|---|---|
| One line at streak 9 | [PNG](./single-before.png) | [PNG](./single-clear-phase.png) | [PNG](./single-after-clear.png) |
| Two lines at streak 11 | [PNG](./double-before.png) | [PNG](./double-clear-phase.png) | [PNG](./double-after-clear.png) |

The ordinary random-piece smoke capture is [normal-touch-smoke.png](./normal-touch-smoke.png).

The screenshot SHA-256 hashes are in [`manifest.json`](./manifest.json). This review improves score calibration, but does not provide a Lite-specific pixel comparison or validate the full session, audio, spawn distribution, game-over flow, or physical-device behavior. **Fidelity remains below 80–90%.**
