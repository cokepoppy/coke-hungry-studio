# Nut Sort GO! — Pass 07: Level 4 result wordmark

Date: 2026-12-06 · branch `codex/nut-sort-go`

## Decision

**Not passed for 80–90% whole-game fidelity.** This pass tightens the Level 4 result wordmark and animates the top word/nut toward the settled arrangement observed in the source. The original result uses glossy, beveled 3D lettering and a dimensional nut; the local recreation is still CSS-rendered and visibly differs. This pass covers two result frames from one deterministic Level 4 run, not the entire game.

## Reference frames and method

- Reference: the third-party [IOSTouchplayHD Nut Sort GO! capture](https://www.youtube.com/watch?v=IMDGCcRem4s), a 392×854, 30 fps proxy with SHA-256 `31b8e31b5959a0096927fd99e47e4c1c61464f28909e470625652c67ef826fb0`. The retained source frames and extraction metadata are in [Pass 05](../pass-05/source-frames/).
- Wallet 12 / `x16`: 58.1 s, PTS `1,737,000 / 29,909`, source PNG SHA-256 `92df3cc3fa8562d9bdfcaa53bfd622549abd8482adce7b717b0599a435376826`.
- Wallet 28 / settled reward: 60.0 s, PTS `1,794,000 / 29,909`, source PNG SHA-256 `36a6f4f2cddbae6f32761f7c18225c02e7ca82311168dbe6f08fe9d1f222d8d3`.
- Local and source PNGs are compared unscaled at 392×854 with raw RGB MAE and fixed crops. There is no registration or color correction. The numbers below are pixel-error diagnostics, not similarity percentages.
- [The contact sheet](result-checkpoints-source-pass06-pass07.png) shows source, Pass 06 and Pass 07 at both checkpoints. [The comparison JSON](comparison.json) records crop rectangles, values, frame hashes, and source timing.

## Changes

- Tuned the orange/yellow word fill, bevel-like shadows, word widths, and the line spacing of `WELL` and `DONE`.
- Added a Level 4-only 1.85-second settle animation for the top word and blue nut, based on their measured positions in the two source frames.
- Added inner shading and a specular highlight to the blue nut. The source nut remains a more detailed glossy 3D model than the CSS approximation.
- Bumped the service worker cache to `nut-sort-go-v18` so an installed mobile Chrome client can receive the updated files.

## Measurements

| Source checkpoint | Full-frame RGB MAE, Pass 06 → 07 | Title/glow | Wordmark | Upper `WELL` | Lower `DONE` | Logo nut |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 58.1 s, wallet 12 / `x16` | 24.9661 → **24.1713** | 36.0099 → **31.8094** | 46.2010 → **39.2832** | 49.9338 → **49.6493** | 64.4478 → **44.6347** | 64.8217 → **60.5633** |
| 60.0 s, wallet 28 / settled | 24.8108 → **24.0017** | 34.4898 → **30.2099** | 45.2434 → **38.1946** | 50.6315 → **51.9919** | 64.5385 → **41.1444** | 63.6375 → **58.0613** |

The lower word and nut crops improve at both checkpoints; the upper `WELL` crop improves slightly at 58.1 s and worsens at 60.0 s. The reward badge and lower buttons are essentially unchanged. The whole-frame error reduction is small and does not establish a similarity percentage.

## Touch replay and audio

- `replay.mjs` uses Headless Chrome 158 with CDP mobile emulation at 392×854 CSS pixels, DPR 1, and `Input.dispatchTouchEvent`. It replays the same 13 moves to clear Level 4. Progress reaches 16, the wallet-12 capture shows `x16`, the settled capture shows wallet 28 with the reward faded, and the replay records zero runtime errors. This is desktop Chrome mobile emulation, not a physical Android handset.
- The clear effect begins at 10.842 s after the recorded opening, the result appears at 11.893 s, and the reward settles at 13.444 s. The two screenshots are captured at 11.999 s and 13.957 s; the wallet is 12 then 28.
- The replay records 14.1 seconds of local Web Audio in [the audio capture](pass07-level4-local-audio-capture-392x854.webm), SHA-256 `ce4ed860d048a992e29a92821ee58fa638a0c8d53df891990e45c3c756cd3adf`. This confirms local audio output during the replay only. The source video contains mixed recording audio, so its music and individual game effects cannot be isolated; no source-audio match is claimed.

## Remaining gaps

- The result title, logo nut, and reward wheel still lack the source's 3D bevels, reflections, and modeled volume. Background texture, shadowing, and transition choreography are also different.
- Only two frames from one Level 4 clear are compared. Other levels, room progression, failure/retry, and broader audio cues remain unverified.
- Source-separated original music/effects and physical Android Chrome behavior are unavailable in this review.

## Reproduction

From the review worktree root:

1. `node nut-sort-go/research/mobile-review-2026-12-04/pass-07/replay.mjs` starts the local app and fresh Chrome profile, replays the 13 mobile-emulated moves, captures the checkpoints, and records local Web Audio.
2. `python3 nut-sort-go/research/mobile-review-2026-12-04/pass-07/compare_frames.py` regenerates the JSON metrics and contact sheet (requires Pillow and NumPy).
3. `shasum -a 256 -c nut-sort-go/research/mobile-review-2026-12-04/pass-07/SHA256SUMS.txt` verifies the code and evidence files from the review worktree root.
