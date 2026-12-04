# GOGO! Blast pass 07 — Level 2 board calibration

**Decision: NOT PASSED for the 80–90% whole-game target.** This pass makes one evidence-backed correction to the Level 2 board's scale and vertical placement. It does not verify or reproduce the complete campaign.

## Sources

- First-party Google Play listing: <https://play.google.com/store/apps/details?gl=US&id=com.nebula.arrows>. It describes the directional-arrow rule, finding a safe order, clearing blocked paths, and puzzle progression. The listing showed an update dated 2026-12-03 when checked on 2026-12-04.
- First-party Apple App Store listing: <https://apps.apple.com/us/app/gogo-blast/id6776522053>. It independently describes tapping arrows in their facing direction and clearing the board in sequence.
- Developer site: <https://www.hurelax.com/>. The store pages identify HURELAX PTE. LTD. as the support company and Nebula Studio as the game publisher. The site provides no playable frame sequence or isolated game audio for this comparison.
- Visual source: [GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively](https://www.youtube.com/watch?v=FstZjKyfxXM), by Empty Fellow. This is third-party gameplay footage, not an official upload. Video SHA-256: `04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7`. The archived source frames are 290×640, nominally 30 fps, with PTS timescale 15360. The exact opening frame is 6.000 s / PTS 92160 / SHA-256 `e8a63a36bb5ec20bf4e9640dafc614ff2f24bd510d97fb6796f4b1e737e42cd5`; the first-exit frame is 7.000 s / PTS 107520 / SHA-256 `d927a08f5210bcb79d70f75a6ef32a02e19da39afc59900ae9fa2e96c33f9a7e`; the cleared frame is 8.000 s / PTS 122880 / SHA-256 `abc449b3804dab0ad61ef20e30b800c673ba85f9b18e48ab9714f852b2827e7d`. The PNGs are preserved in [pass-06](../pass-06/).

## Change and frame evidence

The largest quantified remaining gap in the selected Level 2 comparison was the opening board crop. A dark-path mask alignment against the source suggested about 1.028× scale and a 3 px upward translation. The implementation changes the Level 2 SVG board scale from `0.78` to `0.802` and its vertical offset from `0` to `-4` viewBox units. The route points and tap rules are unchanged.

The same-size 290×640 comparison is in [source-local-comparison.png](source-local-comparison.png); measurements and input hashes are in [pixel-comparison.json](pixel-comparison.json). Opening-frame whole-screen RGB MAE improved from 7.9565 to 5.9513. In the 144×180 board crop, MAE improved from 35.2483 to 20.8896, the fraction of pixels within 16 max-channel levels rose from 70.62% to 77.30%, and dark-path Dice rose from 0.54344 to 0.74620. The matched 7 s orange-exit trail crop improved from MAE 8.5913 to 7.8835; the 8 s cleared board crop improved from 32.4897 to 26.2113. These are raw diagnostics for three sampled frames, not a whole-game fidelity score.

The affine fitting procedure is reproducible with `python3 gogo-blast/research/mobile-review-2026-12-04/pass-07/fit-level2-opening.py`; it writes [fit-level2-opening.json](fit-level2-opening.json), an aligned crop, and an overlay. The input source frame and its provenance remain in pass-06 to avoid maintaining duplicate source evidence.

## Chrome mobile touch replay

The replay starts at the home screen, uses emulated touch to clear Level 1 and advance through its result card, then taps the rendered arrow head for the first clear Level 2 move. Both runs used Chrome 158 with an Android 14 / Pixel 8 user-agent, DPR 1, and mobile touch emulation. This verifies the 390×844 Chrome mobile layout and input path; it is not a physical Android handset test.

- [390×844 replay record](touch-replay-390x844.json) and [Level 2 opening capture](level2-opening-after-390x844.png): Level 2 opens at 0% with five arrows; touching arrow `c` advances to 20% with four arrows remaining. The touch trace reports pointer type `touch`; browser runtime/console errors: 0.
- [290×640 replay record](touch-replay-290x640.json) and same-size screenshot set: the same progression and touch result are recorded for direct comparison against the source video frames.

To repeat the captures from the repository root:

```sh
node gogo-blast/research/mobile-review-2026-12-04/pass-07/level2-touch-replay-290x640.mjs
node gogo-blast/research/mobile-review-2026-12-04/pass-07/level2-touch-replay-390x844.mjs
python3 gogo-blast/research/mobile-review-2026-12-04/pass-07/compare-level2-frame.py
python3 gogo-blast/research/mobile-review-2026-12-04/pass-07/fit-level2-opening.py
```

The capture scripts launch `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` headlessly using the Chrome DevTools Protocol. The two replays create the listed PNGs and JSON records; the comparison scripts regenerate the metrics, overlay, and contact sheet. Python Pillow and NumPy are required for comparisons.

## Audio and remaining fidelity gaps

No audio changed in this pass. The source recording mixes music, game effects, and editing/recording audio; neither the official store pages nor the developer site provide original isolated music or effect stems. The web remake still uses synthesized audio, so cue identity, melody, envelope, and mix remain unverified.

The evidence covers a Level 1 tutorial sequence and only a few Level 2 states. Later campaign layouts, home and level-selection screens, exact collision edge cases, full animation timing, physical-device behavior, and original audio remain unverified or approximate. Keep the whole-game scorecard **NOT PASSED**.

## Checks run

```sh
node --check gogo-blast/game.js
node gogo-blast/research/verify-level-four.mjs
node gogo-blast/research/mobile-review-2026-12-04/pass-07/level2-touch-replay-290x640.mjs
node gogo-blast/research/mobile-review-2026-12-04/pass-07/level2-touch-replay-390x844.mjs
python3 gogo-blast/research/mobile-review-2026-12-04/pass-07/compare-level2-frame.py
python3 gogo-blast/research/mobile-review-2026-12-04/pass-07/fit-level2-opening.py
```

There is no game-local package manifest or automated test command. Review all tracked pass-07 file hashes with:

```sh
cd gogo-blast/research/mobile-review-2026-12-04/pass-07
shasum -a 256 -c SHA256SUMS
```
