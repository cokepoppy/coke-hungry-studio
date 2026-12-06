# Block Blast Lite — Pass 05: short-screen tray spacing

## Status

**Not passed** for 80–90% whole-game fidelity. This pass makes and measures one local UI correction against the current official Play gallery: the three tray slots are too far apart on a 390×640 viewport. It does not validate a full game session, original audio, or all game states.

## Source and measurement

The source is [Block Blast Lite on Google Play](https://play.google.com/store/apps/details?id=com.blockblast.lite), listing update shown as Dec 1, 2026. The current listing's screenshot 2 of 15 was fetched on Dec 6, 2026 from this [official image URL](https://play-lh.googleusercontent.com/X-Wq5Ium2WcYhPYKYQ6Q82ze4lybbSUYnArFXBNiNZ6j_8YvHqIyM6pP48wWPQvqNnD0XUnER6_FoKeYHYBHYw=w1080-h1920). The downloaded 1080×1920 asset is `google-play-screenshot-02-2026-12-06.png`; its SHA-256 is recorded in `tray-layout-comparison.json` and `SHA256SUMS`.

This is a promotional phone composite, not an unedited app capture. Its approximate screen crop is `(x=119, y=180, width=861, height=1415)` and its board rectangle is estimated at `(140, 504, 808, 808)` source pixels. At a 390×640 scale, that places the board at about **x=9.51, y=146.54, 365.99×365.46 CSS px**. The local board is **x=12, y=147, 366×366 CSS px**, within about 2.5 px horizontally and 0.6 px on the other measurements.

The source tray's red 2×2, yellow line, and purple corner cluster centers are approximately **[91.72, 190.47, 289.22] CSS px** after mapping the phone crop to 390×640. Center estimates have about **±5 px** uncertainty because the source is a marketing composite and the crop and tray bounds are approximate. The local opening screenshot is a deterministic blank-board fixture with three yellow single-cell pieces, so piece shapes and game state do not match. The comparison uses tray slot centers only and deliberately does not calculate whole-screen pixel error.

![Official source, local before, and local after at the same 390×640 screen size](screen-tray-triptych-390x640.png)

Pixel-mask center estimates from the local screenshots:

| Tray position | Official estimate | Local before | Local after |
| --- | ---: | ---: | ---: |
| Left | 91.72 px | 73.25 px | 88.25 px |
| Center | 190.47 px | 194.50 px | 190.50 px |
| Right | 289.22 px | 316.25 px | 293.25 px |

The RMS horizontal center error falls from **19.04 px to 3.07 px** in this single measurement. The source center estimates all fall within about 5 px of the revised tray positions. The full values, source ROI, screenshot hashes, board geometry, and measurement method are in `tray-layout-comparison.json`.

## Change and touch records

- On the short-screen CSS breakpoint, the tray grid is 300 px wide, centered and shifted 4 px left. The tray remains three slots; the 390×640 board layout is unchanged.
- The service-worker shell cache is now `block-blast-lite-shell-v14` so returning installs fetch the revised CSS.
- `after-640x390-touch-replay.json` records a CDP touch placement at 390×640 / DPR 2. It placed the first single cell at `[0,0]`, changed the score 0→1, and reported no runtime or console errors.
- `after-844x390-touch-replay.json` records the same touch at 390×844 / DPR 2. The short-screen tray adjustment does not apply at that height; the touch still placed a cell and changed the score 0→1.
- These are Chrome 158 mobile/touch emulations on a desktop Mac, not physical Android Chrome runs. The capture script bypasses the service-worker cache to ensure it renders the current workspace files.
- Pass 04 separately recorded an 8-cell row clear and an offline reopen on shell v13. Those results cover those specific paths only; this pass does not treat them as proof of full-game fidelity. The new v14 offline shell has not been separately replayed here.

## Still unknown

The current store card shows one mid-session promotional state, not a natural Lite gameplay recording. Lite-specific random piece distribution, scoring and combo details across a session, game-over/restart parity, complete animation timing, physical Android behavior, and original music/effect stems remain unverified. No Lite-specific audio source was found in this pass. The result is **Not Passed** for 80–90% overall similarity.

## Reproduction

From the review worktree root:

1. Start a local server: `python3 -m http.server 4247 --bind 127.0.0.1`.
2. Start headless Chrome with a unique DevTools port (this capture used `19420`): `'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' --headless=new --no-first-run --disable-default-apps --remote-debugging-address=127.0.0.1 --remote-debugging-port=19420 --user-data-dir=/tmp/blockblast-lite-pass05-profile about:blank`.
3. Capture the 390×640 path with `CAPTURE_VARIANT=after VIEWPORT_HEIGHT=640 CHROME_DEBUG_PORT=19420 BLOCK_BLAST_URL=http://127.0.0.1:4247/block-blast-lite/ node block-blast-lite/research/mobile-review-2026-12-04/pass-05/mobile-layout-touch-replay.mjs`.
4. Repeat with `VIEWPORT_HEIGHT=844` for the representative taller viewport.
5. Rebuild the source/local comparison with `python3 block-blast-lite/research/mobile-review-2026-12-04/pass-05/compare_tray_layout.py`.
