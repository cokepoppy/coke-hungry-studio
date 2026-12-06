# Sudoku Blast! — Pass 06: current App Store board and keypad

Date: 2026-12-06 · branch `codex/sudoku-blast`

## Decision

**NOT PASSED for the requested 80–90% whole-game fidelity.** This pass matches a current official store board state, restores the keypad's remaining-count labels, and verifies the count changes with mobile touch and undo. The source is still a set of promotional stills, not a complete play session.

## Official source and crop policy

- Official [Apple App Store listing](https://apps.apple.com/us/app/sudoku-blast/id1618041797) and [Apple iTunes lookup API](https://itunes.apple.com/lookup?id=1618041797&country=us) were checked on 2026-12-06. The API returns version **2.6.8**, released 2026-11-26, and six iPhone screenshots.
- Screenshot 6 is [the “Sudoku Master” board and number pad](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/d0/fb/c6/d0fbc616-cbf2-1f13-c34b-63ddebd85f0b/2.png/1200x1200bb.jpg), retrieved as a 552×1200 JPEG, SHA-256 `9131f5ffeeab66affa87e94810442f8daa3fbcbae7dc95a7c8e50c7c87a6a0c0`.
- Screenshot 1 is [the Classic Sudoku phone mock-up](https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/dc/e1/fa/dce1fae9-a83e-91d6-ddb1-7175fd691cee/1.png/1200x1200bb.jpg), also 552×1200, SHA-256 `b629b59c9e6aaabe48261148ea424b2a0790bdb6f3fe4eaa2b7d08be122faa94`.
- These are distinct App Store promo stills. Screenshot 6 supplies the board, selection, tools, and numeric remainder counts; screenshot 1 supplies the `00:13` timer, `Master`, star `0`, and `3/3` status cues. They are **not** combined or described as one observed play moment. The app crops exclude the marketing titles, phone bezel, and iOS status bar.
- Original Apple images are not stored in Git. Their direct URLs and hashes are recorded above and in `touch-replay.json` / `comparison.json`.

The screenshot 6 board has 41 clues. Its selected cell is r1c3 with value 3; the other matching 3s use the pale-blue fill. The displayed number-pad remainders are `[4, 4, 3, 7, 6, 2, 3, 5, 6]`. The replay reconstructs this exact clue arrangement and confirms it has one valid solution.

## Source/local ROI comparison

The local capture is Chrome 158 mobile emulation at 360×790 CSS pixels, DPR 3 (1080×2370 PNG). For each comparison, the local app element is cropped from that PNG and resized to the corresponding Apple app crop. Raw RGB mean absolute error per channel is reported on a 0–255 scale; it is a regional image diagnostic, **not** a fidelity percentage.

| App crop | Source pixel bounds | Local CSS bounds | RGB MAE |
|---|---:|---:|---:|
| Board, screenshot 6 | `(70,388)-(485,802)` | `(9,179)-(351,521)` | 23.2387 |
| Tools, screenshot 6 | `(68,807)-(486,879)` | `(9,529)-(351,585)` | 9.7735 |
| Number pad, screenshot 6 | `(67,887)-(486,974)` | `(9,595)-(351,656)` | 22.1385 |
| Header, screenshot 1 | `(70,254)-(484,309)` | `(16,68)-(344,117)` | 15.8173 |
| Status, screenshot 1 | `(62,310)-(492,343)` | `(9,137)-(351,179)` | 11.3727 |

Screenshot 6 color checks: selected value `3` is `rgb(80, 103, 171)` locally; same-value cells are `rgb(206, 221, 252)`; row/column peers are `rgb(239, 242, 251)`. The matched board, metric detail, and crops are in [the source/local ROI montage](source-local-roi-comparison.jpg).

## Changes

- Added a remaining-count label below each keypad digit. Counts derive from the current board, update after an entry, and restore after undo; a digit key disables when no copies remain.
- Matched the current Apple screenshot's blue selected-value cell, matching-value tint, row/column tint, grid colors, number-key tiles/counts, tool disabled/active states, and tall-screen control placement. Kept the blank-selected-cell styling used by the earlier Google Play notes screenshot.
- The Classic status uses the outlined `3/3` heart from screenshot 1. Screenshot 6 has a red filled heart in its separate Sudoku Master progression state; the two states are not merged.
- Advanced the offline cache to `sudoku-blast-mobile-v15`.

## Mobile touch, layout, and offline checks

- `replay.cjs` creates the screenshot's board fixture, enters the first blank cell with a correct `2` using CDP `Input.dispatchTouchEvent`, confirms the `2` remainder changes `4 → 3` and filled cells change `41 → 42`, then touches Undo and confirms both return to 4 and 41.
- No runtime errors were recorded. The 360px document width stayed at 360px with no horizontal overflow; scroll height stayed at the 790px viewport.
- After the first load, the browser HTTP cache was disabled and Chrome was put offline. Reload served the page from the active service-worker cache; tapping Continue loaded all 81 cells, the saved 41 clues, and the nine-key keypad. The cache contains the app shell, HTML, CSS, JavaScript, audio, manifest, and icon.
- This is headless Chrome touch emulation, not a physical Android phone test.

The [offline resumed board capture](offline-cache-resumed-board-360x790-dpr3.png) covers the full local 360×790 CSS viewport at DPR 3 and is byte-identical to the online board fixture capture (SHA-256 `156148552a6c442137fa96e2c49bcc7e75dfa2a65080383c9606cba6d9e9f788`). The changed-state [correct-touch capture](apple-shot6-after-correct-touch-360x790-dpr3.png) is `a9e86fab3f9e58a5abcb80555a2c68274a63c43f4f697db2c9620486a78cae45`. All asset hashes are also listed in `SHA256SUMS.txt`.

## Remaining fidelity gaps

- The current sources still do not provide a complete home-to-game-to-win video, exact difficulty/mode transitions, or a full round. The screenshot 6 `Sudoku Master` header uses a different progression label from the Classic timer screen, so only directly comparable app ROIs are matched.
- Killer/Super constraints, stars, post-win sequence, and the iOS-listed Arrow Master / One Line game rules remain unverified or inferred. A single still cannot establish animation timing or sequence fidelity.
- The official six-second YouTube promo is an ad mix, not a clean gameplay recording. Its soundtrack/effects cannot isolate Sudoku entry, error, and completion cues. Existing local Web Audio remains an original approximation; source audio fidelity is not verified.

No whole-game percentage is claimed. Sudoku Blast remains **NOT PASSED** at the 80–90% target.

## Reproduction

From the worktree root, download the two official Apple images using the URLs above to `/tmp/sudoku-blast-apple-6-large.jpg` and `/tmp/sudoku-blast-apple-1-large.jpg`. Then run:

```sh
python3 -m http.server 18146 --bind 127.0.0.1
```

Start a fresh Chrome with remote debugging on port 19609, then run:

```sh
CDP_PORT=19609 APP_ORIGIN=http://127.0.0.1:18146 node sudoku-blast/research/mobile-review-2026-12-06/pass-06/replay.cjs
python3 sudoku-blast/research/mobile-review-2026-12-06/pass-06/compare_apple.py
shasum -a 256 -c sudoku-blast/research/mobile-review-2026-12-06/pass-06/SHA256SUMS.txt
```
