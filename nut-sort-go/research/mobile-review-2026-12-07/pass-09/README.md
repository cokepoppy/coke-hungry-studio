# Nut Sort GO! — Pass 09: restart control icon

Date: 2026-12-07 · Branch: `codex/nut-sort-go` · Whole-game decision: **not passed** for 80–90% fidelity.

## Scope and reference

This pass corrects one specific control from the Level 4 opening: the local top-left Restart button used a font glyph that looked like an upward-turning hook. The reference uses a compact white circular reset arrow. The button now uses a hand-drawn inline SVG with a curved loop and left-pointing arrowhead. The button action and accessible label are unchanged. The service-worker cache version was raised from `nut-sort-go-v19` to `nut-sort-go-v20` so phones replace the old shell.

The exact visual reference is the third-party IOSTouchplayHD gameplay recording, [Nut Sort GO! (by Nebula Studio) iOS Gameplay Video](https://www.youtube.com/watch?v=IMDGCcRem4s), review-copy SHA-256 `31b8e31b5959a0096927fd99e47e4c1c61464f28909e470625652c67ef826fb0`. The source Level 4 opening frame is 392×854 at 46.3 s, PTS 1,384,000 / time scale 29,909; PNG SHA-256 `e17c169e6cb0a0df6e19ba91c910a27f122ffee8e6f0f14e0d78afd2229cf513`. First-party [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort) and [HURELAX site](https://www.hurelax.com/) establish product identity and broad sorting/room progression; neither supplies a detailed UI specification. The video is third-party capture, not official developer footage.

## Frame comparison

`compare.py` compares the source and local screenshots at native 392×854 with no scale, registration, or color correction. Raw RGB MAE is a pixel-error diagnostic, **not a similarity percentage**.

| Region | Pass 08 MAE | Pass 09 MAE |
|---|---:|---:|
| Restart icon crop `[20,46,61,87)` | 44.9964 | **44.3335** |
| Restart button crop `[12,38,68,94)` | 26.8950 | **26.5396** |
| Top HUD `[10,38,382,160)` | 11.5887 | **11.5642** |
| Full frame | 10.9688 | **10.9655** |

The improvement is localized and small: it addresses the reset-arrow silhouette only. `comparison.png` shows the source and before/after crops. The current local screenshot SHA-256 is `73f22d2773dce38d3b2121df8f0a33083f1528e3c73369a19857e64dfc872a97`.

## Mobile touch and offline checks

`replay.mjs` runs Chrome mobile/touch emulation at 392×854 CSS px / DPR 1. It replays the 13 Level 4 moves visible in the source: all 13 complete, the last checkpoint has progress `16`, tube counts `[4,0,4,4,4,0]`, the clear state appears, and the result shows wallet `12` with reward `x16`, then wallet `28` after settlement. There are zero browser/runtime errors. The screenshots and action log are in this directory. The replay also captures local Web Audio during play; it proves that the local cues fire but does not compare them to source audio.

`service-worker-replay.mjs` opens at 390×844, switches Chrome offline, reloads, and confirms v20 serves the HTML, CSS, game script, and bolt sprites from cache. Offline navigation succeeded.

These are desktop Chrome emulation checks, not a physical Android handset test.

## Audio and remaining fidelity gaps

The video mixes gameplay and soundtrack, so the original music and individual selection, move, clear, and result effects cannot be reliably isolated from this source. This pass changes no audio and claims no sound match. Nut surface geometry/material, many icons, home/room visuals, later levels, loss/retry flow, exact economy, and full campaign remain below target or lack direct source coverage. This is a narrow icon-fidelity pass, **not** an 80–90% whole-game pass.

## Reproduction

From the review worktree root:

```sh
node nut-sort-go/research/mobile-review-2026-12-07/pass-09/replay.mjs
node nut-sort-go/research/mobile-review-2026-12-07/pass-09/service-worker-replay.mjs
python3 nut-sort-go/research/mobile-review-2026-12-07/pass-09/compare.py
shasum -a 256 -c nut-sort-go/research/mobile-review-2026-12-07/pass-09/SHA256SUMS
```
