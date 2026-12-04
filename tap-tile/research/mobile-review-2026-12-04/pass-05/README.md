# Tap Tile! mobile comparison pass 05

**Status: Not passed for the 80–90% whole-game target.** This pass adds the source-visible grape tile and records one complete, touch-driven Level 3 match-clear sequence. It does not recreate the source Level 3 board map.

## Source and sampled states

The official [HURELAX site](https://www.hurelax.com/), [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.tiles), and [Apple App Store listing](https://apps.apple.com/us/app/tap-tile/id6762776406) were reviewed alongside the only usable gameplay clip found: the third-party [Must Have Games Tap Tile! video](https://www.youtube.com/watch?v=oS9VwToQfDk). The video is 1280×720 at 60 fps; its portrait game viewport is cropped at `(437, 0)` to 406×720. Video SHA-256, PTS, full-frame and crop hashes are in [frame-ledger.json](frame-ledger.json).

At PTS 23040 (1.50 s), the source tray contains Grapes ×2 and Letter B ×3. The match burst is visible by PTS 26880 (1.75 s); at PTS 30720 (2.00 s), only the two grapes remain in the tray; fragments reach lower board tiles by PTS 34560 (2.25 s); by PTS 46080 (3.00 s), the tray is stable with those two grapes. The selected source frames and local captures use the same 406×720 dimensions:

![Source and local match-clear frames](source-local-match-clear-contact-sheet.png)

## Change and mobile touch replay

The first tile family did not include grapes. This pass adds a hand-drawn grape SVG symbol and makes it available in Levels 1–3. The service-worker shell cache is bumped from v7 to v8.

The replay uses headless Chrome 158 with Android 14 / Pixel 8 user-agent, touch emulation, 406×720 CSS pixels and DPR 1. It is not a physical Android Chrome run. A deterministic fixture assigns Grapes ×2 and Letter B ×3 to five exposed local tiles, then sends real CDP touch events at the center of each tile. This matches the source tray sequence; it deliberately does not claim to reproduce the layered source board map. The source clip does not show reliable tap coordinates or input timestamps, so local touch timing is documented as a replay trace rather than inferred source timing.

| Touch | Viewport point | Resulting tray |
|---|---:|---|
| Grapes 1 | `(350.5, 296.36)` | Grapes |
| Grapes 2 | `(55.5, 355.36)` | Grapes ×2 |
| Letter B 1 | `(55.5, 414.36)` | Grapes ×2, B |
| Letter B 2 | `(173.5, 532.36)` | Grapes ×2, B ×2 |
| Letter B 3 | `(350.5, 473.36)` | Match starts; three B tiles leave the tray |

Each touch's pointer-down/up timestamp, tile id, state, animation sample time and PNG SHA-256 is recorded in [touch-replay.json](touch-replay.json). At the 1500 ms settled capture, the board has 43 tiles remaining, the tray holds the two grapes, the particle layer is empty, and no modal is open; browser runtime errors: 0.

![Local state before the third B tap, at match start, and after the clear settles](local-before-after-touch-sequence.png)

## Audio and remaining gaps

The reviewed video's AAC decoded to 3,295,168 PCM frames per channel, all zero-valued. It provides no usable original music or effect cues. The local synthesized audio was left unchanged, and its match to the game remains unverified; see the [audio study](../../REFERENCE_NOTES.md).

The comparison sheet shows substantial differences in the complete tile map, layered board geometry, harbor artwork, controls, tray skin, tile illustrations and particle gloss/density. The clip also does not provide enough evidence for booster outcomes, failure/retry, full progression or the result character. Full-resolution frame MAE values in the ledger only locate differences between these visibly different scenes; they are not a similarity score. The 80–90% scorecard therefore remains **Not passed**.
