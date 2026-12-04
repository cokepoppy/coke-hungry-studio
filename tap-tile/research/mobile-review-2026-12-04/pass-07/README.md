# Tap Tile! mobile comparison — Pass 07

**Status: not passed for the 80–90% whole-game target.** This pass improves only the Level 3 mobile composition visible in one source frame: the seven-slot tray and four bottom tool buttons. It adds a state-aligned local screenshot and an annotated inventory of readable source tile faces. The full source board map is still not recovered.

## Sources and frame provenance

- The [HURELAX/Nebula Studio site](https://www.hurelax.com/) lists Tap Tile! among its games.
- The official [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.tiles) identifies Nebula Studio and the `com.nebula.tiles` package. Its published rules describe tapping tiles, matching three identical tiles, planning moves, and clearing the board.
- The official [Apple App Store listing](https://apps.apple.com/us/app/tap-tile/id6762776406) also identifies Tap Tile! by Nebula Studio and describes the triple-match rules.
- The video is the third-party [Must Have Games — “Tap Tile! Gameplay Video for Android Mobile”](https://www.youtube.com/watch?v=oS9VwToQfDk). Its description attributes `id=com.nebula.tiles`; it is not an official studio capture.
- Source video SHA-256: `0f6ce7d692302c3348d965f624455c6482efd4e255b041cb374f75c84da808fa`, 1280×720 at 60 fps. The portrait viewport is crop `(437, 0, 406, 720)`.
- The primary frame is **1.500 s / PTS 23040 / time scale 15360**. Full-frame SHA-256: `016970ceb68017244c4db25e9e0f72a3bc3b5b4d35dafd94d83bc6826fa23df4`. Its retained 406×720 crop SHA-256 is `0da455ef37a623627c356c2452bf526644b19a2ede844d745b5145fbce66bf96`.
- The frame shows Level 3 and a tray containing Grapes ×2 and Letter B ×3. The source clip begins during a level; its earlier board deal and the five tap coordinates are not visible. The annotated map lists only 28 readable/partly readable tile faces, not every remaining card or the layer graph.

[Annotated source tile-face map](source-sample-visible-face-map.png) and [machine-readable observations](source-sample-visible-faces.json) point out the visible sample. Centers were measured manually on the native crop, with roughly ±2–3 px uncertainty. Entries marked medium confidence are partly covered. These measurements do not reconstruct a full deal.

## Pass 07 change

The video shows a higher, taller seven-slot tray than the prior local build, plus four large circular controls aligned around y=642. Level 3 now uses a 380×61 px tray beginning at y=64, hides the back/help buttons absent from this sampled screen, and places four 72 px tool buttons near the source centers. Its board tiles use a 54.5 px face size with 1 px spacing and a small position adjustment. Levels 1–2 are unchanged. The service-worker shell cache is bumped from v9 to v10.

The native-size [source/local comparison](source-local-state-comparison.png) shows both the improvement and its boundary. The local fixture recreates the observed tray inventory before clearing; board arrangement, tile artwork, background scene, slot skin, shadows, and control art still differ substantially.

### Layout measurements at 406×720

| Landmark | Source frame | Pass 06 local | Pass 07 local |
|---|---:|---:|---:|
| Tray top / height | y=64 / ≈62 px | y≈46 / 55 px | y=64 / 61 px |
| Mean tool-center distance from source | — | ≈54.34 px | ≈0.70 px |
| Tool diameter | ≈72 px | 39 px | 72 px |
| Board width / tile face / gap | ≈388 / 54 / 1 px | 372 / 49.7 / 4 px | 387.5 / 54.5 / 1 px |
| Title center | (203, 32) | — | (203, 32) |

Source bounds are manual raster measurements (about ±2 px); local Pass 07 values come from Chrome `getBoundingClientRect()`. Pass 06 values are reconstructed from its recorded CSS and checked against its screenshot. The local board's lower edge remains about 9.5 px above the sampled source's visible tile extent, and its arrangement is still the wrong shape. These are layout measurements for this one state, not an image-similarity percentage.

## Touch and match replay

Run from the repository root:

```sh
node tap-tile/research/mobile-review-2026-12-04/pass-07/touch-replay.mjs
```

The script launches Chrome 158 with Android 14 / Pixel 8 user-agent emulation, touch input at 406×720 CSS pixels and DPR 1. It assigns Grapes ×2 and B ×3 to five available local tiles, then sends five CDP touch events. The fixture holds the match for 500 ms and waits 320 ms before capturing a stable local screenshot with the same five-item tray. The shot is state-aligned to source PTS 23040, **not time-aligned** to 1.500 s; the video does not expose prior tap times or points.

Recorded local sample state: 43 board tiles remain, Grapes ×2 and B ×3 are in the tray, no particles or modal are visible. The match then starts with 240 particles. After the clear settles: 43 remain on the board, Grapes ×2 remain in the tray, particles are gone, no modal is open, and no runtime errors were recorded. The local touched tile IDs and exact CSS points are retained in [touch-replay.json](touch-replay.json). The source video does not show the five tap points or exact input timestamps, so this trace verifies the local touch path only.

This is emulated mobile Chrome, not a physical Android handset.

### 390 px mobile width check

After the 406×720 replay, the same Chrome session was resized to 390×844 CSS pixels. The trace records `document.documentElement.scrollWidth === window.innerWidth === 390` and `body.scrollWidth === 390`. The tray spans x=13..377; all four tool rectangles stay inside the viewport (x=34.18..375.11, y=731.84..801), with no clipping. See [touch-replay.json](touch-replay.json) and [the 390×844 capture](local-390x844-responsive-check.png).

## Audio and open gaps

The reviewed source video has an AAC stream, but the existing audit decoded 3,295,168 PCM frames per channel and every sample was zero. It contains no usable music/effect cue for synchronization or copying. This pass did not change local synthesized audio; it remains unverified against the game.

The Level 3 board layout is still a regular local arrangement, unlike the source's layered ring-shaped field. Only 28 source-visible faces are annotated; the full tile count, coordinates, hidden tiles, and cover graph are unknown. Tile artwork, harbor/city scene, exact tray/button art, shadows, shard particles, result character, full progression, booster and fail/retry flows, economy, and audio remain incomplete or unsupported by this clip. No whole-game percentage is supported; keep the **80–90% scorecard not passed**.

## Artifacts

- [Mobile touch replay script](touch-replay.mjs)
- [Replay trace and source frame ledger](touch-replay.json)
- [State-aligned native-size comparison](source-local-state-comparison.png)
- [Measured UI geometry and before/after deltas](layout-measurements.json)
- [Annotated visible source faces](source-sample-visible-face-map.png) and [face observations](source-sample-visible-faces.json)
- [Annotation builder](annotate-source-map.py) and [comparison builder](compare-frames.py)
- SHA-256 digests for all Pass 07 artifacts: [SHA256SUMS](SHA256SUMS)
