# Word Solitaire Go — Pass 07

**Outcome: a narrowly improved icon-center match; the wider toolbar comparison is effectively unchanged. Whole-game fidelity remains NOT PASSED.** This pass does not claim the requested 80–90% recreation.

## Official rule and UI evidence

- The official [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.wordsolitaire) and [Apple App Store listing](https://apps.apple.com/us/app/word-solitaire-go/id6758197491) say each level starts with a partially revealed layout, group cards establish foundations first, word cards are drawn and placed into matching sets, and moves are limited.
- Those listings do not specify exact card order, move cost for every action, exact move budgets, loss/retry flow, or the behavior behind each bottom toolbar symbol. Those details remain unverified; this pass does not change them.
- Apple screenshot 1 directly shows five bottom symbols in order: undo arrow, bulb, circular arrows, magnet, and gear. The captured still is 221×480 with SHA-256 `618ec8c16080b5ea883787363492e586f7c1853cbac2cc1d09204f942f639f7a`. It shows Sea life 4/5, Numbers 1/3, Flowers 0/5. The image is kept in `/tmp/wsg-pass07-source.jpg`, not in Git.
- No attributable gameplay video or source audio was used for this icon-only pass. Animation timing and music/effects remain unverified.

## Change

- Replaced the five toolbar text/emoji glyphs with inline SVGs shaped to resemble the five visible source symbols; enlarged the symbols and shifted the button row 1 CSS px right.
- Existing button handlers, move rules, and accessible labels stay in place. In particular, the local third control still invokes its existing Joker action and the fourth still draws/recycles cards; the still does not prove those are the source controls' actions.
- Bumped the service-worker shell cache from v7 to v8.

## Image comparison

Pass 06 and Pass 07 captures are the same deterministic after-word action at 390×844 CSS px, DPR3. Both have Undo enabled. They are resized to the source still's 221×480 size with Lanczos. The source and local boards are not identical, so RGB diagnostics are not a fidelity percentage.

| ROI | Pass 06 vs source MAE | Pass 07 vs source MAE | Readout |
|---|---:|---:|---|
| Centered 11×11 glyph cores, five controls | 67.1587 | 61.3394 | Lower; undo, hint, and circular arrows improve, magnet and gear regress |
| Toolbar symbols, crop `(12,390)-(210,426)` | 46.6475 | 46.6180 | Effectively unchanged |
| Toolbar and badges, crop `(10,390)-(211,430)` | 42.0410 | 42.0149 | Effectively unchanged |

The glyph-core ROI excludes most of the circular rim and lower-right badges. It measures the visible symbol centers only. Exact vector art, badge values, tool semantics, icon animation and audio still lack source evidence. See [`comparison.json`](comparison.json), [`icon-core-comparison.png`](icon-core-comparison.png), and [`toolbar-source-before-after.png`](toolbar-source-before-after.png).

## Touch replay

The replay used Chrome 158 headless with CDP mobile touch emulation, not physical Android Chrome. It ran at 390×844 and 360×640 CSS px, DPR3. Runtime errors: 0.

Recorded Level 1 path:

1. Start with 26 moves. Place the visible Numbers group into its matching empty foundation: 26→25.
2. Place the already visible word Hundred into Numbers: 25→24, progress 1/3.
3. Attempt to place the Sea life group in Flowers. The local game rejects it, leaves the board unchanged, and spends no move.
4. Draw five cards until the Sea life group appears; place it, then place the visible word Tide: Sea life 1/5.
5. With 17 moves remaining, tap the stock 17 times. The local game reaches 0 and shows “Out of moves”. The same path and result occurred at both viewports.

This records local implementation behavior, not confirmed original move accounting. The listings only state that moves are limited; they do not say whether stock draws or rejected drops cost a move. The run verifies a local loss flow and move counter; a full win path was not verified. Full traces and screenshots are saved in [`touch-replay-390x844-dpr3.json`](touch-replay-390x844-dpr3.json) and [`touch-replay-360x640-dpr3.json`](touch-replay-360x640-dpr3.json), with images for opening, group placement, word placement, five-word progress, and loss.

## Reproduction and checks

```sh
python3 -m http.server 18139 --bind 127.0.0.1 --directory word-solitaire-go

CHROME_DEBUG_PORT=19279 WORD_SOLITAIRE_URL=http://127.0.0.1:18139/ \
  node word-solitaire-go/research/mobile-review-2026-12-06/pass-07/mobile-replay.mjs
VIEWPORT_WIDTH=360 VIEWPORT_HEIGHT=640 CHROME_DEBUG_PORT=19279 \
WORD_SOLITAIRE_URL=http://127.0.0.1:18139/ \
  node word-solitaire-go/research/mobile-review-2026-12-06/pass-07/mobile-replay.mjs
```

`comparison.json` was generated with `compare_reference.py` against the temporary official still. `SHA256SUMS.txt` lists every Pass 07 evidence artifact except itself.
