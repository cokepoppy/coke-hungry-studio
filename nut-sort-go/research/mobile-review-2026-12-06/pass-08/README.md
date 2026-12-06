# Nut Sort GO! — Pass 08: Level 4 bolt hardware

Date: 2026-12-06 · Branch: `codex/nut-sort-go` · Decision: **not passed** for 80–90% whole-game fidelity.

## Source and change

Reference: the third-party [IOSTouchplayHD gameplay capture](https://www.youtube.com/watch?v=IMDGCcRem4s), review-copy SHA-256 `31b8e31b5959a0096927fd99e47e4c1c61464f28909e470625652c67ef826fb0`. The Level 4 opening checkpoint is 392×854 at 46.3 s / PTS 1,384,000 (time scale 29,909); source PNG SHA-256 `e17c169e6cb0a0df6e19ba91c910a27f122ffee8e6f0f14e0d78afd2229cf513`.

Pass 08 replaces the CSS-drawn bolt shaft, foot, and top cap with two transparent raster sprites cropped from the source-visible empty bolt. The captured hardware sits under the local nuts; the cap sits above them. Crop coordinates below use the source frame's `[x0,y0,x1,y1)` pixel convention:

| Asset | Source crop | Output size | Border matte RGB | SHA-256 |
|---|---|---:|---|---|
| `bolt-tip.png` | `[192,433,232,454)` | 40×21 | `[26,22,56]` | `73378b1b022c0ed38c980bda717e4f614a23d8977d14c097728908b56d5fbe06` |
| `bolt-hardware.png` | `[180,454,246,559)` | 66×105 | `[26,21,54]` | `ac7323bfe7cc6aa88d771a93cf3322b7755f5e508eeace635750a545f453fe84` |

`extract-bolt-assets.py` takes the median RGB from each crop's border as the near-uniform navy matte. For each pixel, alpha is `clip((EuclideanRGBDistance - 5) / 24, 0, 1)`; the source matte is removed from partial-alpha edge colors before writing RGBA PNGs. This extraction is intentionally limited to the cap and threaded shaft/foot; no nut art is copied or synthesized. The change targets the clearest remaining Level 4 opening gap: the local empty bolts previously had a narrow striped shaft and plain CSS oval foot, while the source shows a wider threaded 3D fastener.

## Frame comparison

`opening-comparison.json` compares the unscaled source opening against the committed Pass 07 screenshot and this pass at native 392×854. `opening-comparison.png` shows the full screen and the bolt-field crop. Raw RGB MAE is an image-error measure, **not** a similarity percentage.

| Region | Pass 07 MAE | Pass 08 MAE |
|---|---:|---:|
| Full frame | 12.2590 | **10.9688** |
| Bolt field, x/y `[96,282,332,562)` | 34.0914 | **27.5549** |
| Empty center bolt, x/y `[180,430,246,558)` | 32.0665 | **21.7603** |
| Empty right bolt, x/y `[258,430,324,558)` | 32.7803 | **21.8475** |

The source/local game state, dimensions, and crop coordinates are fixed. The Pass 07 opening PNG SHA-256 is `da2475dbd3e53466c3b6bd7d5d6c32f4a461f1cd3a0937686ddba113d569bdd3`; Pass 08 is `2fe11c3c00fc35df3e38fe6eedb1ea4ce8f2cc8e2dd1e599ca93d50470e36f15`. There is no registration or color correction. The bolt-field improvement is localized; the colored nut bodies remain CSS-drawn and still differ from the source's rounded 3D surfaces.

## Mobile-emulated touch and offline checks

`replay.mjs` replays the same 13 source-observed Level 4 moves at 392×854 CSS pixels with Chrome mobile/touch emulation. All 13 moves complete: run counter is 4 after move 6, 8 after move 9, and 16 after move 13 (tube counts `[4,0,4,4,4,0]`, clear active, result not yet shown). The result captures wallet 12 / `x16`, then wallet 28 after the reward settles. The final clear appears at 10.913 s after replay start, result at 11.965 s, and reward settle at 13.516 s. The run records zero runtime errors. This is desktop Chrome emulation, not a physical Android handset.

`service-worker-replay.mjs` loads the new `nut-sort-go-v19` worker, switches the browser offline, reloads successfully at 390×844, and confirms the CSS, game script, bolt-hardware sprite, and cap sprite are available from cache. `service-worker-replay.json` records the offline screenshot SHA-256 `b537bc62eacfef48b565740df44401e6624093384da1d602dc113b7bff9a95ca`; both cached image checks are true.

## Audio and remaining limits

The source recording mixes gameplay audio with the recording soundtrack; source music and individual nut/clear/result effects cannot be isolated. The local Web Audio capture only proves the local cues play during the replay; this pass makes no audio-match claim.

The result screen, colored nut geometry/materials, room screens, later level catalog, loss/retry, and exact original audio remain below the requested fidelity target or lack direct source coverage. This is a source-backed hardware improvement in one deterministic Level 4 opening, **not a whole-game pass** and not an 80–90% score.

## Reproduction

From the review worktree root:

```sh
python3 nut-sort-go/research/mobile-review-2026-12-06/pass-08/extract-bolt-assets.py
node nut-sort-go/research/mobile-review-2026-12-06/pass-08/replay.mjs
python3 nut-sort-go/research/mobile-review-2026-12-06/pass-08/compare-opening.py
node nut-sort-go/research/mobile-review-2026-12-06/pass-08/service-worker-replay.mjs
shasum -a 256 -c nut-sort-go/research/mobile-review-2026-12-06/pass-08/SHA256SUMS
```
