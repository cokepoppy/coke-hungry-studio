# GOGO! Blast — Pass 11: source-visible Level 5 lane touch

**Decision: NOT PASSED for 80–90% whole-game fidelity.** This pass makes both directly observed Level 5 routes selectable along their visible centerlines and replays the source-visible 0%→2%→4% sequence at two mobile sizes. The other 48 arrows inferred from the progress increment are still static artwork.

## Reference and limits

- Third-party gameplay recording: [Empty Fellow, GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively](https://www.youtube.com/watch?v=FstZjKyfxXM) (video copy SHA-256 `04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7`).
- The Level 5 initial board is at 67.000 s / PTS 1,029,120. The blue exit is bounded by source frames at 71.000 s and 71.300 s; the coral exit by frames at 77.700 s and 78.000 s. Pass 10's source map records those PTS, frame hashes and route coordinates.
- The source frames after 67 s are panned/zoomed, so this pass does not claim a whole-board same-state comparison for the 2% or 4% views. It changes pointer hit geometry, not visible artwork; no new image-similarity score is claimed.
- The 50-arrow total remains an inference from 2-percentage-point progress increments, not a recovered original level count.

## Product change

Both source-observed arrows now accept a touch anywhere on the manually transcribed centerline as well as on the arrowhead. The two routes clear in the observed order, with the recorded blue and coral exit colors and the local progress counter advancing to 2% and 4%. Their route strokes remain in the source crop's image coordinate system. The transparent hit paths do not add visible artwork.

## Touch replay

[`level-five-source-replay.mjs`](level-five-source-replay.mjs) runs Chrome 158 mobile/touch emulation with the service worker bypassed. On both viewports it:

1. Opens the source-backed 0% Level 5 board.
2. Requests a hint and touches the blue lane body away from its arrowhead; the level advances to 2%.
3. Requests a hint and touches the coral route; the level advances to 4%.
4. Records real `pointerdown`/`pointerup` events as touch and reports no runtime errors.

| Viewport | Level 5 board bounds | Source-route results |
|---|---|---|
| 290×640 | 284×460 CSS px | Blue body touch 0→2%; coral touch 2→4%; 0 errors |
| 390×844 | 384×647 CSS px | Blue body touch 0→2%; coral touch 2→4%; 0 errors |

Full traces and screenshots: [`level-five-touch-replay-290x640.json`](level-five-touch-replay-290x640.json) and [`level-five-touch-replay-390x844.json`](level-five-touch-replay-390x844.json). The test uses desktop Chrome emulating mobile touch, not a physical Android handset. The replay bypasses the service worker, so this pass does **not** verify the new `gogo-blast-shell-v35` cache offline.

## Remaining fidelity gaps

- Only two source-observed routes out of an inferred 50 are playable; the rest of Level 5 lacks route and collision data.
- No complete Level 5, full campaign, home/result sequence, or source-equivalent blocker graph is verified.
- Pass 10's initial Level 5 board ROI is RGB MAE 8.481/255 against the 67-second source frame. That metric is unchanged by this pointer-only pass and is not a whole-game score. Pass 10 also records local route-mask residue for the two exits; later source frames do not align to the whole board.
- The recording mixes effects and music. No isolated source soundtrack/effect stems were available; no sound-match claim is made.
- The displayed total of 50 and any unseen route rules remain inferred. This game is **NOT PASSED** and was not deployed.

## Reproduction

From this worktree root:

```sh
node gogo-blast/research/mobile-review-2026-12-07/pass-11/level-five-source-replay.mjs
GOGO_PASS11_WIDTH=390 GOGO_PASS11_HEIGHT=844 node gogo-blast/research/mobile-review-2026-12-07/pass-11/level-five-source-replay.mjs
```

