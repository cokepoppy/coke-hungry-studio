# MathCross Master! reference notes

Research date: 2026-12-02. The game has a two-day implementation cap; this is a focused mobile recreation, not a dump of original level data.

## First-party references

- Google Play listing: https://play.google.com/store/apps/details?id=com.nebula.crossmath — listing title “MathCross Master!”, package `com.nebula.crossmath`, publisher Nebula Studio, support/developer entity HURELAX PTE. LTD. The listing describes crossing row and column equations, + − × ÷, multiplication/division before addition/subtraction, dragging number tiles, daily quests, flower/trophy collection, Easy/Standard/Hard/Expert, endless play, hints/notes, and no time pressure. The listing says updated Aug 19, 2026.
- HURELAX / Nebula Studio official site: https://www.hurelax.com/ — lists MathCross Master! in its game collection and describes it as number puzzles combining logic and calculation. No separate public detail page with level data or gameplay sound assets was found.
- Apple listing: https://apps.apple.com/us/app/mathcross-master/id6752387377?platform=vision — Nebula Studio listing; HURELAX PTE. LTD. is the seller. It repeats the no-timer cross-math, daily puzzle, and difficulty claims.

## Video review

- Public video: https://www.youtube.com/watch?v=ytm2llCmpsk
- Title: “MathCross Master! (by Nebula Studio) IOS Gameplay Video (HD)”; uploader IOSTouchplayHD; published 2025-12-21; duration 741 seconds. This is a third-party gameplay upload, not an official channel video.
- `yt-dlp` metadata reports 1178×2560 at 60 fps. The temporary review rendition used format 134 at 294×640, 30 fps (video-only), with separate format 139 AAC audio. The review files stayed in `/tmp/mathcross-research/` and are not part of this repository.
- Review-copy video SHA-256: `58959f17cc5bd91d5fe2797f7b7889eda4654759f20c0a6e5294176a123f976d`.
- Review-copy M4A SHA-256: `185c3188f98c987ce4c4f7abaa113a0df9949c0190ffa903a978199332f71ac7`.
- One-second frames were extracted from 0–180 seconds with the AVFoundation tool at `/Users/shangguanchenhuan/Documents/home2025/coke-solitaire-master/tools/extract_video_window.swift`; dense windows were extracted at 0.1 seconds for 13.8–17 seconds and at 30 fps for 22–34 seconds. The temporary frame manifest includes actual decoded timestamps, PTS, and PNG hashes. Container time scale is 11988.
- Selected one-second frame PNG SHA-256 values (overview samples):

| Time | Observation | PNG SHA-256 |
|---:|---|---|
| 3 s | Home screen with title, flower pot, level button, and New Game | `a4f8dd8a329fb02d32de72ca426a30f8fb5b80f601d9f7c3cc9a4fd12f9ae0ca` |
| 5 s | Settings screen with sound and vibration toggles | `953962b74d565e67d88045a5650ce13a11652398e427e7e56aca5b40d274e473` |
| 10 s | First-step tutorial over a cross-math grid | `c17364cc23ce97bfe10fb93f5f7088648fbcf22c5c3272814f067f438021785f` |
| 14 s | Tutorial demonstrates selecting a number tile | `dc66915186a2cc033aeb691d1a416f70a1be5234fab0f881ec2966f34b148aa5` |
| 17 s | Rule card explains completing every row/column equation | `07bca022b1042bf55174e556f4d1eb9bb55b851efcf569b9da3161038817f87b` |
| 24 s | Level 1 board and five green number tiles | `5510060336bb1a9db3ddfdf81f0d1007fc04ab0c670ff4e8860152c6f4b7aaf4` |
| 31 s | Most Level 1 blanks have been filled and the tray is nearly empty | `a3d33c9adb649a2c9154b4e013c339ca6dea4863844a4a2e61d9ed8075ef42cc` |
| 34 s | Congratulations / flower reward panel and Level 2 button | `b57d7807a117433b1cc2a21b4c61ee94a1345f9d046a025dab3bed6af02d74b3` |
| 50 s | Level 2 is almost complete, with solved cells highlighted green | `03e4b3406032dcbafe68d8a6807bd91e6bf05525fe94f6420c1015392574aadb` |
| 69 s | Level 4 begins with a wider equation arrangement | `8ae9acdab3e860dde6a83d2038093b3cbf4fb6fd89329b8fe75dc06a7a34d0f9` |
| 88 s | Level 5 uses a larger, more irregular connected board | `db24b22f199a220544908ac4eec53588034db089a08dd7e68f8b499c59f54197` |
| 117 s | Another flower reward after level completion | `022ab8e6f8bf788d4d5327ce74b63186432023a82bb6b78777f709255ccf2727` |

## What the capture shows

| Before-state | Input / event | Observed result | Evidence |
|---|---|---|---|
| Home, Level 1 not started | Tap Level 1 / New Game | A brief tutorial appears, then the puzzle board | 3–10 s, 22 s |
| Tutorial board has a blank square | Tap an empty square, select a number; next tutorial step also shows drag-to-cell | Both tapping and dragging number tiles are taught | 10–16 s; exact tutorial transitions appear at 0.1 s frame sampling |
| Level 1: 3 + 6 = blank; vertical 6 + blank = 8; middle blank + 8 = blank; lower 8 − blank = 3; vertical blank + 1 = blank | Place the available numbers 2, 5, 6, 9, 10 | The solution is 9, 2, 10, 5, 6. The tray removes used tiles and completed equation cells turn green. | 22–32 s; the layout and initial bank are clear at 24 s |
| All Level 1 blanks filled | Finish the five crossing equations | Congratulations panel shows a flower/progress reward and a Level 2 button | 33–35 s |
| Next level selected | Fill a new set of number tiles | The wood palette and board rules persist; later layouts have more crossings and larger values | 36–50 s (Level 2), 54–64 s (Level 3), 69–85 s (Level 4), 88–115 s (Level 5) |

The video’s upper-right clock increments while the official listing says there is no time pressure; it is treated here as an elapsed-time display, not a loss timer. The video shows a wood-texture background, beveled tan number/operator squares, darker brown empty slots, green number tiles, a back button, coin counter, Easy label, pause control, undo, a hint-like magnifier, and a bulb-like tool. The source capture does not make the latter tool’s complete behavior unambiguous; this web version uses candidate notes for that affordance and a reveal hint for the magnifier.

## Music and sound review

- The review AAC decoded to stereo PCM at 22050 Hz. WAV SHA-256: `6d044076a291ad4096c8b454921bedf2a6ce985afe0fc5c35b1b910ff551f2f6`.
- A 40 ms RMS/spectral audit across 740.946 s found median RMS `0.00212726`, 95th percentile RMS `0.0877386`, and max RMS `0.17554051`. Short peaks recur near visible placements and level transitions, but this third-party capture does not cleanly separate game cues, background music, and the upload mix. A waveform peak alone is not assigned to a specific action.
- The implementation therefore uses original Web Audio: a quiet, slow pentatonic loop, a short wooden placement tick, a three-note solved-equation chime, a soft hint/undo cue, and a rising completion flourish. Music and effects have separate toggles, AudioContext resumes after a user gesture, and the loop stops while the page is hidden.

## Fidelity decisions and open gaps

- The observed first Easy board, board-cell colors, green number bank, touch/drag input, elapsed clock, undo, hint, settings, level reward, and flower progress are reproduced in HTML/CSS/JavaScript.
- Procedural puzzles follow crossing row/column equations and integer arithmetic. The checker evaluates multiplication/division before addition/subtraction. The reference app’s original level bank, exact board-generation algorithm, exact hint economy, full collection content, and clean source sound files are not public in the reviewed material, so generated boards outside the specifically observed Easy Level 5 seed below, plus flower art, remain approximations.
- The reference app has a fuller level map, character/profile decorations, daily quest rewards, and likely more collection/event screens than this first playable web slice. The collection gallery now shows the nine source-observed trophy models; unlock progression and the complete collection economy remain unimplemented under the per-game time cap.

## Visual and interaction audit — 2026-12-01

- The sampled 294×640 Level 1 frame at 24 s was compared with a 390×844 Chrome viewport. The seven-column board spans about x=42–251 and y=133–402 in the source; the implementation's board spans x=57–333 and y=173–528. After scaling the source by the viewport ratio, the board bounds differ by under 6 px. Tile size, board structure, source numbers, wood/tan cell palette, green number bank, and control row were adjusted to match that frame.
- The source home frame at 3 s was used to move the header and coin counter, single-line title, rose/pot progress ring, side Quests and Daily buttons, Level button, and orange New Game button to the same screen-height positions. A local rose illustration replaces the unavailable source flower artwork.
- The source Level 1 answer bank is 2, 5, 6, 9, 10, filling blanks with 9, 2, 10, 5, 6. Those values were entered through the mobile UI. The crossing equations completed, the matching cells turned green, the coin count rose from 10 to 35, and the collection meter reached 35/60.
- The completion layout now uses the source's full-screen wood backdrop, top home/coin row, Congratulations title, partially filled flower ring, daily quest strip, and Level 2 button. This replaces the generic centered reward modal.
- The source-matched Quests and Daily shortcuts are active: Quests opens the daily challenge panel, Daily selects the daily puzzle mode, and the trophy shortcut selects Endless. A full-screen decorative layer initially swallowed side-button taps; pointer events were restored and both side paths were checked in mobile Chrome.
- During the mobile interaction audit, `game.js` had an extra `);` after `onTrayClick`; the browser could not parse the module and therefore the start button did nothing. The syntax error is fixed. Checks must use module mode (`node --check --input-type=module < game.js`), which detects this error while plain `node --check game.js` did not in this environment.
- This is not an 80–90% pass. The source uses more detailed flower and UI art; the quest chest, profile/trophy assets, collection screens, and daily quest state remain simplified. Only the first Easy board has a fully observed solution; generated progression, exact later level layouts and collection economy remain approximate. The gameplay upload has music and effects mixed together, so the Web Audio score and effects are original approximations, not copies of the source recordings.

## Garden artwork refinement — 2026-12-02

- Rechecked the [official Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.crossmath): it still describes cross equations, all four arithmetic operations, drag input, difficulty tiers, daily/endless play, and no time pressure; latest listing update shown is 2026-08-19. The [official HURELAX site](https://www.hurelax.com/) includes MathCross Master! in its game catalog. The reviewed [YouTube footage](https://www.youtube.com/watch?v=ytm2llCmpsk) remains third-party, not a studio upload.
- Source frame 34 at 294×640 shows a red rose bouquet with green foliage in a pale angular pot, centered inside a partially filled green progress ring. The previous local bloom used a flat, hand-drawn SVG.
- Added `assets/rose-pot-3d.png`, a transparent PNG guided by that frame, and reused it for the home garden and level reward screen. The generated 1199×1312 RGBA asset has transparent pixels and SHA-256 `b30f2247e8c5453f24994a8e254eebf757e95a90d20bffaa0319e06d9dce1c99`; the reference frame SHA-256 is `b57d7807a117433b1cc2a21b4c61ee94a1345f9d046a025dab3bed6af02d74b3`.
- The service worker cache is now v7 and precaches the illustration for offline play. The generated flower is a visual approximation, not an extracted source asset.
- At the time of the garden-art change, no post-change Chrome screenshot or touch replay was captured, so runtime sizing and device rendering were then unverified. The follow-up [mobile touch audit](mobile-review-2026-12-02/pass-02/REVIEW.md) below now records the 390×844 Chrome-emulation screenshots and flow. **MathCross remains below 80–90% overall.** Detailed home/quest collection content, the complete original level bank, and game-specific audio remain open.

## Mobile touch audit — 2026-12-02

- Follow-up review and screenshot set: [pass-02 review](mobile-review-2026-12-02/pass-02/REVIEW.md) and [capture manifest](mobile-review-2026-12-02/pass-02/manifest.json). Six local screenshots are normalized to a 390×844 CSS viewport. They were captured from Chrome mobile emulation at device scale factor 2 and downsampled from 780×1688 PNG captures; this verifies responsive layout and touch dispatch in Chrome emulation, not on a physical phone.
- Cleared local game state, opened Settings from the home gear, switched Music off and back on, closed Settings, opened New Game, dismissed the tutorial, and played Level 1 with touch input. Dragging tray tile 9 to the first blank placed it; the remaining answers were placed by selecting the blank and tapping its matching tray value. The five answers were 9, 2, 10, 5, 6, completing 3+6=9, 6+2=8, 2+8=10, 8−5=3, and 5+1=6.
- The win panel appeared with coins increasing from 10 to 35 and flower progress at 35/60. Continue advanced to Level 2 with tray values 4, 7, 13, 13, 15. No JavaScript runtime exceptions were observed. These checks validate the intended touch and core progression paths, not every difficulty, persistence edge case, or physical-device behavior.
- Visual reference anchors are the public [third-party gameplay upload](https://www.youtube.com/watch?v=ytm2llCmpsk): home at 00:03 (source PNG SHA-256 `a4f8dd8a329fb02d32de72ca426a30f8fb5b80f601d9f7c3cc9a4fd12f9ae0ca`), settings at 00:05 (`953962b74d565e67d88045a5650ce13a11652398e427e7e56aca5b40d274e473`), tutorial at 00:10–00:17, board at 00:24 (`5510060336bb1a9db3ddfdf81f0d1007fc04ab0c670ff4e8860152c6f4b7aaf4`), and reward at 00:34 (`b57d7807a117433b1cc2a21b4c61ee94a1345f9d046a025dab3bed6af02d74b3`). The prior frame table records additional sample timestamps and hashes. Source frames are linked by timestamp rather than redistributed in this repository; `pass-02/REVIEW.md` records observed matches and visible gaps against each anchor.
- The source audio remains an uploader-mixed track with no clean, separable game music/effect stems. This pass verified that the Music setting toggles, but did not claim a note-by-note or effect-by-effect audio match. The existing Web Audio score and cues remain approximations.
- This evidence does not establish an 80–90% overall match. It verifies one important mobile flow and the first exact observed puzzle; the generated later levels, detailed collection/quest content, source artwork, and original audio remain material gaps.

## Level 5 topology refinement — 2026-12-02

- Source anchors remain the official [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.crossmath) and [HURELAX site](https://www.hurelax.com/) for rules and feature scope, plus the third-party [IOSTouchplayHD gameplay upload](https://www.youtube.com/watch?v=ytm2llCmpsk&t=88s) for the Level 5 visual at 00:88. The upload is not an official studio recording; the Level 5 source-frame hash is `db24b22f199a220544908ac4eec53588034db089a08dd7e68f8b499c59f54197`.
- The source shows a larger, less symmetric connected Level 5 board. The earlier implementation continued the regular 9×7 advanced template. Level 5+ now uses a 9×9 arrangement with a left branch, an offset join, and eight connected equations. The seven-tile tray is sized down to remain visible on a 390 px phone viewport. Exact source level values and the original puzzle topology were not available, so this is a source-guided structural approximation, not a copied level.
- The new fixed key `level:Easy:5` was replayed in Chrome CDP at 390×844 CSS px and DPR 2. A tile was dragged into the first blank and the remaining six values were tapped into place. The generated puzzle has one distinct numeric assignment (duplicate physical tiles are treated as identical values), completes eight equations, and reaches Level 6. The normal service worker path reported about 100 ms from the New Game touch to a ready board; the replay stores its method and results in [pass-03](mobile-review-2026-12-02/pass-03/REVIEW.md), [manifest](mobile-review-2026-12-02/pass-03/manifest.json), [script](mobile-review-2026-12-02/pass-03/replay.mjs), and three same-viewport screenshots.
- The source video’s audio remains uploader-mixed, with no clean music/effect stems. The current Web Audio score and cues were not matched to the source in this pass. This evidence still does not establish 80–90% overall fidelity; exact later-level data, collection/quest screens, detailed source art, and game-specific audio remain gaps.

## Level 5 source re-check — 2026-12-03

- Re-downloaded the same third-party video’s 294×640 video-only format 134. Its SHA-256 `58959f17cc5bd91d5fe2797f7b7889eda4654759f20c0a6e5294176a123f976d` matches the prior review copy. The selected source frame is PTS 88.521855 s; its PNG and the complete 11×9 / 11-equation transcription are documented in [pass-04](mobile-review-2026-12-03/pass-04/REVIEW.md) and [manifest](mobile-review-2026-12-03/pass-04/manifest.json). This supersedes the pass-03 structural approximation for Level 5 Easy only.
- The frame shows fixed values 9, 12, 16, 13, 22, 20, 14, 9, 25, 1, 18 and a nine-tile bank `[2, 5, 6, 13, 15, 19, 20, 21, 29]`. The unique equation-consistent placement is encoded only for `level:Easy:5`; no other original level data was inferred.
- A 390×844 CSS px / DPR 2 Chrome touch replay used CDP 19256, the local server on 4248, and normal service-worker handling. Cache v9 served the exact seed; all eleven equations completed with one distinct numeric solution and no runtime exceptions. The tray wraps six plus three tiles without clipping.
- The source video has no clean game music/effect stems; this pass downloaded and audited video only. The existing score and cues remain original audio approximations. Overall fidelity is still **Not passed** because other level variants, original artwork, quests/collection content, and game-specific audio remain unverified.

## Collection gallery refinement — Pass 09 — 2026-12-08

- Rechecked the first-party [Apple App Store listing](https://apps.apple.com/us/app/mathcross-master/id6752387377) and [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.crossmath). Google Play explicitly describes a collection gallery that awards flowers and trophies; Apple's version 1.0.7 screenshot 05 displays “My collection” and nine trophy models on three shelves. The downloaded source PNG is retained in [Pass 08 source](mobile-review-2026-12-06/pass-08/source/store-screenshot-05-original.png). The older [YouTube gameplay upload](https://www.youtube.com/watch?v=ytm2llCmpsk) is third-party and shows the older wood-grain UI; it was not used to infer current collection art.
- Replaced the flower-only collection dialog with a full-screen `My collection` page. The nine trophy renders are cut out from that official screenshot and saved as transparent WebP assets (252 KB total), with the extraction script at [prepare-trophies.py](mobile-review-2026-12-08/pass-09/prepare-trophies.py). A three-row shelf layout, blue background, title, and back control follow the current store frame. The service worker cache is v11 and includes all nine new assets.
- Same-size review: source screenshot 05 was downsampled from 1320×2868 to 294×640 CSS pixels using Lanczos, with no crop or registration; local Chrome mobile emulation capture is 294×640 at DPR 1. Mean absolute per-channel RGB difference is 34.260 across the full frame, 33.659 for the top 528 px containing the gallery, and 35.760 for trophy content `(0,60)–(294,528)`. These raw color differences are not a similarity percentage. Side-by-side comparison and repeatable metrics are in [comparison-metrics.json](mobile-review-2026-12-08/pass-09/comparison-metrics.json) and [official-vs-local-collection-294x640.png](mobile-review-2026-12-08/pass-09/official-vs-local-collection-294x640.png). The original bottom slogan and clouds are treated as store-poster decoration and are not copied into the game UI.
- The 294×640 Chrome touch replay taps the flower collection button to enter and the back arrow to close. All nine WebP assets report a nonzero natural width; no JavaScript exceptions occurred. This is emulated touch on desktop Chrome, not a physical phone test. The procedure and machine-readable result are in [capture-collection-294x640.mjs](mobile-review-2026-12-08/pass-09/capture-collection-294x640.mjs) and [mobile-touch-294x640.json](mobile-review-2026-12-08/pass-09/mobile-touch-294x640.json).
- Current gaps remain material: the textured background and wooden shelves are CSS approximations; collection unlock rules, award states, and flower/trophy progression are not implemented; the gallery shows all nine items statically. The official Level 10 puzzle still differs from local generated Level 10, and broader level data, quests, and clean current-version audio remain unaudited. This is a single-screen correction only: overall MathCross fidelity is still **NOT PASSED**, with no supported 80–90% or release-ready claim.
