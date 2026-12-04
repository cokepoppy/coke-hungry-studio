# GOGO! Blast pass 06 — Level 2 first exit trail

This is one focused Level 2 animation pass. It preserves the earlier Level 1 and Level 3 evidence and keeps the whole-game status **Not passed**.

## Sources

- First-party mechanics reference: [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.arrows). It describes tapping arrows in the direction they point and finding a clear sequence; it does not specify this animation's colors, path trail, or timing.
- Visual reference: [GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively](https://www.youtube.com/watch?v=FstZjKyfxXM) by Empty Fellow. This is third-party gameplay footage, not an official upload. Video SHA-256: `04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7`.
- The source video is 290×640 at about 30 fps, with a 15360 PTS time scale. The frames in [frame-ledger.json](frame-ledger.json) use PTS 92160 / 107520 / 122880 for 6 / 7 / 8 seconds. Their PNGs are preserved here with SHA-256 hashes.

## Observed gap and change

At 6.000 s, Level 2 starts at 0%. At 7.000 s, the first upward exit is orange and extends from the board to the playfield's upper edge while the board reads 20%. At 8.000 s, that arrow is gone and the board remains at 20%.

Before this pass, the local arrow stayed navy and translated its whole bent route out of view in 360 ms. In this pass, the source-observed Level 2 lead arrow (`c`) changes to the sampled orange `#f18f0c`, keeps its original route visible, grows an orange trail to the stage edge, then clears after 760 ms. Other levels keep their existing exit motion. The first touch still increments progress immediately, matching the source HUD.

## Mobile touch replay

Chrome 158 headless was run with Android Pixel 8 user-agent/mobile touch emulation at 290×640 CSS px, DPR 1. This is not a physical Android handset. The replay clears Level 1 in the observed right / center / left order, taps the Level 2 result button, then taps the visible head of local arrow `c` at `(152.92, 263.71)`. The head is selected from its rendered triangle bounds; the test does not tap the empty center of a bent path's bounding rectangle.

The Level 2 state changes from 0% / five arrows to 20% / four remaining arrows. The nominal 200 ms capture was recorded 255.5 ms after touch-up; the later settled capture was at 839.7 ms. Both traces have zero browser runtime/console errors. See [touch-replay-before.json](touch-replay-before.json) for the `bc29434` baseline run and [touch-replay-after.json](touch-replay-after.json) for the edited build.

## Frame comparison

All screenshots are unscaled 290×640 RGB. [source-local-comparison.png](source-local-comparison.png) shows the 6 s opening, 7 s exit, and 8 s cleared state side by side. [pixel-comparison.json](pixel-comparison.json) records full-frame and focused-region diagnostics.

For the 7.000 s source frame, full-frame RGB MAE fell from 9.7210 to 8.7253. In the 23×270 px exit-trail crop, MAE fell from 21.8283 to 8.5913. The source orange-trail mask contains 767 pixels; the local after image contains 840 and its bounds are one pixel wider on the left. These are diagnostics for this sampled state only, not an overall similarity score. The Level 2 opening board crop still has MAE 35.2483, so path geometry remains a visible gap.

## Audio and remaining gaps

No audio was changed. The source recording mixes music, game effects, and recording/editing audio; no isolated original music or effect stems were recovered, so individual cues cannot be reliably attributed or matched. The broader campaign, exact later-level layouts, collision edge cases, physical Android feel, full animation timing, and original audio remain unverified. Keep the scorecard **Not passed** for the requested 80–90% whole-game target.

## Reproduction

Run the edited mobile replay and regenerate the local screenshots and trace:

```sh
node gogo-blast/research/mobile-review-2026-12-04/pass-06/level2-touch-replay.mjs
```

The baseline replay serves `index.html`, `styles.css`, and `game.js` from base commit `bc29434` before adding the same observation fixture:

```sh
node gogo-blast/research/mobile-review-2026-12-04/pass-06/level2-touch-replay-before.mjs
```

Recompute the comparison JSON and contact sheet:

```sh
python3 gogo-blast/research/mobile-review-2026-12-04/pass-06/compare-level2-frame.py
```

The scripts use Chrome at `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`, Node, and Python Pillow/numpy.
