# Match Out! reference notes

## Official sources

- Hungry Studio site: [About Hungry Studio](https://www.hungrystudio.com/en/about-us). It confirms the developer and describes the company's casual-game focus. Search did not reveal a dedicated Match Out website page.
- Official listings: [Match Out! — App Store](https://apps.apple.com/us/app/match-out/id6503449621) and [Match Out! — Google Play](https://play.google.com/store/apps/details?id=com.hungrystudio.matchout.match3d). Rechecked 2026-12-03. The App Store subtitle is “Triple Tile 3D Puzzle Game”; both listings identify HungryStudio and describe 3D objects, triple collection, timed objectives, boosters, and fruit/toy/cake themes. Google Play reports its latest update as 2025-10-25 and exposes a gallery of 15 screenshot links. No dedicated Match Out page was found on the studio website.
- The listing describes finding and matching three identical 3D objects, collecting until the board is cleared, completing each level's objectives within a time limit, and using boosters. It mentions themes including fruits, toys and cakes.
- Google Play's first two screenshot assets were linked from the official listing and opened by URL: [screenshot 1](https://play-lh.googleusercontent.com/uJaNunJ6lEABZERhhsPDfO8036be8iubTzJvxgq08jEXx3P5EaLnxIP15ImQO9SDkkAKLE5_kcqQvL3-xt9z4N0=w526-h296) and [screenshot 2](https://play-lh.googleusercontent.com/ENEcnpgPcP-ZEzSXoHfftnndt8c-unTnhW-uYw5IKvHyqHgdQHz1coD9BQMOpAaWGxZ7-ZJI1N8jgjLJFzcxmA=w526-h296). Direct image CDN requests stalled during pass 04, so these remain source pointers rather than pixel-diff inputs.

## YouTube frame review

- Sampled capture: [Match Out! (by Hungry Studio) IOS Gameplay Video (HD)](https://www.youtube.com/watch?v=LTIpQTqAdgE), uploaded by IOSTouchplayHD on 2025-08-12. It is a third-party recording, not an official Hungry Studio upload.
- Video listing reports 884×1920 at 60 fps and 961 seconds. The temporary review copy used the available 294×640, 30 fps rendition (format 134). Video SHA-256: `8eda805845450266a7d44e2e0fbd9be99449bd75c7f36c9ebc6190b69c551327`.
- A first pass extracted one frame per second from 0–120s. Action windows were extracted every 0.1s from 7–15s and 26–35s. The downloaded stream's source time scale is 11,976.
- Observations:
  - Around 3–6s, a title splash shows `MATCH OUT!` over a mound of bright toys and food objects.
  - At 7s, Level 1 shows a 05:00 timer, three goal icons with a count of 3, and the tutorial “Collect 3 identical items to eliminate.” The easy board presents strawberry, avocado and robot groups.
  - At the same opening, the three rows are spread across roughly 18%, 50%, and 82% of screen width; row centers sit near 49%, 64%, and 79% of screen height. The four locked boosters are labeled Lv.3, Lv.5, Lv.7, and Lv.9.
  - Around 12s, the tutorial says to collect every goal item before time runs out. Selected pieces lift/fly toward the goal area and their remaining counts change.
  - Around 20–21s, Level 1 resolves into a darkened “Well Done!” card with three stars, remaining time, and Continue.
  - Around 23s, a `Select Boosters` level dialog appears before play. At 25s, Level 2 has one white rabbit goal with 18 pieces, a 05:00 timer, a horizontal seven-slot bar, and a dense mound of 3D objects. The rabbit has long orange-tipped ears and a blue outfit; earlier notes misidentified it as a teddy bear.
  - In the 26–34s action window, tapping an exposed object sends it into the bar; matching sets clear with bright circular/sparkle feedback. The next level result appears after the target counter reaches zero, with objects still visible behind the dimmed result.
  - At 49s, Level 3 has several fruit goals and the Hint booster is unlocked; its tutorial says it can collect three goal items. Around 110s, a glove booster card says it knocks off the last item from the bar. The bottom row has four circular boosters, with locked boosters marked by level.
  - The HUD keeps level and timer at the top, target icons immediately below, then the collection bar. The play field uses a muted lavender background. Settings show music, sound, and vibration toggles.
- Selected frame hashes (SHA-256 of saved PNG bytes):

| Requested source time | Actual decoded time | Observation | PNG SHA-256 |
|---:|---:|---|---|
| 7.0s | 6.9806s | Level 1 goal/tutorial state | `0bf68cfde16e751f2f63dfba4078777876955651d28a973dbe5c62c5ec9f5862` |
| 12.0s | 11.9906s | Collect-goal tutorial | `90c2b5bcfe2a126ae66c0a4700389f2ec5a59fd3496985a9b95c10e394974cb6` |
| 14.0s | 13.9947s | Level 1 board after tutorial | `c602eaa289d676d569b491d725f4db4ce9f82c95ed1e8e35e8a5b7cd133c6331` |
| 20.0s | 19.9733s | Three-star level result | `8957fee2022e00a16fd246adb9415f741e6f1301e5d098763065a8b9eae41b5e` |
| 26.0s | 25.9853s | Level 2 mound and rabbit goal | `6c29c2e9bba430f4e3f96c2363fb2309ecd79e98ad6b114fc0f4b982f856f04c` |
| 28.1s | 28.0895s | Clear feedback around the collection bar | `d9183072338e1bfb34d0bb282ff792081d93427a5df306e66bf438821d379342` |
| 32.7s | 32.6987s | Level 2 goal almost complete | `b5864a5bd01904c6772f05bf0e2f1ae5ad3289c7da77e140d3e853a891c0d369` |
| 33.8s | 33.7675s | Level 2 result entrance | `b7cd7e751a33ec0f105cb8977843b0ed47d50cae494c941cdcacbcdf5660f666` |

## Audio review

- Downloaded audio: AAC stereo, 44.1 kHz, about 961 seconds. Audio SHA-256: `657bbd9f45d72eacd33e4a78efac1f9ca2aea1728780c7a48d04be4d2a37fe87`.
- A 28-second PCM16 crop covers source time 7–35s. WAV SHA-256: `7a56a16ba70e3c7f9d9405470675fc4fd884f6811a9401632f1d32a9bfe3715d`. 50ms-window analysis shows prominent bursts near 12.35s, 18.75s, 22.35s and 23.7s, but the capture mixes game audio with the recording's music and possible voice/video sound design. Those peaks cannot identify the isolated original cues.
- The recreation uses its own low-volume plucked loop, short per-object taps, a brighter three-note clear cue, and separate hint/glove/shuffle/time/win/loss sounds. No source recording is reused.

## Implementation choices and unknowns

- Implemented: tap exposed items into a seven-slot bar; clear any three matching items; decrement a matching goal by three; win when all goal counts reach zero; fail when the bar fills or the timer expires.
- The recording supports the seven-slot bar, timer, objectives and boosters, but it does not expose every blocker, all special-item rules, precise scoring, or star thresholds. The 5-minute timer, the Lv.3/Lv.5/Lv.7/Lv.9 booster labels, and staged early goals mirror sampled footage; later goals and level-specific layouts remain representative approximations.
- Most of the object pile still uses mobile emoji with CSS depth and layering instead of the original detailed 3D models. The public listing and video do not provide the original level layouts or asset/audio files.

## Object art refinement — 2026-12-02

- Added original glossy SVG illustrations for strawberry, avocado, robot, bear, bunny, corn, carrot, egg, donut, pineapple, and apple. These cover the Level 1 goal trio, the Level 2 rabbit objective and its main vegetables, and several later goal types. They are reused by goal chips, board pieces, the collection bar, and title splash; remaining types still use platform emoji.
- Corrected the Level 2 target from teddy bear to white rabbit after rechecking the 25s source frame. The rabbit has long orange-tipped ears and a blue outfit. Level 2's filler pool now uses carrot, corn, egg, orange, avocado, and pear, matching the smaller produce/toy set visible in the recording more closely than the previous all-types pool.
- These SVGs are original vector approximations with controlled colors and shading. They are not extracted from the game and do not reproduce its detailed 3D models. The public footage and official listings confirm a 3D item presentation but do not provide clean source assets.
- The service worker cache is now v9 and precaches all 11 local SVGs for offline use.

## Mobile screenshot and touch recheck — 2026-12-02

- Compared the 6.98s Level 1 source frame (294×640) with fresh 390×844 Chrome mobile-emulation captures. The HUD occupies 105px plus a 79px target row; the seven-slot bar is at y≈251px, matching the source-normalized bar position. The tutorial is a full-width, square-cornered lavender-bordered strip, and its scrim darkens the playfield while leaving the source-bright objects visible. At corresponding empty-field sample points, the source pixel was RGB(32,33,50) and local was RGB(44,47,83); the field remains somewhat brighter and bluer than the source. The three row centers remain near x=18/50/82% and y=49/64/79%.
- Replaced the Level 1 robot art with a blue, double-eyed toy bot. Level 2's object layout uses larger, slightly staggered pieces and its source-observed rabbit goal. The post-win Level 2 dialog matches the sampled header, locked booster tiles, and large green Play button composition.
- Local screenshots: [Level 1 opening](comparison-local-level1-390x844-2026-12-02.png), [after strawberry triple](comparison-local-after-strawberry-390x844-2026-12-02.png), [after avocado triple](comparison-local-after-avocado-390x844-2026-12-02.png), [Level 1 result](comparison-local-win-390x844-2026-12-02.png), [Level 2 selection](comparison-local-level-select-390x844-2026-12-02.png), and [Level 2 board](comparison-local-level2-390x844-2026-12-02.png).
- Touch replay selected three strawberries, then three avocados, then three robots. The goal counters advanced `3/3/3 → 0/3/3 → 0/0/3 → 0/0/0`; each triple cleared the seven-slot bar. The 04:56 result card appeared, Continue opened `Level 2 / Select Boosters`, and Play entered Level 2 with a Bunny goal at 18 and a 05:00 timer. The viewport remained 390×844 with no page overflow. In the Level 2 screen, all 51 rendered SVG item instances loaded, the v9 service-worker cache was active, and Chrome reported no uncaught runtime exceptions. This verifies the early progression loop, not the original scoring thresholds or later campaign data.
- **Fidelity remains Not passed.** The reference items are still detailed 3D models while local art is vector; Level 2 is still a simplified pile approximation, most later levels are representative rather than original layouts, and platform emoji remain on unillustrated items. The recording's mixed audio does not expose clean original music/effect stems, so source-audio matching is unverified.

## Tutorial fidelity correction — 2026-12-01

- The sampled Level 1 footage is already interactive while its tutorial text is visible: “Collect 3 identical items to eliminate” is present around 7 s, and the instruction changes to collecting every goal before time runs out around 12 s after play has begun.
- The previous web build paused behind a blocking “Got It” modal. It now uses a full-width, non-blocking coach strip inside the object stage, advances to the goal reminder after the first triple, and dismisses after a short interval or level completion. This follows the observed tutorial sequence more closely while keeping the board tappable.
- This adjustment closes one visible interaction mismatch only. It did not verify source 3D models, later progression, win thresholds, or original audio; Match Out was not marked passed at this point in the research history.

## Level 1 opening layout calibration — 2026-12-01

- Compared the 7.0 s source frame with the local build at a 390×844 mobile viewport. The three Level 1 rows now use source-normalized horizontal centers of about 18%, 50%, and 82%, and vertical centers near 49%, 64%, and 79%. Item size scales to the source frame's roughly 12–13% of viewport width.
- The tutorial coach now matches the source panel's wide white/lavender card proportions and vertical placement; the surrounding game view dims while the objects remain tappable. The local implementation keeps the coach non-blocking after comparing source interaction and tap behavior.
- Booster circles were enlarged for phone width, locked icons now use a drawn lock, and the source-visible labels Lv.5 (glove) and Lv.7 (shuffle) replaced the incorrect Lv.4/Lv.6 values. Lv.3 Hint and Lv.9 Time were already consistent with the sampled footage.
- The official App Store listing confirms the triple-identical 3D-item goal, timed levels, objectives, and booster use. The footage used for frame measurements is third-party, since no official Match Out gameplay upload was located. This calibration substantially narrows the opening-layout mismatch but does not validate the original 3D models, later layouts, or source audio. **Not passed.**

## Level 1 completion card and interaction check — 2026-12-01

- The source 21.0 s result frame shows a yellow “Well Done!” ribbon above a pale panel, three large stars, remaining time, and a wide green Continue button over a nearly black dim layer. The local win card was reshaped and positioned to match those proportions at 390×844; its stars, time, and button now align to that composition.
- In the local mobile preview, I selected each of the three Strawberry, Avocado, and Robot triples. Each goal counter reached zero, the seven-slot bar emptied after each match, and the Level Complete card appeared. This verifies a complete Level 1 objective loop, but does not confirm original scoring or star thresholds. The final card screenshot used a temporary local preview state for 04:56 / three stars; the actual interaction run had 00:30 remaining because the automated preview consumed game time while I was verifying.
- The temporary card preview was dismissed by reloading the local page; no saved game-state or remote page was changed by the preview. Result proportions are now visually calibrated, but the emoji objects, later levels, exact stars/scoring, and original source audio remain gaps. **Not passed.**

## Startup flow correction — 2026-12-02

- Rechecked the source recording at [00:03](https://www.youtube.com/watch?v=LTIpQTqAdgE&t=3s), [00:06](https://www.youtube.com/watch?v=LTIpQTqAdgE&t=6s), and [00:07](https://www.youtube.com/watch?v=LTIpQTqAdgE&t=7s). The 3–6s sequence is a `MATCH OUT!` title splash over a mound of food and toy objects; by 6.98s the recording is already in the Level 1 board and tutorial. The reviewed sequence does not show a lives/currency header, shop or social navigation, or a level-hub screen between the splash and play.
- Official store descriptions independently characterize the core product around finding and matching three identical 3D objects, clearing them, completing timed objectives, and using boosters ([App Store](https://apps.apple.com/us/app/match-out/id6503449621), [Google Play](https://play.google.com/store/apps/details?id=com.hungrystudio.matchout.match3d)); they do not document a separate currency or social hub. Store text is a feature description, while the cited video timecodes are the evidence for this observed launch sequence.
- The web opening previously showed invented 5-life and 100-coin counters, gear, level badge, shop/favorites/friends/trophies navigation, and a conventional green Play button. That layout was visually prominent and did not match the reviewed startup sequence. It is now a portrait title splash with a denser food/toy mound and a small `Tap to start` cue. Tapping anywhere on the splash starts the current level and unlocks Web Audio. The touch prompt is retained for browser usability, so the timing still differs from the video’s automatic splash-to-level transition.
- Removed the unsupported coin counter/reward state from local saves and completion logic; level and booster progress remain stored. The service worker cache and asset query strings advanced to v10 so the splash change is not hidden by an older offline cache.
- Frame record: the previous source audit stored the 6.98s Level 1 source PNG hash `0bf68cfde16e751f2f63dfba4078777876955651d28a973dbe5c62c5ec9f5862` and the paired local gameplay capture in this directory. The source clip and timecode links above are the review targets for the title-splash discrepancy. A new local splash capture was not saved during this revision.
- Verification: `node --check` passed for `game.js`, `audio.js`, and `sw.js`; `git diff --check` passed. Chrome automation became unavailable after opening the YouTube page, so the revised splash could not be replayed in the browser in this round. The stored 2026-12-02 touch replay proves the earlier gameplay loop and Level 2 progression, but it predates this launch-screen change. **Fidelity remains Not passed**: all source 3D objects are approximated with original SVGs/emoji, later campaign layouts are representative, and original audio stems and exact score/star rules remain unverified.


## Targeted startup regression — 2026-12-03

Rechecked the [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.matchout.match3d): it still describes matching three identical 3D objects, clearing the field, time-limited objectives and boosters; its displayed update date is 2025-10-25. The previously reviewed third-party IOSTouchplayHD recording and exact frame anchors are retained above. The temporary source video was absent, and the attempted re-download was stopped after the low-quality stream held near 160 KiB/s with an estimated three-minute remaining time. This pass does not claim fresh source-frame extraction or pixel-difference measurements.

A narrow regression test at 390×844 CSS pixels, DPR 2, using headless Chrome 158 touch input and fresh local storage verified the 2026-12-02 title-splash change: the splash is visible and the game screen hidden on load; touching the start control enters Level 1 with the 05:00 timer, three 3-count objectives and the first “Collect 3 identical items to eliminate.” coach. Touching object IDs 0, 1 and 2 clears the Strawberry goal from 3 to 0, empties the collection bar, leaves six objects and changes the coach to the goal/timer reminder. There is no viewport overflow. Service worker cache `match-out-v10` was active. The three local screenshots and machine-readable assertions/hashes are in [`pass-02`](mobile-review-2026-12-03/pass-02/README.md). This targeted smoke did not replay all of Level 1; the full earlier touch loop and triple-clear evidence remain recorded in the 2026-12-02 section above.

No new code correction was supported by this short regression. No fresh sound capture or audio comparison was made; the earlier review found only mixed-track events that cannot be separated into game audio, music, voice or recording noise. Detailed 3D models, later level layouts and exact score/star rules remain approximations or unknown. Match Out remains **not passed** at the 80–90% target.

## Tutorial dim-layer color and touch recheck — 2026-12-03

- The Dec 2 visual pass recorded an empty-field source RGB value of `(32,33,50)` and a local value `(44,47,83)`, but did not retain the source PNG or exact sample point. The temporary source video is now an empty file; a direct fetch was inaccessible, so this review did not decode a new frame.
- Changed only the Level 1 tutorial board dim layer from `rgba(12,16,48,.76)` to `rgba(19,21,34,.90)`. On the prior 390×844 local screenshot, the candidate blank-field point `(195,352)` reproduces the archived local RGB `(44,47,83)`. On the new Chrome screenshot it measures `(31,34,50)`; absolute channel difference from the recorded source value is `[1,1,0]`.
- The chosen coordinate is a reproducible local point, not a verified source coordinate. This is a calibrated local color probe against the prior source-color note, not a fresh pixel diff. No whole-screen score is claimed.
- Replayed the title splash → Level 1 → first strawberry triple at Chrome 158, 390×844 CSS px, DPR 1, using CDP touch start/end. It entered at 05:00 with all three goals at 3; strawberry count changed `3→0`, tray cleared, six objects remained, tutorial advanced, no overflow or uncaught exceptions.
- Bumped stylesheet/script query and service-worker cache to v11. The visual/touch replay bypassed the service worker/cache to fetch current CSS. A separate Chrome offline emulation check found `match-out-v11` active with the current HTML and stylesheet cached; the page stayed controlled offline, started Level 1 at 05:00, and cleared Strawberry `3→0` with the same seven-slot bar behavior. Full result is in `offline-v11-check.json`.
- **Fidelity remains not passed at 80–90%.** Source pixel coordinates and PNG are unavailable, item models remain 2D approximations, later level layouts are representative, and source music/effect stems are not isolated.

## Level 2 item and offline-cache pass — 2026-12-03

- Added original glossy SVG illustrations for orange and pear, replacing the two remaining emoji fallbacks in Level 2's documented produce pool. The objects are vector approximations; the source game uses detailed 3D models.
- Recovered the Level 2 frame requested at 26.0s (actual decode 25.9853039412s) from a partial fMP4 stream in `/private/tmp/match-out-review.mp4.part`. Its SHA-256 `6c29c2e9bba430f4e3f96c2363fb2309ecd79e98ad6b114fc0f4b982f856f04c` matches the archived frame hash. The PNG is now stored in [pass-04](mobile-review-2026-12-03/pass-04/source-level-2-25.9853.png); the incomplete video file is not included.
- Replayed in Chrome 158 at 390×844 CSS px, DPR 1, with CDP touch input. Level 2 loaded 63 objects, Bunny goal 18, timer 05:00; six orange and six pear SVGs loaded with no broken images. Touching exposed Bunny IDs 0, 1 and 2 reduced the goal `18→15`, cleared all three collection slots, and reduced the pile to 60; the viewport had no overflow and there were no uncaught exceptions.
- Verified offline loading from a fresh navigation after disabling Chrome's HTTP cache and network. The active `match-out-v14` service worker controlled the page; the app shell and orange/pear assets were present in CacheStorage, and all board images rendered after the offline navigation. The activation handler now waits for `clients.claim()` as part of activation.
- Removed the unsupported collection-bar header, moved and resized the bar against the source anchor, calibrated the Level 2 background palette, widened the local pile to 380×371 CSS px, and increased item jitter/rotation. Full-frame Lanczos-resized RGB MAE is 39.9377/255 with 44.09% of pixels at max-channel delta ≤16; the header/goal region is 9.4213/255, while board/collection is 53.4436/255. These are error measurements, not similarity percentages.
- Local mobile captures, source frame, aligned view, pixel-difference image, comparison script, and machine-readable touch trace are stored in [pass-04](mobile-review-2026-12-03/pass-04/README.md). This pass covers one Level 2 triple, not the full campaign or original scoring/booster balance. The local pieces remain vector approximations to the source's detailed 3D models; original music/effect stems remain unavailable for a sound comparison. **Fidelity remains not passed at 80–90%.**

## Level 2 source-family and deterministic-board pass — 2026-12-03

- Revisited the same source frame stored in [`pass-04`](mobile-review-2026-12-03/pass-04/source-level-2-25.9853.png), requested at 26.0 s and decoded at 25.9853039412 s. The 294×640 capture visibly shows the white bunny goal plus carrots, corn, clustered green broccoli, and white/yellow/blue egg-like toy pieces. The frame SHA-256 remains `6c29c2e9bba430f4e3f96c2363fb2309ecd79e98ad6b114fc0f4b982f856f04c`.
- Removed orange, avocado, and pear from the Level 2 filler families because they are not visible in that sampled board. The fixed 63-piece local mix is 18 Bunny goal pieces, 12 carrots, 12 corn, 12 broccoli, and 9 egg-like toys. Only the Bunny objective count and the five visible families are source observations; the filler counts are a local, triple-balanced estimate.
- Added a broccoli SVG and revised the prior sunny-side-up egg art into a glossy white toy with a gold rim and blue belt to better match the source silhouettes and colors. Level 2 now uses the fixed seed `0x4D4F5532` for its layer order, type sequence, tilt, and jitter so source and local captures can be compared repeatedly. Other levels retain their existing generators.
- Compared the same 294×640 source frame directly with a fresh 390×844 Chrome 158 capture resized to 294×640 via Lanczos, with no crop, registration, or color correction. Full-frame RGB MAE is 38.8762/255 (44.32% of pixels have max-channel delta ≤16); the board/collection region is 51.7621/255 (26.29% within Δ16). Pass 04 measured 39.9377 and 53.4436 respectively. This is a modest pixel-error reduction; the metrics do not measure perceived or whole-game similarity.
- Chrome mobile touch emulation at 390×844 / DPR 1 opened Level 2 with 63 objects and `Bunny: 18 left`; a Bunny triple changed the goal `18→15`, reduced the pile to 60 and left the seven-slot bar empty. The v16 service worker cached the current app plus bunny/carrot/corn/broccoli/egg SVGs; offline navigation rendered all five families. There were no broken images, viewport overflow, or uncaught exceptions.
- Replay, screenshots, pixel comparison script/metrics, and hashes are in [`pass-05`](mobile-review-2026-12-03/pass-05/README.md). Exact 3D model geometry/materials and mound physics, remaining campaign boards, a complete Level 2 result path, physical Android behavior, and isolated original sound remain unverified. The uploaded audio is mixed and cannot identify individual game cues. Match Out remains **not passed** at 80–90%.

## Level 2 bottom-control calibration — 2026-12-03

- Pass 06 measures the four locked booster icons against the same 25.9853 s / 294×640 source frame. At a 390×844 viewport, the local locked icons are 45×45 CSS px and the first icon begins at x=44.25, y=737.58; the icon row now aligns with the source's scaled lower anchor. Only Level 2 controls change.
- At the same full-frame Lanczos comparison, full RGB MAE is 38.3528/255 and 45.04% of pixels are within max-channel Δ16. The booster region drops from 33.8314 to 29.6326; the board/collection remains at 51.7621. A trial stretching the pile vertically worsened the full-frame and board-region errors, so that geometry change was discarded.
- Chrome 158 touch replay still opens Level 2 with 63 items and Bunny 18, then clears an exposed Bunny triple (`18→15`, 63→60, tray `3→0`). The v19 service worker controls a fresh offline navigation and renders all five source-visible item families. Screenshots, scripts, measured bounds, and hashes are in [`pass-06`](mobile-review-2026-12-03/pass-06/README.md).
- Object placement, 3D materials/lighting, full campaign/scoring, physical Android behavior, and isolated music/effect stems remain unverified. This is a localized visual improvement only; **Match Out remains not passed** at the 80–90% target.

## Level 2 pile-envelope calibration — 2026-12-04

- Pass 09 compares a fresh 390×844 Chrome 158 opening with the 294×640 source frame requested at 26s and decoded at 25.9853039412s (source PNG SHA-256 `6c29c2e9bba430f4e3f96c2363fb2309ecd79e98ad6b114fc0f4b982f856f04c`). The source partial video is no longer in this checkout, so no integer PTS/timescale is claimed.
- Reduced Level 2 vertical scatter `1.42→0.9`, row spacing `1.0→0.95`, and placed the pile at `4.5vh`. A reproducible HSV mask places the source and local colored-item vertical bounds at `232–529` and `233–527`; the local horizontal span is still wider than the source.
- Full-frame RGB MAE changed `38.3340→37.9368/255`, board/collection `51.7230→51.1032/255`, and board-area share within max-channel Δ16 `26.06→26.44%`. These remain error diagnostics, not similarity percentages. A 390×844 CDP touch path clears Bunny `18→15`; a fresh `match-out-v23` service worker opens 63 items offline.
- Evidence, hashes, scripts, source links, the mixed-audio limitation, and remaining 3D art/campaign gaps are in [`pass-09`](mobile-review-2026-12-04/pass-09/README.md). Match Out remains **not passed** at the 80–90% target.

## Level 2 source-fit pile — Pass 10, 2026-12-06

The retained third-party source frame is at [00:26](https://www.youtube.com/watch?v=LTIpQTqAdgE&t=26s), decoded at 25.9853039412s (294×640; integer PTS/time scale unavailable because the partial stream was not retained). Pass 10 changed the deterministic Level 2 seed and pile transform. Its colored pile bounds are `[6,232,289,529]` against source `[5,232,288,529]`; full-frame RGB MAE is 36.8701/255 and board/collection MAE 49.4088/255. Manual same-family anchor pairing improves from 55.60 to 33.25px mean across Bunny, Carrot, Corn, Broccoli and Egg, with annotations uncertain by about ±4px. These measurements are diagnostics, not fidelity percentages.

Chrome 158 touch replays at 390×844 and 360×640 each show Bunny 18→17→15, pile count 63→60, an in-flight pick and empty tray, with no overflow or uncaught exceptions. A network-disabled 390×844 replay confirms `match-out-v25` cached the shell and Level 2 item art. Full captures, hashes, source-visible anchors, comparison scripts, exact commands, and limitations are in [Pass 10](mobile-review-2026-12-04/pass-10/README.md). The source art's thick 3D forms/materials and original mixed audio remain unmatched; a short level-opening replay does not verify full progression or win/failure behavior. **Not passed** for 80–90% whole-game fidelity.

## Level 2 board-light calibration — Pass 12, 2026-12-07

Pass 12 raises the Level 2 board's white radial highlight from 7% to 17% opacity, centered at 50% x / 20% y, against the same third-party 25.9853039412s source still (294×640; source PNG SHA-256 `6c29c2e9bba430f4e3f96c2363fb2309ecd79e98ad6b114fc0f4b982f856f04c`; integer PTS unavailable). Same-size Lanczos comparisons without cropping or registration give full-frame MAE `33.7890→33.2865/255` and board/collection MAE `44.5317→43.7130/255`; the Δ16 board share moves `26.71%→29.99%`. These describe one screenshot and do not imply whole-game similarity.

Chrome 158 mobile touch replay at 390×844 and 360×640 clears Bunny `18→15` without exceptions or overflow. A fresh network-disabled 390×844 run confirms `match-out-v28` caches the shell and five visible Level 2 families and loads all 63 pieces offline. Evidence, screenshot comparisons, hashes and limitations are in [Pass 12](mobile-review-2026-12-07/pass-12/README.md). Original isolated audio, volumetric 3D object art, full campaign and physical Android remain unverified. **Not passed** for 80–90% whole-game fidelity.

## Level 2 goal-chip layout — Pass 13, 2026-12-08

The same third-party 25.9853039412s Level 2 frame shows the rabbit goal centered above its count. Pass 13 changes only the Level 2 goal chip from inline icon/count to a vertical stack and enlarges the local rabbit image box from 29×29 to 40×40 CSS px. Against the same 294×640 reference, a 390×844 Chrome capture resized with Lanczos reduces the icon/count crop MAE `28.6726→18.2660/255`, header/goal MAE `9.4860→8.4918/255`, and full-frame MAE `33.2865→33.0675/255`; board/collection MAE is unchanged at `43.7130→43.7131/255`. These are one-frame diagnostics, not a whole-game score.

Chrome touch replays at 390×844 and 360×640 clear Bunny `18→15` and reduce 63 pieces to 60 with no overflow or exceptions. The v29 network-disabled launch loads Level 2 and all five visible item families offline. Captures, JSON traces, metrics, hashes, exact commands, and limitations are in [Pass 13](mobile-review-2026-12-08/pass-13/README.md). The 2D bunny is still a simplified approximation of the source 3D toy. Most 3D art, inferred rear-piece order and level data, source audio, complete progression, and physical Android behavior remain open. Match Out remains **not passed** for 80–90% whole-game fidelity and was not deployed.
