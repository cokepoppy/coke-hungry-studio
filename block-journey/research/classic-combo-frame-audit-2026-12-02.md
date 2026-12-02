# Classic combo frame audit — 2026-12-02

## Reference and extraction

- Video: [Block Journey - Puzzle Games - Gameplay (Android, iOS)](https://www.youtube.com/watch?v=1aSz5oSI_0s), BDP Droid, video ID `1aSz5oSI_0s`, published 2023-12-17.
- Reviewed copy: 384×854, 30 fps, 579.638 seconds. Source SHA-256: `57589bf9cb27f116bd6f520a6e074ee652c11e6ac980c2173e892b6a57b67684`.
- Frames were requested every 1/30 second from 139–141 seconds and 559–561 seconds with the Solitaire reference AVFoundation extractor. Each entry below gives the requested video time, actual decoded time, source PTS / timescale, and SHA-256 of the extracted PNG. The video and PNGs remain outside Git.
- First-party product scope: [Google Play listing](https://play.google.com/store/apps/details?hl=en_US&id=com.hungrystudio.block.puzzle.fun.brain.free), last updated 2026-05-20. It confirms the app title, publisher, Classic and Journey modes, row/column clears, music and sound effects. It does not define combo animation timing or Journey rules. [Hungry Studio's games page](https://www.hungrystudio.com/en/games) did not expose title-specific documentation during this audit.

## Observed combo sequence

| Requested time | Actual decoded time | Source PTS | Observation | PNG SHA-256 |
|---:|---:|---:|---|---|
| 139.300 s | 139.266667 s | 2139136 / 15360 | A full-width blue clear band appears on the affected row. | `eb6925e4473c4ff0c96b82e67fc18a4bf3573d8d724f28a0895a8686b7fa83af` |
| 139.800 s | 139.766667 s | 2146816 / 15360 | The row has cleared; no combo word is visible yet. | `2f0780fb9ec50f408d6d455076a7f8d68ea1ee0c46d59a9c85b8c31efb885412` |
| 139.900 s | 139.866667 s | 2148352 / 15360 | `Combo` begins at about x=71–180, y=336–357. | `6c3d8621275e9101c67198ad7ab0463dae2df2883075d8eddc25ab1ecfcd38d6` |
| 140.000 s | 139.966667 s | 2149888 / 15360 | `Combo` reaches its overshoot at about x=16–235, y=324–367. The banner fills the cleared row. | `21ae33e3684b65fc6bbd3236268d1f4d7fdf93bed2253fb6bb12aa88c0251991` |
| 140.100 s | 140.066667 s | 2151424 / 15360 | The text rebounds to about x=41–211, y=329–363. | `0b8ad80cd74c0236e0fc0b0f5071506773554512fe6909c0a7abe8a2d924896c` |
| 140.200 s | 140.166667 s | 2152960 / 15360 | The text settles near x=49–202, y=331–361. | `aa46c262bd347e78a6aa7ff9ab9be89e153041727a1d26cb9cc23f80d705d270` |
| 140.700 s | 140.666667 s | 2160640 / 15360 | The word is fading while the band remains. | `698ca2af3d389789f4c80c4ea2f864af72693cf21acad4b6896423148690250d` |
| 140.800 s | 140.766667 s | 2162176 / 15360 | The combo word and band have exited; `+20` is visible. | `bb4d250abd86988d0f1e14ca20bd1e5395614723f1db2db49c88c5daf8c48243` |
| 140.900 s | 140.866667 s | 2163712 / 15360 | `+20` has enlarged over the cleared row, near x=61–108, y=339–358. | `a440864f12b622fd77a0c954c5b4c6b42f73e2ca71c7d4342e402e4136616884` |

The later combo sequence uses a different horizontal anchor.

| Requested time | Actual decoded time | Source PTS | Observation | PNG SHA-256 |
|---:|---:|---:|---|---|
| 559.400 s | 559.366667 s | 8591872 / 15360 | `Combo` is visible as a vertical clear beam crosses the board. | `5827d186f22d61166de01a255ee0bfcb99c3dd4d1d39bd00e4ea65bccf626360` |
| 559.500 s | 559.466667 s | 8593408 / 15360 | The label changes to `Combo 2` as a cyan diamond burst enters from the right. | `c022e1dafa243ebae1f821fe8f00e6d8dd918e991acc2deae9b3afa2376b6366` |
| 559.700 s | 559.666667 s | 8596480 / 15360 | `Combo 2` is still large, anchored over the lower right. | `2ed94ce5351698acce7c1c8c956947460875c8986960da73028e194b21bdc227` |
| 560.000 s | 559.966667 s | 8601088 / 15360 | The label settles at x=151–338, y=494–532, over the bottom row. | `4af79b9ab502746bb5d340219ba0e69605dd7329a545b261f5c2dae1594771d0` |
| 560.200 s | 560.166667 s | 8604160 / 15360 | The `Combo 2` text has exited; `+30` is not visible yet. | `35b133b1639c93f84bcf8837ce5b88c2efdaa11dd1989bba05c1d19ba3bc7c0c` |
| 560.300 s | 560.266667 s | 8605696 / 15360 | `+30` appears over the cleared bottom row, near x=235–277, y=507–528. | `3e54ea09434f355f3119255cdc1d4fe0399a9c5aaff3fc5dfa6c3d4a1596c962` |
| 560.400 s | 560.366667 s | 8607232 / 15360 | `+30` remains visible over the bottom row. | `f08c13946e122c5119a3e37452fd20062e0ea1b5a5e49ae5025a7ba3a15a866c` |

## Implementation and mobile spot check

- Classic's combo row banner now uses a vertical blue gradient and ends at the board edges. Its text anchor is left of center for `Combo` and right of center for `Combo 2`; `Combo 2` stays on one line.
- The source shows `Great!` on sampled one-turn clears, then `Combo` and `Combo 2` in the later sequence. Local progression now maps an isolated clear to `Great!`, the second consecutive clear to `Combo`, and the third to `Combo 2`. The video does not show the chain's complete pre-history, so this trigger mapping remains an inference.
- The source displays `+20` after the `Combo` word exits and `+30` shortly after `Combo 2` exits. Local feedback now reveals the same bonus labels late in the combo animation. Their anchoring is reconstructed from these two frames; the source does not expose its score formula.
- The combo text grows, overshoots, rebounds, settles, then fades on the same 1.2-second presentation window observed from the 139–141 second sequence. At the 384×854, DPR 1 Chrome preview, manually staged text bounds were within roughly 1–2 pixels of the measured 139.9–140.2 second reference bounds. `Combo 2` at its settled state was within 1–2 pixels of the 560.0 second bounds. The text and board state were staged for this visual review; these measurements do not claim a complete gameplay replay.
- Manual mobile touch spot check at 384×854: dragged a vertical four-block piece to the first board cell; the board showed the piece and score changed from 0 to 4. A second touch sequence filled and cleared three rows consecutively; feedback progressed through `Great!`, `Combo`, and `Combo 2`. The tested page loaded `styles.css?v=14` and `game.js?v=14`.
- This third-party video shows Classic only. Journey's source mode, animation, progression, and art remain unverified. Combo sequence evidence does not establish full-title 80–90% fidelity.
