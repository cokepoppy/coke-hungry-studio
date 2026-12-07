# Nut Sort GO! — Pass 10: source nut sprites

Date: 2026-12-07 · Branch: `codex/nut-sort-go` · Whole-game decision: **not passed** for 80–90% fidelity.

## Scope and reference

This pass replaces the four commonly used Level 4 nut colors (red, yellow, green, cyan) from CSS gradients with reusable sprites cropped from the retained native-size gameplay frame. The sprites remove the source's indigo background using a soft matte, are rendered at the matching local nut dimensions, and reuse the game's existing touch and sorting logic. The active service-worker cache was raised to `nut-sort-go-v22` so mobile browsers fetch the new artwork.

The frame reference is the third-party IOSTouchplayHD recording, [Nut Sort GO! (by Nebula Studio) iOS Gameplay Video](https://www.youtube.com/watch?v=IMDGCcRem4s), review-copy SHA-256 `31b8e31b5959a0096927fd99e47e4c1c61464f28909e470625652c67ef826fb0`. The Level 4 opening frame is 392×854 at 46.3 seconds, PTS 1,384,000 / time scale 29,909; PNG SHA-256 `e17c169e6cb0a0df6e19ba91c910a27f122ffee8e6f0f14e0d78afd2229cf513`. Product identity and broad progression are supported by the [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort) and [HURELAX site](https://www.hurelax.com/); neither documents a detailed UI specification. The recording is third-party capture, not official developer footage.

## Frame comparison

`compare.py` compares the source, previous local Pass 09, and current local Pass 10 captures at native 392×854 with no scaling, registration, or color correction. Raw RGB MAE is an error diagnostic, **not a similarity percentage**.

| Region | Pass 09 MAE | Pass 10 MAE |
|---|---:|---:|
| Filled nut stacks `[98,285,327,414)` | 31.9267 | **20.9126** |
| Full board `[95,284,330,552)` | 28.6960 | **21.8581** |
| Top HUD `[10,38,382,160)` | 11.5642 | 11.5642 |
| Full frame | 10.9655 | **9.6790** |

The change is localized to the nut material and bevels. `comparison.png` shows source and before/after crops. The screenshot and exact source-frame checksums are recorded in `comparison.json` and `SHA256SUMS`.

## Mobile touch and offline checks

`replay.mjs` runs Chrome mobile/touch emulation at 392×854 CSS px / DPR 1 and dispatches the 13 observed Level 4 moves through touch events. All 13 complete; the final checkpoint reports progress `16`, tube counts `[4,0,4,4,4,0]`, the clear state appears, and the result settles wallet `12` to `28` with reward `x16`. There are zero browser/runtime errors. `pass10-level4-local-audio-capture-392x854.webm` records the local run's Web Audio output.

`service-worker-replay.mjs` switches Chrome offline and reloads at 390×844. It confirms the v22 shell, CSS, game script, bolt artwork, and all four nut sprites are available from cache. These are desktop Chrome emulation checks, not a physical Android handset test.

## Audio and remaining fidelity gaps

The retained video mixes game audio and soundtrack, so original music and individual selection, move, clear, and result sounds cannot be reliably isolated and compared. This pass changes no sound and claims no audio match. The home/room screen, many icons and buttons, deeper levels, loss/retry flow, exact economy, tutorial timing, and full campaign remain below target or lack direct source coverage. The visible source route is one Level 4 puzzle only. This is a scoped artwork pass, **not** an 80–90% whole-game pass.

## Reproduction

From the review worktree root:

```sh
python3 nut-sort-go/research/mobile-review-2026-12-07/pass-10/extract-source-nuts.py
node nut-sort-go/research/mobile-review-2026-12-07/pass-10/replay.mjs
node nut-sort-go/research/mobile-review-2026-12-07/pass-10/service-worker-replay.mjs
python3 nut-sort-go/research/mobile-review-2026-12-07/pass-10/compare.py
shasum -a 256 -c nut-sort-go/research/mobile-review-2026-12-07/pass-10/SHA256SUMS
```
