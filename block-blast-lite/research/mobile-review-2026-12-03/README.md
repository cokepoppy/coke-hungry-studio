# Block Blast Lite mobile visual review — 2026-12-03

## First-party static reference attempt

- Source listing: [Block Blast Lite on Google Play](https://play.google.com/store/apps/details?hl=en_US&id=com.blockblast.lite), reviewed 2026-12-03 (Asia/Shanghai). It currently lists 18 screenshots and says the Lite loop uses an 8×8 board, drag-and-drop, row/column clears, combos and high scores, with offline play and no time limit. The listing reports an update on Dec 1, 2026.
- The first screenshot link on that official page resolved to [`https://play-lh.googleusercontent.com/yDZzj6st3g3pULyWKhH9eYw4PjRpvgrUuRDZDYqOqnn3rmeBRcDugcxWEAZ5XJv4COeXrgCHzl_SuaE7uOc1cA=w526-h296`](https://play-lh.googleusercontent.com/yDZzj6st3g3pULyWKhH9eYw4PjRpvgrUuRDZDYqOqnn3rmeBRcDugcxWEAZ5XJv4COeXrgCHzl_SuaE7uOc1cA=w526-h296). This is the direct Google Play image URL returned from screenshot 1 of 18.
- A single bounded direct fetch on 2026-12-03 ended after 25.0086 seconds with curl status `000` and zero bytes. The Google Play HTML still exposed the image link, but no image body or decoded dimensions were received. A previous browser image attempt returned HTTP 400. I found no separate official HURELAX screenshot page in this pass.
- **Reference visual boundary:** because the official image pixels could not be opened, its screen crop, colors, spacing and layout cannot be sampled or compared. No source-side color/layout values are inferred from the filename or the URL's requested rendition parameter.

## Mobile Chrome touch replay

The local build at branch `codex/block-blast-lite`, commit `a5b60cb`, was opened in headless Chrome 158.0.8127.91 with a mobile viewport of 390×844 CSS px and DPR 2. Seven actual CDP touch drags exercised the tray-to-board pointer path. This is mobile emulation, not a physical Android phone.

The test used a controlled deck to reach observable states: three horizontal four-cell pieces, then three 3×3 squares. It filled and cleared the first row with two pieces (`score 0→18`, including the local `+10` clear feedback), placed the remaining four-cell piece (`18→22`), then placed the four squares in the board corners. The last placement produced the `No more moves` dialog with final/best score 58. These are local implementation observations; the controlled sequence does not establish Lite spawn weights or validate the local score formula against the inaccessible Lite app.

Local screenshot boundary: the board canvas occupied CSS rect `x=20, y=233.5, width=350, height=350` in the 390×844 viewport. The empty cell fill is `#1d223e`; the sampled page backdrop is the local blue gradient. These measurements describe the recreation only and are not source-match measurements.

Screenshots and hashes:

- `start-390x844-dpr2.png` — `09c9ff657347707f3c184bd56ed6cfc30f91d6fae39a7e261bd79290c50f978f`
- `after-row-clear-390x844-dpr2.png` — `6f1363f97db0e1cb52982c1e5c3a464cc2757106c0905574a7f3e59be09e2129`
- `round-over-390x844-dpr2.png` — `e33633b3d8fa003c863289e79b111ca8aeebee6cb92a1248cfe045633f3c0782`
- Full move trace and environment: [`manifest.json`](./manifest.json)

## Fidelity and audio boundary

This pass makes no product-code change: the source screenshot pixels were not available to demonstrate a concrete visual mismatch. The official store text supports the broad rules above, while this replay verifies only that one complete local controlled round can be played through touch input. It does not establish whole-screen similarity, exact Lite scoring/spawn logic, physical-device Chrome behavior, or exact clear/game-over presentation.

No clean Lite music or effects source was available. The existing local Web Audio cues remain procedural approximations. The official channel's shared Block Blast challenge clip remains edited, cross-mode visual evidence with mixed audio, not a Lite recording or source-audio reference. **Fidelity remains not passed.**
