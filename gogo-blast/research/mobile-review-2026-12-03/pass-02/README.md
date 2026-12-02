# GOGO! Blast visual pass 02 — 2026-12-03

This pass compares the local mobile build against a short, repeatable window in the third-party gameplay recording by Empty Fellow: [GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively](https://www.youtube.com/watch?v=FstZjKyfxXM). The downloaded video hash matches the earlier ledger (`04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7`). It is 290×640 at approximately 30 fps. The source video and extracted source PNGs remain outside this repository; [frame-ledger.json](frame-ledger.json) records timestamps, PTS values, and SHA-256 hashes.

## Capture and touch replay

The local build was opened in headless Chrome 158 mobile emulation at 290×640 CSS pixels, DPR 1, with CDP touch events. The final capture reports `styles.css?v=27` and `game.js?v=27`. This is Chrome touch emulation, not a physical Android handset.

At source 31.000s, Level 4 is at 0% with 23 arrows. The matching local capture is [Level 4 at 0%](level4-0-290x640.png). Five source-observed exits (`l4-r7`, `l4-o7`, `l4-b7`, `l4-r3`, `l4-o4`) were tapped at their rendered SVG path midpoints. Progress advanced 0→4→9→13→17→22%; the final state has 18 arrows and Combo 5, matching the source at 38.000s. See the [touch trace](level4-touch-replay.json) and [22% capture](level4-22-combo5-290x640.png).

Level 3 was also cleared by nine CDP touch taps in the recorded safe order. The run reached 11%, 22%, 33%, 44%, 56%, 67%, 78%, 89%, and 100%, then displayed the Level 4 / Normal victory card with Back. See the [Level 3 replay trace](level3-clear-replay.json) and its [captured result](level3-victory-290x640.png).

## Visual comparison and evidence-backed changes

The source and local Level 4 captures use the same 290×640 dimensions and are compared without scaling or image registration. The colored route mask script thresholds HSV saturation >65 and value >90 inside the board crop (y=180–479). After tuning the Level 4 route stroke from 6.5 px to 6.8 px, the mask comparison is:

| Source frame | State | Exact mask IoU before → after | 2 px tolerant path F1 before → after |
|---|---|---:|---:|
| 31.000s | 0%, 23 arrows | 54.7% → 55.8% | 93.1% → 93.8% |
| 38.000s | 22%, Combo 5, 18 arrows | 58.2% → 59.2% | 95.3% → 95.8% |

These are path-mask metrics only. The tolerant F1 allows a 2 px square neighborhood around a match; exact mask overlap remains much lower. The board background dot spacing and broad route bounds are close, while several endpoint/arrowhead pixels still differ. The Level 4 header and bottom tool row are aligned similarly, but their small icon artwork and source rasterization differ. The selected source window has no settings overlay, so settings/menu screens are not scored.

The 27.000s source victory frame shows a pale radial-ray background and a denser confetti field behind “Well done!”, “Level 4 / Normal”, and “Back”. The result screen now uses a low-contrast radial ray treatment and 20 confetti pieces. The local heading and buttons occupy the same approximate vertical positions as the source. Ray geometry, confetti drift, and exact colors remain approximations. This source screenshot supports the visual adjustment but does not validate the full transition animation.

The mask scores above do not measure the full game and do not establish an 80–90% overall match. The whole-screen comparison still shows obvious differences in path placement, details of the icons, and background texture. Keep the game marked **Not passed** for the requested whole-game fidelity threshold.

## Audio limits

The recording's audio is a mixed third-party soundtrack with game and editing sounds; it does not provide a clean source for matching individual exit or blocked sounds. A player review reports the spoken “Excellent” cue. The web build requests that phrase through device speech synthesis, but this headless capture cannot demonstrate audible playback, and the voice, timing, original recording, and mix are unavailable. No original audio asset was recovered or added in this pass.

## Reproduction

From the repository root, after starting the app on port 4246 and capturing a 290×640 Chrome mobile screenshot, compare the route masks with:

```sh
python3 gogo-blast/research/compare-frame-mask.py <source-frame.png> gogo-blast/research/mobile-review-2026-12-03/pass-02/level4-0-290x640.png
python3 gogo-blast/research/compare-frame-mask.py <source-frame.png> gogo-blast/research/mobile-review-2026-12-03/pass-02/level4-22-combo5-290x640.png
```

The source files are intentionally not committed; use the frame hashes and timestamps in [frame-ledger.json](frame-ledger.json) when obtaining the same reference frames.
