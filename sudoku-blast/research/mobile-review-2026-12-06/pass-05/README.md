# Sudoku Blast! — Pass 05: official pencil-note screen

Date: 2026-12-06 · branch `codex/sudoku-blast`

## Decision

**NOT PASSED for the requested 80–90% whole-game fidelity.** This pass corrects a source-visible board highlight bug and adjusts the 360×640 short-screen spacing against one official store screenshot. It is a store-screen UI comparison, not a matched puzzle-state or gameplay-video comparison.

## Source and comparison

- Official [Google Play listing](https://play.google.com/store/apps/details?id=com.mathbrain.sudoku), screenshot 2: [pencil-candidate board](https://play-lh.googleusercontent.com/MrNC--g9JYsBP2PnDaKhfUPfzCzE6bOkczzqlgiFEWJb-cuIqB6h1AR3ZgoCjBQxdYHGW7fLvp-IGQsNdEh9vQ=w1080-h1920-rw).
- Retrieved 2026-12-06 as a 1080×1920 WebP; source SHA-256 `75a6ed5a57877f1803ac3ad9c47af200f0e3739b012dfda2fb483bd3bc6c836f`. The source image is referenced, not stored in Git. For reproduction, download the linked image to `/tmp/sudoku-blast-store-notes.webp`.
- Google Chrome `158.0.8127.108`, headless mobile emulation: 360×640 CSS pixels, DPR 3. This produces a 1080×1920 local PNG at the same output dimensions as the store screenshot. The deterministic puzzle seed is `539365894` (`PUZZLE_SEED=0x20261206`).
- `source-local-comparison.png` shows the store screenshot and local render side by side. The comparison script reports raw RGB MAE: full image `20.7858/255`, board crop `31.0317/255`, header/status `13.8599/255`, tools `12.1838/255`, number pad `11.8943/255`. These are error diagnostics for one image, **not similarity percentages**.
- Estimated source board bounds and measured local CSS bounds are both x=15, y=116, 330×330. The highlighted source cell is center cell 40 with a visible `4`; the local deterministic board has an empty center cell with candidates `2, 4, 5, 8`, and its generated clue layout differs throughout. Therefore this is not a same-puzzle pixel match. The selected-cell color samples are also only near each other (source `(200,224,253)`, local `(200,225,255)`), not exact.

## Changes

- Fixed the selected-axis tint: every cell in the active row or column also carries `.is-peer`, whose white background rule used to override `.is-axis-peer`. The more specific combined selector now preserves the pale-blue tint.
- Changed pencil candidate ink from blue to gray, matching the gray pencil marks in the official screenshot.
- Repositioned the status row on short screens so the 360×640 board begins at the same source-normalized y coordinate. Expanded the short-screen board to 330×330 CSS pixels and widened the controls to the screenshot's nearly full-width spread.
- Advanced the service worker cache to `sudoku-blast-mobile-v9`.

## Touch replay

`replay.cjs` uses CDP `Input.dispatchTouchEvent`, not DOM click injection. At Master difficulty it starts a 27-clue puzzle, visits the 54 editable cells, enters every locally valid candidate by touch, switches Notes back Off, and selects center cell 40. The final state retains 182 candidate marks with Notes Off. The run measured horizontal and vertical peer backgrounds as `rgb(240, 245, 252)`, the candidate ink as `rgb(119, 119, 119)`, selected cell as `rgb(200, 225, 255)`, and board bounds x=15, y=116, 330×330 CSS pixels. The fixture and interaction are documented in `touch-replay.json`; it is browser emulation, not physical Android.

## Remaining gaps

- Only one Google Play still is available for this comparison. Its board digits/notes and selected value are not recreated exactly; full home/mode/level flows and game-over progression remain incomplete.
- The official YouTube asset is a six-second promotional edit, not a full playable run. It does not show a complete solve, Killer/Super rounds, or a clean isolated game soundtrack/effects. Existing synthesized audio remains unverified against source.
- Mini-game logic and boards are still broad interpretations because the store description does not disclose their actual rules.

## Reproduction

From the repository root, serve on port 18141 and start a fresh headless Chrome with remote debugging port 19605. Then run:

```sh
CDP_PORT=19605 APP_ORIGIN=http://127.0.0.1:18141 PUZZLE_SEED=0x20261206 node sudoku-blast/research/mobile-review-2026-12-06/pass-05/replay.cjs
python3 sudoku-blast/research/mobile-review-2026-12-06/pass-05/compare_store.py /tmp/sudoku-blast-store-notes.webp
shasum -a 256 -c sudoku-blast/research/mobile-review-2026-12-06/pass-05/SHA256SUMS.txt
```

`compare_store.py` needs Pillow. It writes the comparison metrics and montage; it does not copy the official source into the repository.
