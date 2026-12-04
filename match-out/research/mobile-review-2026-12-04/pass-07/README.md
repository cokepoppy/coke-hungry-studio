# Match Out! mobile fidelity review — pass 07

**Result: not passed at the 80–90% whole-game target.** This short pass fixes one directly observed Level 2 pick-flow mismatch. It does not establish full-game similarity.

## Sources and frame evidence

- Official product sources: [App Store listing](https://apps.apple.com/us/app/match-out/id6503449621) and [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.matchout.match3d). They describe matching three identical 3D pieces, collecting items to clear the board, timed objectives, and boosters. The existing [reference notes](../../../REFERENCE_NOTES.md) record that no dedicated game page was found on Hungry Studio's website.
- Gameplay reference: [Match Out! iOS gameplay](https://www.youtube.com/watch?v=LTIpQTqAdgE), uploaded by IOSTouchplayHD, a third-party capture rather than an official developer video.
- New frames were extracted with `source_frame_pts.swift` from a locally recovered, incomplete MP4 fragment (SHA-256 `63236d747f0257d3d2de178f9da04f40a24d06eb5123ca872ebc81110ecad657`). Pass 04 had recorded the full temporary rendition's SHA-256 as `8eda805845450266a7d44e2e0fbd9be99449bd75c7f36c9ebc6190b69c551327`; this pass does not claim the incomplete fragment has that hash. The 28.0895 s PNG reproduced the earlier saved frame byte-for-byte. The upload/video stream itself is not included in this pass. Source frame PNGs are retained at 294×640; exact decoded `CMTime` PTS values are below and file hashes are in `SHA256SUMS.txt`.

| Requested time | Decoded time / PTS | Observed Level 2 state | Source PNG SHA-256 |
|---:|---|---|---|
| 27.8 s | 27.7889111556 s / PTS 332800 of 11976 | Goal count 14; four Bunny pieces in the seven-slot collection row | `657f152442a57ff8cdad6179dafa4899be26b7b37cedd27a1dae6f363f1b64b0` |
| 28.1 s | 28.0895123580 s / PTS 336400 of 11976 | Bunny pickup/clear feedback around the bar; count 13 | `d9183072338e1bfb34d0bb282ff792081d93427a5df306e66bf438821d379342` |
| 28.3 s | 28.2899131597 s / PTS 338800 of 11976 | Goal count 12; two Bunny pieces in the bar and another Bunny visibly in transit | `c992b014e914264870f47d4688ef6012dc0f85f5b2a2a277ed9f9701fe79f30e` |
| 28.6 s | 28.5905143621 s / PTS 342400 of 11976 | Goal count 11; three Bunny pieces in the bar | `78104dd31aaf241f776450f1e77908ecadb139da9670df98654bbf9c60cb0cd8` |

These frames support two linked behaviors: the target count decreases when a goal piece is selected, and the selected piece moves into the collection bar. The old implementation waited until a triple cleared to subtract three and faded the picked object in place.

## Correction and mobile replay

- A tapped goal item now decrements its objective immediately. Its board object leaves the pile and a sprite clone flies to its next collection slot; the tray copy appears after arrival. The three-object clear still empties the tray and leaves the remaining target count unchanged from the three individual decrements.
- Before/after touch captures are both 390×844 CSS px / DPR 1 in Chrome 158.0.8127.108. CDP touch replay uses 45 ms touch contacts; `before-level-2-replay.json` and `after-level-2-replay.json` record coordinates, IDs, states, exceptions, and screenshot SHA-256 values.
- Before pass 07, the first Bunny tap showed `18 left`, 63 rendered pieces and one filled slot mid-action; after it settled the board count was 62 but the target still read 18. With the correction, the same tap shows `17 left`, 62 pieces, a hidden arriving tray item and a visible flight clone. After arrival, one Bunny remains in the tray. After two more touches, both versions reach `15 left`, 60 pieces and an empty tray.
- All local before/after screen pairs are 390×844. `compare_local.py` creates amplified same-size image differences and raw RGB error metrics; these per-replay deltas are diagnostic, not similarity percentages. Source/local layouts are not presented as a whole-game pixel score.

| Same-size local replay pair | RGB MAE / 255 | Pixels with max-channel Δ≤16 |
|---|---:|---:|
| Opening | 0.0002 | 100.00% |
| First pick, mid-action | 1.1058 | 98.39% |
| First pick, settled | 0.0224 | 99.98% |
| After Bunny triple | 0.0374 | 99.84% |

The low differences are expected: this is a localized interaction correction; most pixels remain identical between the two builds.
- The updated `match-out-v20` service worker cached the v17 app shell and item SVGs. With Chrome network emulation offline, a 390×844 touch launch rendered all 63 Level 2 items and all images with no overflow; details and the screenshot hash are in `offline-mobile-check.json`.
- `node --check match-out/game.js` and `git diff --check` passed. Replay logged no uncaught browser exceptions or viewport overflow.

## Limits and remaining gaps

- The game reference is third-party, not an official video. The source excerpt was recovered from an incomplete local download; this report retains the exact frame outputs, decoded timestamps/PTS, and fragment hash so the observations can be audited.
- No physical Android device was tested; Chrome ran mobile viewport and touch emulation. The replay covers one Level 2 target item and one triple only, not all game modes, campaign boards, boosters, scoring/star thresholds, failure/retry, or full progression.
- The source's detailed 3D models, irregular mound placement, contact shadows and pile motion remain approximated with local SVG art and deterministic layout. Later level layouts are representative.
- The third-party recording's AAC audio SHA-256 is `657bbd9f45d72eacd33e4a78efac1f9ca2aea1728780c7a48d04be4d2a37fe87`; it is mixed with recording/video audio, so isolated original music and effect stems are unavailable. This pass changes no audio and does not verify sound fidelity.

**Whole-game fidelity remains not passed at 80–90%.**
