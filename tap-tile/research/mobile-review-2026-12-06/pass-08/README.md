# Tap Tile! — Pass 08: Level 3 source-visible face layout

**Status: NOT PASSED for 80–90% whole-game fidelity.** This pass replaces the rough Level 3 grid approximation with positions for the 28 source-visible faces that were manually annotated in Pass 07. The source recording starts mid-level; it does not reveal the complete deal or cover graph. Twenty covered tiles are local inferred fillers to keep the 48-tile level playable.

## Reference and comparison method

- Official rules: [HURELAX/Nebula Studio](https://www.hurelax.com/), [Google Play](https://play.google.com/store/apps/details?id=com.nebula.tiles), and [Apple App Store](https://apps.apple.com/us/app/tap-tile/id6762776406). Both store listings describe tapping uncovered tiles and matching three.
- Visual reference: the third-party [Must Have Games Tap Tile! gameplay recording](https://www.youtube.com/watch?v=oS9VwToQfDk), not a studio upload. The full video is 1280×720 at 60 fps; the portrait game crop is 406×720.
- Checkpoint: **1.500 seconds / PTS 23040 / time scale 15360**. Source-video SHA-256 `0f6ce7d692302c3348d965f624455c6482efd4e255b041cb374f75c84da808fa`; source crop SHA-256 `0da455ef37a623627c356c2452bf526644b19a2ede844d745b5145fbce66bf96`.
- The source frame is mid-play and shows Grapes ×2 plus Letter B ×3 in the tray. It is not a proven Level 3 opening deal. Its 28 face centers and confidence notes remain in [Pass 07's annotated face map](../../mobile-review-2026-12-04/pass-07/source-sample-visible-faces.json); the source does not establish the other faces, full level count, or occlusion graph.
- Source and local captures are compared at 406×720 with no crop, registration, or color correction. The board ROI is x=15..403, y=158..611. Pixel errors and manually annotated center distances are diagnostics for this one frame, not similarity percentages.

## Change

- Level 3 now places the 28 known tile families at their Pass 07 source-measured centers. The same artwork IDs are used where a matching local SVG exists.
- The local board retains 48 tiles: 28 source-observed upper faces plus 20 explicitly inferred covered fillers. The filler positions and identities complete triple counts and give the player a working board; they are not represented as recovered source layout.
- The board's lower visible extent now reaches the sampled source boundary. The service-worker shell cache advances from v10 to v11.
- Other levels and the 7-slot tray, tool actions, triple-clear behavior and local audio are not altered by this pass.

## Same-frame evidence

| Measure | Pass 07 | Pass 08 | Change |
|---|---:|---:|---:|
| Full-frame RGB MAE / 255 | 50.9832 | **44.9478** | −6.0354 |
| Full-frame pixels with max-channel Δ≤16 | 23.6289% | **24.8919%** | +1.2630 pp |
| Board ROI RGB MAE / 255 | 58.6693 | **48.5595** | −10.1098 |
| Board pixels with max-channel Δ≤16 | 20.0837% | **22.1217%** | +2.0380 pp |
| 28 annotated face-center distance | not fitted | **mean 0.709 px; max 0.863 px** | measured against manual centers (±2–3 px) |

The same-state [source/local comparison](source-local-comparison.png) still shows clear differences in the tile models, layering, backdrop, tray and controls. The center fit does not establish the hidden map or original starting deal. Raw values are in [comparison.json](comparison.json).

## Mobile touch replay

`replay.mjs` starts a fresh Chrome 158 profile, serves the game locally, and uses Android 14 / Pixel 8 user-agent emulation with `Input.dispatchTouchEvent` at 406×720 CSS px / DPR 1. It stages the observed source tray for the screenshot, then clears three source-measured potted-plant faces through real touch input. This touch route verifies the local level's rules; the source video does not show these tap coordinates.

- Level 3 loads 48 tiles, including the 28 observed upper faces.
- The three taps clear the potted-plant triple; board count changes 48→45, the tray empties, and no runtime errors are recorded.
- At 390×844, document scroll width remains 390; all 45 tile rectangles fit within the viewport.
- Detailed screen geometry, touch coordinates and pointer trace are in [touch-replay.json](touch-replay.json). This is mobile Chrome emulation, not a physical Android run.

## Audio and remaining gaps

The reviewed source video's AAC decoded to 3,295,168 PCM frames per channel, all zero-valued. It supplies no original music/effect cue to compare; local synthesized music and effects remain unverified and were not changed here.

The source's glossy, dimensional tile art, precise full deal and layer graph, harbor artwork, tray skin, controls, particle look, later levels, win/loss/retry and booster behavior remain incomplete or unsupported by the retained clip. The source is third-party and starts mid-level. This pass is therefore **NOT PASSED** for the whole-game 80–90% target and is not a release candidate.

## Reproduction

From the review worktree root:

```sh
node tap-tile/research/mobile-review-2026-12-06/pass-08/replay.mjs
python3 tap-tile/research/mobile-review-2026-12-06/pass-08/compare-frames.py
shasum -a 256 -c tap-tile/research/mobile-review-2026-12-06/pass-08/SHA256SUMS.txt
```

The replay uses dedicated local server port 4262 and Chrome CDP port 19308, and deletes its temporary Chrome profile on exit.
