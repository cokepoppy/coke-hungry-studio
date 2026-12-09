# Nut Sort GO! — Pass 22

## Decision

**Not passed for release. Do not deploy Nut Sort or start Rotate Rings.** Pass 22 aligns the Level 1-2 rule-tip layout and its observed display window, fixes a tutorial-hand targeting error, and records same-size source/local screenshots through the clear animation. The recreated board, 3D art, clear treatment, room/catalog coverage, source-matched audio, and physical handset behavior remain incomplete or unverified.

## Reference and changes

This review uses the third-party [IOSTouchplayHD gameplay capture](https://www.youtube.com/watch?v=IMDGCcRem4s), already hashed and sampled in the [Pass 19 source-frame manifest](../pass-19/source-frame-manifest.json). At source 11.0 s, the Level 1-2 board shows the rule message on two lines and no hand pointer. The message is still present in the 17.7 s mid-play frame, then absent by the 19.0 s expanded-clear frame. From those observations, the local tip duration is adjusted to 7.6 s after board opening; that value is an estimate bounded by the sampled frames, not an exact source timer measurement.

The route harness now starts a fresh tutorial and replays the five-move Level 1-2 route with source-timed waits. It records opening, final pre-clear, expanded clear, and settled-clear frames. The tutorial text uses the source line break. The harness also checks the tutorial hand's actual hidden/display state rather than inferring visibility from its hidden attribute alone.

During the fresh tutorial route, a null tutorial target was coerced into bolt index 0 by the prior `targetIndex >= 0` check. That tried to position the pointer against a nonexistent `data-index="null"` element and could throw before scheduling the tip timeout. The target is now accepted only when it is an integer index. The route completes with no game-page runtime errors.

The service worker cache version advances to v58 so previously installed v57 clients can receive the tutorial and layout changes.

## Screenshot diagnostics

The [comparison montage](pass22-source-local-comparison.png) pairs equal 392×854 frames from source and local Chrome touch-emulation captures. The [JSON diagnostics](pass22-image-diagnostics.json) include full-frame and selected region RGB MAE. The values describe only these chosen images; they are **not** similarity percentages or a whole-game fidelity score.

| State | Full-frame RGB MAE | Board region RGB MAE | Note |
|---|---:|---:|---|
| Opening + rule tip, source 11.0 s | 6.600 | 10.106 | Text, line break, board state, and score align; nut/bolt rendering and text placement differ. |
| Mid-play, source 17.7 s | 13.009 | 12.825 | Board state and score 8 align; completed-stack aura and sparkles differ. |
| Expanded clear, source 19.0 s | 7.660 | 28.895 | Large empty background lowers whole-frame error; wordmark scale, baseline, ribbon, and board overlap remain visibly different. |
| Settled clear, source 19.4 s | 7.059 | 21.629 | Banner treatment and flash placement still differ. |

## Mobile interaction evidence

Chrome ran with a 392×854 mobile viewport and touch emulation. This is not a physical Android Chrome test.

| Route | Result |
|---|---|
| Fresh Level 1-2, five source-backed moves | Opening colors match `R/R/Y/R`, `Y/Y/Y/R`, empty; tutorial message is visible with the source line break and no visible hand; final board counts are 0/4/4 and progress reaches 12. |
| Browser/cache | Service worker controls the page with `nut-sort-go-v58`; no horizontal overflow, game-page runtime errors, or browser-context exceptions. |

The route JSON records each move, cache assets, tutorial geometry, screenshot hashes, clear state, and browser errors. Inputs were CDP touch events in headless Chrome, not a real handset.

## Remaining release blockers

- Nut and bolt models are still CSS/source-capture approximations rather than the original 3D assets. The board crop and montage show the remaining differences directly.
- The clear banner, completed-stack glow, and particles still differ from the sampled video frames.
- The video contains mixed music and sound effects, with no isolated source stems available. Local Web Audio is synthesized and is not claimed to match the original.
- The available recording covers only early levels and one room loop. The original full level catalog and room progression have not been reproduced or independently verified.
- No installed source build or physical Android Chrome device has been compared.

**Whole-game 80%–90% fidelity is still unproven. This pass does not authorize VPS deployment or queue advancement.**

## Reproduction

Run from the Nut Sort worktree root:

```sh
NUT_SORT_PASS=22 NUT_SORT_SOURCE_TIMED_ROUTE=1 NUT_SORT_CAPTURE_SOURCE=1 NUT_SORT_LEVEL=1 NUT_SORT_SUBLEVEL=2 NUT_SORT_WIDTH=392 node research/mobile-review-2026-12-09/pass-15/mobile-route-check.mjs
python3 research/mobile-review-2026-12-09/pass-22/compare.py
shasum -a 256 -c research/mobile-review-2026-12-09/pass-22/SHA256SUMS
```
