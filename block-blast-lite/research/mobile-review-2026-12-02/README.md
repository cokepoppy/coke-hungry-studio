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
