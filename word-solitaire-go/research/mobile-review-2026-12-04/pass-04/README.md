# Word Solitaire Go — Pass 04

## First-party material

- Official Google Play listing: [Word Solitaire Go](https://play.google.com/store/apps/details?id=com.nebula.wordsolitaire). The page describes partially revealed layouts, opening group foundations, drawing word cards, sorting them into sets, limited moves, and gradually increasing difficulty.
- Official studio site: [HURELAX](https://www.hurelax.com/).
- Six unique Google Play screenshot links and the YouTube search history are kept in [`research/REFERENCE_NOTES.md`](../../../REFERENCE_NOTES.md). The current listing page extraction repeats those six links three times as 18 gallery entries.
- Exact-title/package searches on YouTube were repeated on 2026-12-04. They returned no attributable gameplay recording. Similar-name games were excluded. Thus no original action frames, animation timing, or isolated game audio can be measured.

The six portrait screenshots were visually inspected in the preceding review pass. They show the blue textured board, hanging move counter, coin/progress HUD, category foundations, pink-backed word deck, blue five-button toolbar, a beach home screen, a first-win screen, and a reward screen. The source pixels were in a temporary directory that was removed when the turn was interrupted. Re-fetching the Google image CDN from the current environment timed out, so the source files are not attached to this pass and no pixel-difference score is claimed.

## Changes in this pass

- Rebuilt the play screen around the first-party composition: blue board, coin/move/progress HUD, gold/cream category foundations, pink card backs, lower stock tray, blue five-button toolbar, and small footer logo.
- Empty foundations now display the expected category and progress; played group cards display the latest placed word and progress.
- Card faces use title case; the service-worker cache is now `word-solitaire-go-shell-v4`.
- The layout and touch flow were captured at both 360×640 and 390×844 CSS px, DPR 3. On the 360×640 viewport the HUD begins at y=0, category row at y=58, tableau at y=172, stock tray at y=400, and toolbar at y=518. The 390×844 run is in [`mobile-replay-390x844.json`](mobile-replay-390x844.json); the 360×640 run is in [`mobile-replay.json`](mobile-replay.json).

## Touch replay

Chrome 158 headless was configured as a mobile viewport with touch emulation. This is not a physical Android phone. The replay performs actual CDP touch events, not direct JavaScript state mutation:

| Action | Moves | Stock | Result |
|---|---:|---:|---|
| Fresh Level 1 | 26 | 5 | Six face-down cards; visible FLUTE, TIDE, SHARK, and MUSIC group |
| Open MUSIC group | 25 | 5 | One covered card reveals |
| Place FLUTE in MUSIC | 24 | 5 | Foundation shows `1/4` |
| Draw stock | 23 | 4 | One stock card consumed |

No JavaScript or console errors were recorded. Four screenshots and SHA-256 hashes are listed in `mobile-replay.json`.

## Differences and status

This pass is **NOT PASSED** for the requested 80–90% fidelity. The source opening state, category vocabulary/counts, exact deal, illustrated object cards, card-stack spacing, beach home screen, first-win/reward sequences, monetized tool behavior, and game audio are not verified against a playable source build. The source screenshots show varying set sizes (for example 3 and 5) while this browser slice still assumes four words per category. The source-image CDN timeout also prevents a reproducible pixel overlay in this pass. Do not use this entry as evidence of an overall similarity percentage.

Next work should prioritize source-backed category sizes/deals, the beach home screen and two result screens, and drawing the distinct illustrated cards. Do not infer original audio from the current Web Audio synthesis.

## Reproduction

From the `word-solitaire-go` directory, serve the app on port 8126 and start Chrome with remote debugging on port 19254, then run:

```sh
node research/mobile-review-2026-12-04/pass-04/mobile-replay.mjs
```

The script records opening, group placement, word placement, and stock draw state plus local screenshots.
