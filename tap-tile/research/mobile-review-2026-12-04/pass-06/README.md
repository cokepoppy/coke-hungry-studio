# Tap Tile! mobile comparison — Pass 06

**Status: Not passed for the 80–90% whole-game target.** This pass addresses the largest documented Level 3 gameplay-screen gap left by Pass 05: the local board was a regular six-column layout while the reference clip showed a broader, taller, irregular layered board.

## Source evidence

The source was checked against the [HURELAX studio site](https://www.hurelax.com/), the [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.tiles), the [Apple App Store listing](https://apps.apple.com/us/app/tap-tile/id6762776406), and the usable third-party [Must Have Games gameplay video](https://www.youtube.com/watch?v=oS9VwToQfDk). The reviewed clip is 1280×720 at 60 fps; its portrait viewport is cropped at `(437, 0)` to 406×720. Source video and frame hashes, exact PTS, and the earlier five-frame match-clear timeline are recorded in [Pass 05's frame ledger](../pass-05/frame-ledger.json).

At PTS 23040 (1.50 s), the source shows Level 3, Grapes ×2 and Letter B ×3 in the tray, and the irregular layered board. The frame is mid-play, so it does not reveal the complete initial board layout. The comparison is therefore a silhouette reference, not a claim that the tile coordinates or icon distribution were recovered exactly.

![Level 3 board shape comparison](board-shape-contact-sheet.png)

## Pass 06 change

Level 3 now uses a 7-column by 8-row shape with 42 base positions and six overlapping upper-layer tiles, for 48 tiles total. The board faces are sized to fill more of the available mobile screen, and the board is raised slightly. Levels 1–2 retain their previous layout. The tile map is an approximation derived from the visible source frame; exact source coordinates remain unavailable.

The service worker shell cache is bumped from v8 to v9 so installed mobile clients fetch the updated game script and stylesheet.

## Mobile touch replay

Run the replay from the repository root with:

```sh
node tap-tile/research/mobile-review-2026-12-04/pass-06/touch-replay.mjs
```

It launches headless Chrome with Android 14 / Pixel 8 user-agent and touch emulation at 406×720 CSS pixels (DPR 1), then sends CDP touch events through the exposed board tiles. This is **emulated mobile Chrome, not a physical Android handset**. A deterministic fixture assigns Grapes ×2 and Letter B ×3 to the five selected exposed tiles so the recorded local replay follows the source-visible match sequence. The fixture does not prove the original board's tile assignment or source tap coordinates.

The replay begins with 48 board tiles and 42 exposed tiles. Five touch actions put Grapes ×2 and B ×3 in the tray; the B match clears three tiles. After 1500 ms, 43 tiles remain, two grapes remain in the tray, no particles remain, no modal is open, and the browser reports no runtime errors. Pointer traces, every selected coordinate, state transition, screenshot name and SHA-256 are in [touch-replay.json](touch-replay.json).

## Audio and remaining fidelity gaps

The reviewed video has an AAC stream, but its decoded PCM was all zero-valued (3,295,168 frames per channel). That recording supplies no usable original music or effects to compare; no original game audio file was available in the reviewed sources. Local synthesized sound remains unverified.

The board silhouette is closer, but the harbor scene, HUD/control arrangement, tray styling, tile illustrations, tile shading and particle look still differ visibly. Full progression, booster outcomes, failure/retry and result screens also lack source coverage. No whole-game percentage is supported by the available evidence; keep the 80–90% scorecard **Not passed**.

## Reproducible artifacts

- [Replay script](touch-replay.mjs) — mobile emulation, touch input and capture.
- [Comparison script](compare-frames.py) — rebuilds the board-shape contact sheet from the retained Pass 05 source crop and Pass 06 local capture.
- [Evidence summary](evidence.json) — source, geometry, browser, audio limitation, and hash references.
- [Capture folder](.) — local PNGs and machine-readable replay trace.
