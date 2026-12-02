# Mobile review: board surface and one touch placement

Review date: 2026-12-02

Branch: `codex/block-blast-lite`

Viewport: Chrome mobile emulation, 390×844 CSS px, device scale factor 2, touch enabled

## Captures

- [Before calibration](./before-board-surface-390x844.png) — rendered from starting commit `da0be32` at the same viewport. SHA-256: `705ee009ae5c820a3d0d500cd3204f64059a188c09e1af6585164c4466a2a221`.
- [Start screen](./start-390x844.png) — score 0, best 0, empty 8×8 board. SHA-256: `25112d2641123bfd7444526699549f878fe6da60e85a46dcc516888374d2a98b`.
- [After touch placement](./placed-piece-390x844.png) — single cyan cube in the top-left cell, score 1, best 1. SHA-256: `8e52ecb5026eb03ed09aaa39e458a7326a310d6b5c658a99096faa42cf9c1906`.

These are local recreation screenshots. No captured promotional screenshot or video frame is included here.

## Reference comparison

First-party shared gameplay clip: [“Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE), 1080×1920, 30 fps. The 3.000 s source frame used for the board surface is held outside the repository at `/tmp/block-blast-research/overview/frame-00006-req-003.000000-pts-46080.png`, SHA-256 `ce7ec504c0dcacec3ea267de817978e52c3c2a706552bfe6a656c573c362bdef`.

Sampled source backdrop at `(20,300)` was RGB `(48,66,123)`; an empty board cell at `(100,900)` was `(29,34,62)`. The new local start screenshot samples `(48,69,126)` on the backdrop and `(29,34,62)` in the empty board. The new cell center matches that source sample; the backdrop sample is within 3 RGB levels per channel. The source frame contains an edited challenge banner, and the clip is shared Block Blast gameplay rather than a Lite app capture. These pixel samples establish the board-surface color correction only; they do not estimate whole-screen similarity.

## Touch record

The first random tray piece was `single, cyan` (one cell). A touch drag began at `(73.33,735)` on the tray piece and ended at `(41.88,255.38)`, the center of the top-left board cell. The resulting state was:

- Score: `0 → 1`.
- Best: `0 → 1`.
- First tray slot: disabled and empty.
- Other two tray pieces: still available.
- Initial “Drag a block onto the board” hint: hidden.

Input was sent as touch events through Chrome's mobile device emulation. No physical Android device was used. This is a manual single-move interaction check, not an automated test or a full-session rule audit.

The fresh Chrome service-worker registration activated `block-blast-lite-shell-v6` and controlled the page. This confirms the edited shell cache is installed; offline play with the network disconnected was not tested.

## Remaining gaps

The source clip is not Lite-specific, and the official Google Play screenshot images could not be inspected in this review. Line-clear/game-over flow, Lite spawn distribution, real Android touch behavior, and clean original audio still need separate evidence. This review does not support an 80–90% whole-game fidelity claim.

## Second fidelity and touch pass — 2026-12-02

### Source checks

- Rechecked the [official Block Blast Lite Google Play listing](https://play.google.com/store/apps/details?gl=us&hl=en&id=com.blockblast.lite). It describes an 8×8 board, drag-and-drop placement, row and column clears, combos, high scores, offline play, and no time limit. The page lists 18 screenshots, but this review could not inspect their image contents in the browser.
- The [official Block Blast YouTube channel](https://www.youtube.com/@BlockBlastOfficial) still has no Lite-specific playthrough identified in this pass. The [60-second challenge clip](https://www.youtube.com/watch?v=v1fSYaYFghE) is shared Block Blast evidence only. At 0:03 it shows the empty 8×8 play surface; it is an edited challenge video, so it cannot establish every Lite-only screen detail.
- The official developer replies on the Play listing confirm that Beta is in the top-right and opens custom photo selection. Keep that feature, while treating its exact layout and image treatment as unverified.

### UI adjustment

The recreation's first screen previously added a centered “Drag a block onto the board” overlay and a persistent “Complete a row or column to clear blocks” footer. Neither label is visible in the reviewed 0:03 shared gameplay frame, and the Lite listing does not describe either as a persistent HUD element. Both are now hidden in the default play screen; their instructions remain available under Settings → How to play. This is a conservative match to the observed gameplay surface, not proof that the installed Lite app never shows a first-run tutorial. The service-worker shell is now `block-blast-lite-shell-v7`.

### Mobile Chrome input and rule check

- Browser: Chrome 158 headless, mobile emulation, CSS viewport 390×844, DPR 2, touch enabled. This is browser touch emulation, not a physical Android phone.
- Test-only deterministic input forced the random generator to the one-cell cyan piece so the row-clear sequence could be reproduced. The production generator was not changed.
- A real CDP touch drag moved the tray piece from `(73.33, 735)` to the top-left board cell center `(41.875, 255.375)`. The score and best changed `0→1`, the selected tray slot was consumed, and the default hint stayed hidden.
- Then two rows were prepared to seven cells each, and the last cell of each row was placed on consecutive moves. The first line clear ended at score 95; the second ended at 186 with `Combo 2` visible. All 16 sampled cell centers in those cleared rows matched the empty-cell canvas color RGB `(29, 34, 62)`. This verifies one placement, row removal, score animation, consecutive-clear combo state, and tray refill in the current build. It does not verify the complete round, final game-over sequence, or the official score formula.
- The fresh session activated and was controlled by service-worker shell v7.

### New local captures

These screenshots show the recreation, not source media. SHA-256 values make the reviewed local states identifiable:

- [v7 start, 390×844](./playwright-v7-start-390x844.png) — `d208c421d78be0a93500e9b13347e67562ed0e7550e242276c2146f136297641`
- [after touch drag](./playwright-v7-after-drag-390x844.png) — `d683d017aea22fade6ced516f7d99807a9c86570866c0e48085ba5fe2a476cc4`
- [after first row clear](./playwright-v7-after-first-clear-390x844.png) — `463e59c3a4c19ff9823f7c3346e337cf7c45adc5e604aae75b13852976562c2f`
- [after consecutive second clear](./playwright-v7-after-combo-390x844.png) — `c5c8cfe0d421b1e0cd580db92cf4571572982b9ff0b9b20050944287fd0265d4`

### Fidelity status

**Not passed.** This pass reduces unsupported tutorial copy and verifies more of the touch/clear loop, but there is still no Lite-specific gameplay capture or same-state store screenshot comparison. The spawn distribution, exact scoring, full game-over flow, physical Android Chrome behavior, and clean source music/effects remain unverified. The Web Audio track and effects are still approximations; the available official video mixes music, gameplay audio, and edit sound design, so its soundtrack cannot be transcribed reliably.
