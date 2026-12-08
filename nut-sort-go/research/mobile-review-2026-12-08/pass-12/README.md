# Nut Sort GO! — Level 4 fidelity review (Pass 12)

## Decision

**NOT PASSED. Do not publish or deploy this game.** Pass 12 makes a bounded, source-backed completion-state and timing correction. It does not meet the requested 80%–90% fidelity target. Pixel MAE is an error diagnostic, not a similarity percentage.

## Source and method

- Product context: [Google Play](https://play.google.com/store/apps/details?id=com.nebula.nutsort), [App Store](https://apps.apple.com/us/app/nut-sort-go/id6754952717), and [HURELAX](https://www.hurelax.com/).
- Gameplay: [third-party YouTube recording](https://www.youtube.com/watch?v=IMDGCcRem4s). The source frames at 46.3, 52.0, 54.1, 57.1, 58.1, and 60.0 seconds were decoded from the review proxy at their recorded PTS values; PNG hashes and source details are in `source-manifest.json`. The original video and audio file are not committed.
- Native-size image comparisons use 392×854 RGB frames without scaling or registration. `comparison.png` is a paired source/local sheet; `comparison.json` stores source/local PNG hashes and raw MAE for the board, HUD, and whole frame.
- The touch run uses desktop Chrome with 392×854 mobile metrics and `Input.dispatchTouchEvent`; exact per-gesture source times remain inferred because the video has no touch overlay.

## Pass 12 changes

- Completed stacks now get a cyan/blue floor halo and shaft glow, matching the source's cool completion treatment more closely than the previous gold-only shaft highlight.
- The Level 4 progress counter keeps the previous value for 800 ms after a stack is completed. This preserves the source's transient `8` at the 54.1 s checkpoint while the newly completed stack is visible.
- The clear state sets the displayed total to the run reward, then opens the result view after 1000 ms. This matches the observed 57.1 s clear to 58.1 s result interval.
- Service Worker cache is v38, so the updated CSS and game script are picked up by a fresh install and offline reload.

## Source-timed route evidence

The 16 transfers are listed in `pass12-touch-replay.json`. A clean run reached final stack counts `[4,4,0,0,4,4]`, displayed `16`, showed wallet `12` with reward `x16`, then settled to wallet `28`. The trace recorded no app runtime errors.

| Source checkpoint | Target elapsed from 46.3 s | Local event/capture | Progress shown | Notes |
|---|---:|---:|---:|---|
| Red stack, 52.0 s | 5.700 s | screenshot request 5.703 s | 4 | Counts and progress match the recorded state. |
| Green/cyan stacks, 54.1 s | 7.800 s | screenshot request 7.919 s | 8 | 119 ms after the source anchor. |
| Clear, 57.1 s | 10.800 s | clear event 10.801 s; sampled frame 11.228 s | 16 | The sampled frame is 428 ms after the anchor and does not show the source banner in the captured pixels; the exact clear-animation frame is unresolved. Its MAE is not a phase-aligned comparison. |
| Result, 58.1 s | 11.800 s | dialog 11.804 s; wallet/reward capture 12.037 s | 16 | Wallet 12, reward x16. |
| Settled, 60.0 s | 13.700 s | reward settled 13.356 s; screenshot request 13.949 s | 28 | The state settles 344 ms before the source anchor; screenshot request is 249 ms after it. |

The prior Pass 11 captures landed about 0.43–0.75 s after the 52.0/54.1/57.1 anchors. The clear and result event timing is now much closer, but the clear-frame capture remains out of phase and is not evidence of a visual pass.

## Pixel error diagnostics

All values are raw RGB mean absolute error on a 0–255 scale. Lower is closer; the table does not translate into a fidelity percentage. Pass 11 values are copied from its recorded same-size comparison for context.

| State | Pass 11 board / HUD / full | Pass 12 board / HUD / full |
|---|---:|---:|
| Opening, 46.3 s | 20.164 / 10.325 / 9.575 | 20.164 / 10.325 / 9.575* |
| Red complete, 52.0 s | 23.604 / 14.919 / 16.724 | 24.652 / 14.919 / 16.946 |
| Green/cyan, 54.1 s | 31.052 / 14.751 / 18.626 | 32.136 / 14.751 / 18.856 |
| Clear, 57.1 s | 41.150 / 15.556 / 22.941 | 50.594 / 15.487 / 26.496† |
| Result, wallet 12 | 22.728 / 29.568 / 24.463 | 22.559 / 29.568 / 24.264 |
| Settled, wallet 28 | 19.785 / 30.979 / 24.000 | 19.785 / 30.979 / 24.002 |

`*` The opening implementation is unchanged; its local screenshot can include the brief Level 4 board-intro translation. `†` The local sampled frame is 428 ms after the clear event and lacks the source `EXCELLENT` banner in the captured image. Treat this value as a visible mismatch/capture-phase diagnostic, not a phase-matched clear-animation score. The measured changes do not show a robust whole-screen visual improvement.

## Mobile and offline checks

- `pass12-level4-390x844-offline.json`: 390×844 CSS-pixel Chrome mobile emulation, all 16 transfers, offline reload controlled by `sw.js`, cache `nut-sort-go-v38`, CSS/game script and required sprites available, no overflow, result wallet 12/x16 then 28, no app runtime errors. One Chrome exception belongs to `chrome-error://chromewebdata/` while the browser probes an offline error document; it is recorded separately from the app frame.
- `pass12-level4-360x640-online.json`: 360×640 mobile emulation, all 16 transfers, Service Worker v38, no overflow, wallet 12/x16 then 28, no app runtime or browser-context errors.
- These are desktop Chrome touch-emulation checks, not physical Android Chrome tests.

## Audio and remaining gaps

The YouTube audio is a mixed stereo recording with music and possible video-level treatment; there are no isolated source stems or clean effect samples available. Pass 12 did not change `audio.js` and makes no claim of copied source audio. `pass12-level4-local-audio-capture-392x854.webm` records only this build's synthesized Web Audio cues.

The clear burst/banner still differs materially, the local clear screenshot did not capture the same visual phase, result artwork and typography remain approximations, bolt/nut rendering is not source 3D art, and the complete original level and room catalogs are unavailable. Physical Android input and original isolated audio remain unverified. **The game remains below the 80%–90% release target; do not deploy it.**

## Reproduce

From the repository root:

```sh
node nut-sort-go/research/mobile-review-2026-12-08/pass-12/replay.mjs
python3 nut-sort-go/research/mobile-review-2026-12-08/pass-12/compare.py
```

The 390×844 offline and 360×640 online route-check evidence is stored beside this report. `SHA256SUMS.txt` covers the Pass 12 evidence files.
