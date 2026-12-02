# Match Out! reference notes

## Official sources

- Hungry Studio site: [About Hungry Studio](https://www.hungrystudio.com/en/about-us). It confirms the developer and describes the company's casual-game focus. Search did not reveal a dedicated Match Out website page.
- Official listings: [Match Out! — App Store](https://apps.apple.com/us/app/match-out/id6503449621) and [Match Out! — Google Play](https://play.google.com/store/apps/details?id=com.hungrystudio.matchout.match3d). Rechecked 2026-12-02. The App Store subtitle is “Triple Tile 3D Puzzle Game”; both listings identify HungryStudio and describe 3D objects, triple collection, timed objectives, boosters, and fruit/toy/cake themes. Google Play reports its latest update as 2025-10-25. No dedicated Match Out page was found on the studio website.
- The listing describes finding and matching three identical 3D objects, collecting until the board is cleared, completing each level's objectives within a time limit, and using boosters. It mentions themes including fruits, toys and cakes.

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
  - Around 23s, a `Select Boosters` level dialog appears before play. At 25s, Level 2 has one teddy-bear goal with 18 pieces, a 05:00 timer, a horizontal seven-slot bar, and a dense mound of 3D objects.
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
| 26.0s | 25.9853s | Level 2 mound and bear goal | `6c29c2e9bba430f4e3f96c2363fb2309ecd79e98ad6b114fc0f4b982f856f04c` |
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

- Added local glossy SVG illustrations for strawberry, avocado, robot, teddy bear, donut, pineapple, and apple. These cover the Level 1 goal trio, the Level 2 bear objective, and known Level 4 goal types; goal chips, board pieces, the collection bar, and title splash reuse the same art. The remaining item types still use platform emoji.
- These are original vector approximations with controlled colors and shading. They are not extracted from the game and do not reproduce its detailed 3D models. The source recording and official listings confirm a 3D item presentation, but do not provide clean object assets.
- The service worker cache was advanced to v5 and now precaches the seven local SVGs for offline use.
- No post-change Chrome screenshot or touch replay was captured for these illustrations because desktop browser control was unavailable in this session. SVG XML parsing, JavaScript syntax checks, and `git diff --check` passed; rendered size, appearance, and actual-device behavior remain unverified for this change.
- **Fidelity remains Not passed.** This edit reduces emoji/platform variation on common items; it does not provide a whole-screen comparison, replace all item art, verify additional campaign layouts, or isolate the original music and effect cues from the third-party recording.

## Tutorial fidelity correction — 2026-12-01

- The sampled Level 1 footage is already interactive while its tutorial text is visible: “Collect 3 identical items to eliminate” is present around 7 s, and the instruction changes to collecting every goal before time runs out around 12 s after play has begun.
- The previous web build paused behind a blocking “Got It” modal. It now uses a small non-blocking coach inside the object stage, advances to the goal reminder after the first triple, and dismisses after a short interval or level completion. This follows the observed tutorial sequence more closely while keeping the board tappable.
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
