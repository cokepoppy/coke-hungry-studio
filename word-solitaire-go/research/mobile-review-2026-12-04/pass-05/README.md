# Word Solitaire Go — Pass 05

Review date: 2026-12-04. Status: **NOT PASSED** for the requested 80–90% whole-game fidelity bar.

## Reference used

The strongest available source image is Apple’s first official store screenshot: [Word Solitaire Go App Store listing](https://apps.apple.com/us/app/word-solitaire-go/id6758197491), also returned by the [Apple lookup API](https://itunes.apple.com/lookup?id=6758197491). The listing reports version 1.3.1. Its image URL requests 320×480, while the CDN returned a 221×480 JPEG. The retrieved bytes have SHA-256 `be487b961729a46cf89c2238c6d38d86487577f47276d9d24b8bc79f19211eb3`.

That source frame shows a portrait blue board, three labeled foundations (Sea life 4/5, Numbers 1/3, Flowers 0/5), pink patterned cards, a pink draw card with a flat cap icon, and five bottom controls. The local 390×844 opening screenshot is a similar portrait aspect ratio. It was visually compared with the source still; the game states differ, so this is a layout/art comparison, not a pixel-difference score.

The five Apple source URLs, served dimensions, hashes, and visible state observations are in [source-observations.json](source-observations.json). The 2026-12-04 source review supersedes the older note that no official screenshot pixels could be rendered. Google Play image CDN requests still timed out. Exact-title YouTube searches did not identify an attributable gameplay video; no frame timing or source-audio comparison is claimed.

## Source-backed changes and remaining differences

| Area | Official still / listing evidence | Pass 05 build | Remaining gap |
|---|---|---|---|
| Foundation sizes | The first three gameplay stills visibly show 5/3/5, 6/7/5/6, and 6/6/6/8. | The first three local levels now use those group counts; capacity, completion, hints, and Joker use each group’s word count rather than a fixed four. | Exact source word lists, deal order, and move budgets are not published. Words beyond visible evidence are authored. |
| Matching loop | Store copy describes a partially revealed board, group foundations, drawing word cards, sorting into sets, and limited moves. | The mobile replay opens Numbers, places Hundred for 1/3, then opens Sea life and places Tide for 1/5. | Slotting a group only into its same-name foundation is an inference from the fixed labels. The source stills do not show a mismatched drop. The replay verifies this local rule only. |
| Layout and card backs | The first still has a blue patterned portrait board, cream/yellow foundations, pink patterned face-down cards, and a flat cap icon on the pink stock card. | The mobile CSS now follows the same broad vertical composition at 390×844 and 360×640. Tableau backs are plain pink; the stock cap is a small flat SVG. | The seahorse/flower drawings and card/coin artwork remain approximations, not extracted source art. Source typography, exact dimensions, and active-state effects are not measured pixel-for-pixel. |
| Controls | The still shows undo, hint, circular arrows, magnet, and settings icons. | The build currently exposes Undo, Hint, Joker, Draw, and Settings. | Two control icons/labels and their exact behavior do not match the still. The promotional image does not document the behavior behind those icons. |
| Music, effects, animation | No attributable gameplay video or game-audio sample was found. | Existing local Web Audio and CSS animation remain original approximations. | No source waveform, instrument, exact animation path, or frame timing is verified. |

## Mobile Chrome replay

Run from this directory while the game is served at `http://127.0.0.1:18128/` and Chrome remote debugging is available (default port 19259):

```sh
CHROME_DEBUG_PORT=19259 node mobile-replay.mjs
VIEWPORT_WIDTH=360 VIEWPORT_HEIGHT=640 CHROME_DEBUG_PORT=19259 node mobile-replay.mjs
```

The replay uses Chrome 158 headless, DPR 3, mobile emulation, and CDP touchStart/touchEnd events. It bypasses service-worker/cache state so it exercises the checked-out files. This is simulated Chrome touch input, not a physical Android device.

- [390×844 trace](touch-replay-390x844-dpr3.json): opens Numbers, places Hundred (1/3), verifies an attempted Sea life → Flowers foundation drop does not consume a move or open the wrong group, then opens Sea life and places Tide (1/5). Runtime errors: 0.
- [360×640 trace](touch-replay-360x640-dpr3.json): repeats the same action flow after short-screen layout adjustment. Runtime errors: 0.
- [390×844 opening screenshot](opening-390x844-dpr3.png), [after group](after-group-390x844-dpr3.png), [after word](after-word-390x844-dpr3.png), [after five-word group](after-five-word-390x844-dpr3.png).
- [360×640 opening screenshot](opening-360x640-dpr3.png), [after group](after-group-360x640-dpr3.png), [after word](after-word-360x640-dpr3.png), [after five-word group](after-five-word-360x640-dpr3.png).
- [SHA256SUMS](SHA256SUMS) records local evidence and replay script hashes; official image hashes are in `source-observations.json`.

## Fidelity decision

This pass corrects visible foundation capacities, a high-impact matching-slot bug, the draw-card/back icon mismatch, and short-screen header clipping. The cited first-party stills establish representative UI and counts but do not establish full level content, opening deals, tool behavior, animations, or audio. The current toolbar also differs from the source still. Therefore the whole game does **not** meet the requested 80–90% fidelity bar. Keep this title **NOT PASSED** pending source gameplay/action evidence, remaining screen/control work, and an attributable source-audio reference.
