# Tap Tile! source-aligned pass 04 — 2026-12-03

## Sources and review scope

- The [official HURELAX / Nebula Studio site](https://www.hurelax.com/) lists Tap Tile! and describes its tap-and-match premise.
- The [official Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.tiles) and [Apple App Store listing](https://apps.apple.com/us/app/tap-tile/id6762776406) confirm the core rules: tap/collect tiles, clear matching triples, manage the collection tray, and finish the board.
- The usable gameplay reference is the third-party [Must Have Games 75-second recording](https://www.youtube.com/watch?v=oS9VwToQfDk), uploaded May 10, 2026. Its description names package `com.nebula.tiles`. It is a screen capture, not an official trailer. The source video reviewed locally is 1280×720 at 60 fps, SHA-256 `0f6ce7d692302c3348d965f624455c6482efd4e255b041cb374f75c84da808fa`.

The portrait playfield is the crop x=437, y=0, width=406, height=720. Source screenshots are referenced by video time and full-frame SHA-256 in `evidence.json`; source frames are not copied into the repository. The comparison is visual and time-aligned, not a pixel-difference score.

## Largest observed gap and change

The old local burst emitted 144 regular shards from one point at the center of the tray. In the reference at 1.75 s, debris already overlaps the three matched tray items; at 2.00 s the matched icons have cleared and a bright, irregular cloud fills the upper and middle board; at 2.25 s debris reaches the lower board.

This pass changes the burst to 240 irregular shards in three randomized waves and distributes their origins across the three matched tray slots. The wave interval is 55 ms. The shards use three polygon shapes and a pale white-blue glow. The particle layer now sits above the tray's stacking context so debris can render over the matched icons. The tray clear animation now completes in 360 ms, leaving the two unrelated items visible by the reference's middle frame.

## Reproducible frame and touch evidence

`local-406x720-match-burst-220ms.png`, `...470ms.png`, and `...720ms.png` are local Chrome captures sampled relative to the moment `#tray.matching` appears. The deterministic replay taps Pear and Letter A, then taps three exposed Potted plant tiles. Its tray setup therefore matches the reference's two unmatched items plus a triple, although the item artwork and board map differ. `frame-test-result.json` records the viewport, seed, capture-call times, and browser state after each screenshot call. Local screenshots are 406×720 CSS pixels at DPR 1.

At 220 ms, local fragments are now visible over the three matched tray tiles, where the previous build hid them behind the tray. At 470 ms, the tray contains only the two unmatched items and shards occupy the upper/central board. At 720 ms, the tray remains at two items and fragments have reached the lower board. The source has denser, more glossy 3D-looking fragments and stronger bloom; the local angular flat shards remain an approximation.

The 390×844 CSS, DPR 2 Chrome touch-emulation replay is documented in `mobile-test-result.json`, with screenshots for start, two items in the tray, the match burst, and post-clear. Five touchscreen taps (Pear, Letter A, Potted plant ×3) produce 240 particles during the match. After 500 ms the game remains on Level 3, with 43 board tiles plus 2 tray items, no active match, no particles, no open modal, no page errors, and the `tap-tile-shell-v7` service-worker cache active. This is Chrome touch emulation, not a physical Android device.

## Audio and remaining fidelity gaps

The reviewed YouTube file contains an AAC stereo track, but decoding it to PCM produced only zero-valued samples. That recording cannot establish the game's original music or sound effects, so the local synthesized cues remain unverified against the source.

This pass is **not an 80–90% whole-game fidelity pass**. It improves one observed match-clear sequence. The source board map and tile drawings, harbor art, full UI skin, 3D koala result art, booster effects, failure/retry flow, broader level progression/economy, and original synchronized audio remain visibly different or insufficiently documented by the available footage. No global percentage is justified by this narrow comparison.
