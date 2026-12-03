# Mahjong Blast — Level 2 tile-depth pass

**Decision: not passed** at the 80–90% whole-game target. This pass adjusts the raised material of the Level 2 reference stack using the first-party listing's realistic/3D tile emphasis and the 2025 third-party gameplay capture. It does not recover the original tile assets or board data.

## Reference and visual change

- Primary gameplay frame: the 2025 [IOSTouchplayHD capture](https://www.youtube.com/watch?v=81miCoAAznE), exact-decoded at 39.000s, PTS 1167000/29939, 294×640. The archived source frame SHA-256 is b0a63cf3aa5acf3b229a24ed5537e936d11edcd6eeb63033b7f6ffc06f08ba63.
- First-party references checked 2026-12-03: [Nebula Studio / HURELAX](https://www.hurelax.com/) presents Mahjong Blast as matching tiles and clearing the board; the current [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.mahjongtile) describes free identical-tile matching, timer-free play, and progressive levels. The listing reader did not provide screenshot pixels for this pass, so no store-image pixel comparison is claimed.
- The source frame shows a close-fitting raised stack with gray-blue sidewalls, pale tile faces, inner edge detail, and contact shadows. The local board already matched the broad portrait footprint, but its pale flat-looking edges were a major visual difference. The Level 2 reference-stack tiles now use a cooler beveled face and layered gray-blue sidewall/contact shadows; other board types keep their existing tile treatment.
- Bumped the game script URL and service-worker cache from v12 to v13 so repeat installs and offline reloads use the updated CSS.

## Same-size frame comparison

The local capture is 780×1688 device pixels at Chrome mobile emulation 390×844 CSS px / DPR 2. It was resized to the source's 294×640 with Lanczos; no crop, registration, or color correction was used. Raw pixel-error diagnostics changed as follows:

| Region | Before RGB MAE | After RGB MAE | After pixels within max-channel Δ16 |
|---|---:|---:|---:|
| Full frame | 39.3613 | 36.4683 | 32.66% |
| Board | 66.1925 | 59.8625 | 10.11% |
| HUD | 22.7681 | 22.7681 | 8.68% |
| Powerups | 26.9304 | 26.9028 | 65.03% |
| Bottom inset | 4.5477 | 4.5477 | 99.66% |

These are error diagnostics, **not similarity percentages**. The source and local board still differ in exact deal, face art, stack irregularity, and many individual tile positions.

- Source: [source-39.000s.png](source-39.000s.png)
- Updated local frame: [level-2-source-counter-opening-390x844.png](level-2-source-counter-opening-390x844.png)
- Aligned preview: [aligned-local-opening-294x640.png](aligned-local-opening-294x640.png)
- Difference preview: [absolute-difference-opening-x3.png](absolute-difference-opening-x3.png)
- Machine-readable values: [comparison.json](comparison.json)

## Touch, runtime, and offline evidence

Chrome 158 Headless mobile emulation used 390×844 CSS px, DPR 2, one touch point, and CDP Input.dispatchTouchEvent; this is not a physical Android device. The opening state had 96 tiles and 22 free tiles. Three legal matching pairs cleared on touch for scores 30→70→120 and the HUD values 2→3→3→2, with no runtime exceptions. The service worker activated as mahjong-blast-wonders-v13; a network-offline reload reopened Level 2 with 96 tiles and Matches 2.

The replay, exact browser state, touch targets, screenshot hashes, and offline result are in [source-counter-touch-replay.json](source-counter-touch-replay.json). Rerun it with the repository server on port 4244 and Chrome remote debugging on port 19254:

~~~
node mahjong-blast-wonders/research/mobile-review-2026-12-03/pass-06/source-counter-touch-replay.mjs
python3 mahjong-blast-wonders/research/mobile-review-2026-12-03/pass-06/compare_frames.py
~~~

## Audio and remaining gaps

The available 2025 YouTube AAC is a mixed soundtrack. The earlier audio review found action-aligned bursts but could not separate music, effects, or any added video soundtrack; no clean official stems were found. This pass makes no audio change and does not claim a direct cue match. See [the reference notes](../../REFERENCE_NOTES.md).

The home/settings/event and daily screens, exact source deal and faces, full level/result flow, source counter semantics outside the sampled states, and physical Android behavior remain unverified. The third-party capture may show a different app version. Overall fidelity remains **not passed**.
