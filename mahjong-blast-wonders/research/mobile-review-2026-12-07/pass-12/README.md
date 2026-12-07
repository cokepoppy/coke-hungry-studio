# Mahjong Blast — Pass 12 offline asset-cache correction

**Result: fresh-profile offline launch and one touch match verified; game remains not passed.** Pass 11 introduced tile art under worker cache v20, but its HTML still requested `game.js?v=19`. This pass updates both the HTML module URL and worker cache to v21, then verifies the exact cached assets on a fresh Chrome profile.

## Test setup and evidence

- Local server: `http://127.0.0.1:4282/mahjong-blast-wonders/`.
- Chrome 158 headless mobile emulation, 294×640 CSS px, DPR 1, one touch point; network cache disabled. A fresh user-data profile was used.
- Online first load activates `mahjong-blast-wonders-v21`. After seeding Level 2 and taking the browser fully offline, the service worker serves the page and its assets. The offline HTML references `./game.js?v=21`; the v21 cache contains that exact script, `styles.css`, HTML, audio module, manifest, and icon, and the game module reports as loaded.
- Offline Level 2 opens with 96 tiles and 22 free tiles. A legal pair touch clears two tiles, changing score `0→30` and Matches `2→3`, with no runtime errors.
- Detailed observations, document response source flags and screenshot hashes are in [offline-touch-replay.json](offline-touch-replay.json). Captures: [offline home](offline-home-294x640.png), [Level 2 opening](offline-level-2-opening-294x640.png), and [first pair](offline-level-2-after-first-match-294x640.png).

Reproduce with:

```sh
node mahjong-blast-wonders/research/mobile-review-2026-12-07/pass-12/offline-touch-replay.mjs
```

This verifies the cached mobile shell and a single offline game action only. It does not improve the source board geometry, exact deal, later level flow, audio, or overall visual similarity. The game remains **not passed** against the 80–90% target.
