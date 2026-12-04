# Mahjong Blast / Mahjong Wonders reference notes

## First-party reference

- Official studio site: [HURELAX / Nebula Studio](https://www.hurelax.com/). The site lists Mahjong Blast under Our Games and summarizes it as matching tiles and clearing the board in a relaxing Mahjong adventure. The site did not expose a separate game-detail page during this review.
- Current Android listing: [Mahjong Blast — Google Play](https://play.google.com/store/apps/details?hl=en&id=com.nebula.mahjongtile), package `com.nebula.mahjongtile`, publisher Nebula Studio, support/developer contact HURELAX PTE. LTD. Checked 2026-12-02; the opened US page showed Nov 27, 2026, while a regional search result showed Nov 30, 2026.
- The listing describes classic Mahjong solitaire: find two free identical tiles, remove them, and clear the layout. It explicitly says there is no timer and mentions daily challenges and hundreds of progressive levels. It also promotes offline play.
- The older video and iOS listing use Mahjong Wonders; the Android listing is now Mahjong Blast. This repository's title is retained from the provided game list. The current Google Play publisher is Nebula Studio, not Hungry Studio.

## YouTube reference and frame study

- Main observed capture: [Mahjong Blast: Wonders™ (by Nebula Studio) IOS Gameplay Video (HD)](https://www.youtube.com/watch?v=81miCoAAznE), uploaded by IOSTouchplayHD on 2025-09-18. This is a third-party gameplay capture, despite the title's “by Nebula Studio” attribution; no official game-channel capture was found in the search.
- A second search result, [Mahjong Wonders™ - Gameplay (by Nebula Studio)](https://www.youtube.com/watch?v=LH7oW6i3_fE), is attributed to Xylen Prime, so it is also third party and was used only as a cross-reference, not sampled frame by frame.
- Main video's listed stream: 884×1920 at 60 fps, 785.5 seconds. The temporary review copy used the available 294×640, 30 fps rendition (format 134). Video SHA-256: `0212d5cfaaafe89f006b44d838dc27c31c5485aba95d450a680fab102435235a`.
- A first pass extracted one frame per second from 0–90 seconds. Exact-decoded review windows were also sampled at 0.1-second intervals from 14–30 seconds and 39–46 seconds. Source-time scale of the downloaded video: 29,939.
- Observations from the capture:
  - 0–13s: blue-sky/castle home and level button, then consent/settings overlays.
  - 14s: Level 1 board. Top HUD shows Level, Score, Matches; a gear button sits at upper right.
  - 15s: tutorial says “Tap two identical tiles to match and remove them”; the HUD's Matches value is 3. At about 18.4s, the selected pair flashes, lifts/vanishes, and score feedback shows +30; the counter reads 2.
  - About 19s: tutorial says to match top tiles to unlock those below. About 21s: match outer tiles to unlock inner ones. About 23s: remove all tiles to win. The HUD's Matches counter varies through 3, 2 and 0 during the sequence; its exact underlying meaning is not confirmed.
  - 25–29.5s: the small layout clears in +30 steps. At 28s the score reads 180 with the last pair still visible; at 29s it reads 367 on the cleared board, and at 29.5s it reaches 393. The 30s frame starts the “Unbelievable” ribbon; 31s shows the score and “You were absolutely perfect!”; 32s adds the Level 10 unlock bar and green Level 2 button.
  - About 34s: Level 2 begins with a dense, raised, multi-layer tile layout. The blue background has a faint crest; tiles have cream faces and drop shadows.
  - The exact 42.8872s still shows the Level 2 board at Score 70 / Matches 2, without a visible Combo 3 label. Nearby action frames include brighter match effects; the combo overlay is timing-sensitive.
  - Settings show music, sound and vibration icon buttons, a free-tile highlight switch, language, restart and back controls.
- Selected exact frame PNG hashes (SHA-256 of saved PNG bytes):

| Requested source time | Actual decoded time | Observation | PNG SHA-256 |
|---:|---:|---|---|
| 14.0s | 13.9951s | Level 1 starting board | `90b29ff78af18a03c01ab60aeff4a68474b3864462499f189c0dbf45eae2a16b` |
| 18.4s | 18.3707s | Pair-clear feedback / +30 | `306e30238c18ee7439f1fc94d186a400dfb01f0a80ea0be28b75fb035fdc3283` |
| 20.7s | 20.6754s | Next pair/tutorial step | `af32443745c21cc3988003896a3146667088d45ebe11dd05512a5804b6db4f40` |
| 23.1s | 23.0803s | Remove-all tutorial step / +30 | `18c39d9f577554713a7505d3ff8ddf3a11e9a4b54abd51019800fe6a94b4085b` |
| 29.0s | 28.9931s | Cleared board, score 367 | `a80dfbd3500afeca8d3ed39545468bf9a0becc62511cf7cbe141225d5012f024` |
| 29.5s | 29.4933s | Cleared board, score 393 | `318f522deea1f07148826706a10b7a16ea45b989a41755b843e723f583bba4b40` |
| 30s | — | “Unbelievable” ribbon begins | `893e3632a4ae4f354fc1ef40defaa4d06b94d9e27c3d3aef88bebf3e21c2851d` |
| 31s | — | Score and perfect-clear tagline | `dd4d850f6b5d7ba51e6dbea1b45d6ad9e888fcbde5eafec6d8729bf212161cd1` |
| 32s | — | Level 10 bar and Level 2 button | `ea71a64bd6a36f3592f1af1de684322bd6fb166c2e0df12fe4bcd1dc645d18d3` |
| 40.3s | 40.2819s | Level 2 board, Score 30 / Matches 3 | `2c1120edec1671a50cde1b2d9b2158896e720ef4ea59b95a9224c341b4309a95` |
| 42.9s | 42.8872s | Level 2 board, Score 70 / Matches 2 | `8cccbc3c996d8bc977d27175311debeaeeab6bb0a09e4fc3392a852d72ff75e3` |

The SHA-256 values above match the extracted portrait PNGs named `/tmp/mahjong-source-*-portrait.png`. Those temporary source images and the downloaded video are not included in the game directory.

## Audio study

- Downloaded source audio stream: AAC, stereo, 44.1 kHz, about 785.6 seconds. Audio-file SHA-256: `5a92336633abcfcb9a6aaae9c61ea6fabc409c81c33f98fa2c555f9c25d1b303`.
- A 32-second PCM16 review crop covers source time 14–46 seconds. WAV SHA-256: `471c88488b654d3453f50d2c9e7cb9248ddef8d761103e1cd58e26e2bc2201d3`. At 50 ms windows, louder high-frequency bursts repeat near successful tile actions (for example around 18.35, 20.7, 23.1, 25.9, 27.0, 27.7, 28.45, 40.3, 41.4 and 42.95 seconds).
- The capture mixes music, UI sounds and possible narration/ad sound design; a transient near a match cannot alone identify an isolated source cue. Timing is consistent with sharp tile taps and a brighter match flourish, but the original cue and melody could not be separated confidently.
- The recreation therefore uses its own quiet pentatonic background loop, short bright tile ticks, a soft low blocked cue, an ascending match chord, and a longer victory flourish. Music and effects have separate toggles. These are approximations, not copied recordings, and their melody is not verified against the game.

## Implementation choices and unresolved fidelity

- Implemented rules: pair identical free tiles; “free” means no tile directly above and at least one horizontal side open. Clearing the upper layer and outer edges exposes lower/inner tiles. Clear every tile to win; no timer.
- Implemented progression: four board scales (small tutorial, medium layered boards, then larger 8-column boards) that repeat the largest layout with shuffled faces. Hint, shuffle, restart, daily board, combo score and local level persistence form a playable loop. The Level 1 sample's HUD counter sequence is calibrated to observed frames, while later counter semantics are not known.
- A perfect Level 1 clear was touch-played in a 294×640 Chrome mobile-emulation viewport: seven pairs scored 30 each, then a final 183-point clear reward brought the score to 393. The final reward is inferred from the recorded score timeline (180 at 28s, 367 at 29s, 393 at 29.5s), not verified as a general official scoring rule.
- The result screen now follows the recorded order and layout: ribbon, score, perfect-clear tagline, Level 10 unlock progress, and Level 2 button. The larger Level 2 board is close in bounds, but its regular arrangement and authored tile faces still differ from the source's irregular layered deal.
- See [mobile-review-2026-12-02](mobile-review-2026-12-02/README.md) for mobile screenshots, interaction trace and remaining gaps. This review does not certify 80–90% overall fidelity.
- The listing's full daily-challenge format, exact original board data, tile art, score thresholds, combo timing, daily reward schedule, multiplayer/progression screens and later modes remain unavailable from the public page/video sample. Our representative levels do not claim to recreate the original level library.
- All visuals are authored with CSS/HTML/SVG; no game sprites, screenshots, or audio recording were copied into the game.

## Level 2 board retrofit — 2026-12-02

- Rechecked the [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.mahjongtile): its current description still specifies identical free-tile matching, a timer-free pace, daily challenges, and progressive levels. The [34s Level 2 frame](https://www.youtube.com/watch?v=81miCoAAznE) remains a third-party capture, not official studio footage.
- The previous local Level 2 opened with an eight-wide base row at the top, which made the board read as a symmetric rectangle. It now opens with a narrow six-tile top tier over a six-wide, three-row middle and an eight-wide, nine-row base. The local board remains 96 tiles (72+18+6); the video does not establish an exact source tile count or deal, so this is a silhouette approximation.
- Level 2 face pairs are dealt into positions that are simultaneously free in a planned legal clear sequence. A fixed per-level seed keeps the observed board and screenshots reproducible. The short Level 2 source clip cannot verify the full deal or all scoring rules.
- At 294×640, the local board is x=47.1, y=126.5, w=199.8, h=370.0. At 390×844, it scales to x=63.5, y=173.7, w=263.0, h=487.6. The source frame's portrait board has a similar scaled footprint; its raised irregular tile edges and face art still differ.
- Chrome touch events selected the first matching free pair: score 0→30 and remaining tiles 96→94. A full 48-pair Level 2 clear then completed without a deadlock. Three rapid pairs showed Combo 3 at score 105. A rapid 305ms-pair stress run reached score 17,655; this is combo accumulation in the web build and is not a source score claim.
- The source frame at 40.3s shows Score 30 / Matches 3, while the web build shows Score 30 / Matches 2 after its first Level 2 pair. The meaning of the source Matches value is unresolved and this mismatch remains open. The 42.9s source frame shows Score 70 / Matches 2; the current sample is too short to derive a general score curve.
- The Level 1 perfect-clear wording remains limited to its observed seven-pair tutorial clear. A high Level 2 combo now uses the ordinary clear tagline instead of claiming a perfect board. This avoids extending the one observed Level 1 result phrase to unobserved later-level behavior.
- New mobile screenshots are in [mobile-review-2026-12-02](mobile-review-2026-12-02/README.md). This is a better Level 2 geometry and a verified full local clear, not an 80%–90% overall fidelity pass. Original tile art, later layouts, source score semantics, home/settings calibration, and isolated audio remain gaps.

## Daily puzzle and tutorial pass — 2026-12-02

- Rechecked the [official Google Play listing](https://play.google.com/store/apps/details?hl=en_US&id=com.nebula.mahjongtile). It identifies Nebula Studio and describes timer-free pair matching, hundreds of progressive levels, and daily challenges with fresh layouts. The page showed an update date of Nov 27, 2026 during this review. The publisher's linked [HURELAX site](https://www.hurelax.com/) still did not expose readable game-specific details.
- The [YouTube gameplay capture](https://www.youtube.com/watch?v=81miCoAAznE) remains a third-party 2025 recording, not an official source. Existing exact-decoded observations at 14.0–32.0s and 34.0–42.9s remain the frame basis for this pass; this pass did not claim new original-source captures.
- The home-screen Daily Puzzle previously reused Level 2's one 96-tile silhouette every day and only changed its seed. It now selects among three generated layered silhouettes from the local date (96, 82, or 92 tiles) and seeds the faces from the full date. Each generated deal is planned through a legal clear sequence. These are representative web layouts, not recovered official daily boards; the three geometric silhouettes repeat on a three-day cycle.
- The Level 1 tutorial demo previously showed Red Dragon tiles while the first highlighted and tappable pair was the Crown emblem. The demo now renders the actual face of its current target pair and exposes that face's label to assistive technology. The next tutorial step already targeted and displayed Red Dragon.
- Chrome touch verification after these changes used a 390×844 CSS-pixel viewport, device scale factor 1, and CDP touch events. Starting Level 1 showed 14 tiles; tapping its Crown pair moved score 0→30, removed 2 tiles, and advanced the prompt to unlocking tiles below. The Daily Puzzle opened a 92-tile board for the review date; 26 tiles were free at the start, one visible identical free pair was tapped, score moved 0→30 and tiles 92→90, and no stuck-board dialog appeared. This is Chrome device emulation, not a physical handset run. The screenshots already in the review folder predate the corrected tutorial demo; no new PNG was saved for this pass.
- This pass does not certify 80–90% fidelity. Open source-comparison work remains: exact 14–23.1s Level 1 tutorial frames and Matches-counter meaning; 28–32s result transition and its score animation; dense Level 2 faces, overlap offsets, and first three score states across 34–46s; official home/settings/daily screens; later-level and daily board data; and clean isolated music/effects. The recorded YouTube AAC mixes music and effects, so the Web Audio cues remain original approximations.

## Second source and touch review — 2026-12-03

### Sources checked

- Rechecked the [current Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.mahjongtile) and the [HURELAX site](https://www.hurelax.com/). Google Play showed the listing as updated Nov 30, 2026, with 24 store screenshots and copy describing realistic, American Mahjong-inspired daily layouts. The public page still supports the broad rules/features cited above; it does not expose original level data or a clean game-audio download. Store screenshots were not saved to this repository, so this pass does not claim pixel comparisons against those images.
- Re-downloaded the 2025 [IOSTouchplayHD capture](https://www.youtube.com/watch?v=81miCoAAznE), extracted rendition 294×640/30 fps. Its SHA-256 remains `0212d5cfaaafe89f006b44d838dc27c31c5485aba95d450a680fab102435235a`, matching the prior note. The 14–30s Level 1 window was decoded at 1-second intervals; 39–46s Level 2 at 0.1-second intervals. Source video and extracted frame sheets remain in `/tmp`, not in this repository.
- Also found [Mahjong Blast level 113–114 (Nebula Studio)](https://www.youtube.com/watch?v=n14XOdWE94Y), uploaded by M&Z on 2026-09-10. The downloaded 288×640/22 fps rendition is 301 seconds, SHA-256 `add40cb6f0c4a9dd84f916f1298958ab6b169e0aab0960223bbab6dbd453a184`. This is third-party footage, not verified official material. Its late-level green play surface, dense overlapping raised tiles, combo banners and tile art are a useful cross-reference but may show a later app version or mode; they are not enough to prescribe a wholesale redesign of the early levels.

### Frame-by-frame comparison

| Source time | Recorded state | Local touch replay | Difference or confidence |
|---|---|---|---|
| 14–17s | Level 1 starts at Score 0 / Matches 0; tutorial phase shows Matches 3 | Local tutorial opens at Score 0 / Matches 3 | The later tutorial state aligns; 14s is a brief pre-tutorial state. |
| 18s | Score 0 / Matches 2; two Crown tiles highlighted with “Tap two identical tiles…” | Local opening has the same Crown target and instruction at Score 0 / Matches 3; after tapping it, the score becomes 30 and Matches 2 | Target/copy align, but the short Score 0 / Matches 2 source state is not reproduced. Source tile shading, depth, and face artwork remain more dimensional. |
| 19s | Score 30 / Matches 2; Red Dragon pair is highlighted; “Match tiles on top to unlock the tiles below” | After Crown pair: Score 30 / Matches 2 and prompt advances | Score/counter/prompt sequence aligns at this sampled state. |
| 21s | Score 60 / Matches 3; outer crests are highlighted | After the next legal pair: Score 60 / Matches 3 | Sequence aligns; face rendering and raised sidewalls differ. |
| 26–30s | Score rises 120→150→180; final clear animates 367→393 and begins the result ribbon | Seven-pair clear reaches 393 and shows “Unbelievable!” result, 183-point final award | Final score/result text align. The local confetti/ribbon and score transition have not been timed pixel-for-pixel against the video. |
| 39–40.5s | Level 2 starts Score 0 / Matches 2, counter reaches 3 before the first shown score; first score is 30 / Matches 3 | Local Level 2 starts Score 0 / Matches 0; after first pair it is Score 30 / Matches 2 | Confirmed counter-state mismatch. Source counter semantics are still unknown; no speculative counter rewrite was made. |
| 41.5–42.9s | Score 70 / Matches 3 around 41.5s; Score 70 / Matches 2 at 42.9s | Local first-pair replay only covers Score 30 / Matches 2 | Sparse footage does not establish a general counter or score rule. |

At Level 2 the local board measures 263.0×487.6 CSS pixels at 390×844. The broad portrait footprint is close, but the source uses an irregular multi-layer stack with visible depth; the local 96-tile silhouette has regular rows and shallow CSS edges. The 2026 late-level clip reinforces that the currently available visual reference uses pronounced 3D tiles and a green felt-like play area, but its provenance/version uncertainty keeps it a low-confidence comparator.

### Touch and audio findings

- Local touch replay used headless Chrome 158 through CDP at 390×844 CSS pixels, device scale factor 2, with mobile touch emulation enabled. The captured user-agent reports `HeadlessChrome/158.0.0.0`; this is browser emulation, not a physical phone.
- Level 1 opened with 14 tiles and the Crown tutorial pair. Touching seven free matching pairs produced scores `30, 60, 90, 120, 150, 180, 393`, removed all tiles, and offered Level 2. Level 2 opened with 96 tiles and 24 initially free tiles; its first White Dragon pair changed score `0→30`, remaining tiles `96→94`, and local Matches `0→2`. The screenshots and full touch trace are in [pass-02](mobile-review-2026-12-03/pass-02/); PNG checksums are listed there.
- Available original audio remains the mixed AAC track from the 2025 YouTube recording (44.1 kHz stereo; SHA-256 `5a92336633abcfcb9a6aaae9c61ea6fabc409c81c33f98fa2c555f9c25d1b303`). The prior 14–46s PCM crop and transient analysis remain the only source-audio study: action-aligned high-frequency bursts are audible/visible, but music, effects, and possible added soundtrack are mixed together. This pass did not find a separate official soundtrack or isolated SFX stems. The web build's `audio.js` still has an original quiet sine-note loop and synthesized tap/match/victory tones; its melody and timbres are not verified as copies of the source. Keep music/audio marked approximate.

### Review decision

The Level 1 tutorial and scoring sequence received closer source-frame alignment, and its full touch loop plus Level 2 entry are repeatable. Overall fidelity remains **not passed** at the requested 80–90% threshold. Remaining evidence-backed gaps include raised 3D tile geometry/art, the blue/green scene/version mismatch, Level 2 `Matches` states and exact deal, current home/settings/daily views against official frames, result-animation timing, later-level/daily data, and unisolated original music/effects. Do not treat the third-party Level 113–114 clip as proof of the exact early-level presentation.

## Current first-party store media check — 2026-12-03

- Opened the current [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.mahjongtile). It reports an update on Dec 1, 2026 and exposes 24 screenshot links. The listing explicitly promotes “polished 3D-style tiles,” daily layouts inspired by American Mahjong, hundreds of levels, and timer-free play. A limited-time “Mahjong Christmas Overdrive” event is listed through Dec 9.
- The screenshot links resolved to Google Play image URLs in the page reader, but this review environment did not return image pixels and a direct image fetch stalled. No screenshot is claimed as compared or archived in this pass. The event title also provides no event-screen layout or rules, so neither its art nor flow was reconstructed.
- This reinforces the existing gaps around the dimensional tile treatment, daily board catalog, and current event/home screens. The sampled 2025 third-party video remains the only timestamped source for the blue/castle early-game flow; later green-table footage remains a version-uncertain third-party cross-reference. No visual change is inferred from the current listing text alone. Overall status remains **not passed** for 80–90% fidelity.
- The source video SHA-256 remains `0212d5cfaaafe89f006b44d838dc27c31c5485aba95d450a680fab102435235a`. A fresh exact-decoded pass used AVFoundation on the checked-in-context source copy `/private/tmp/mahjong-main-current.mp4`, confirming that SHA. Selected frame times use media time scale 29,939: 40.281907s / PTS `1206000/29939` / PNG SHA-256 `bb7a0b4ba335e4209925dce1417e79d41cd845f35c3e1006c3f3522a76bb772f` shows Level 2 Score 30; 41.484352s / `1242000/29939` / `4bc44e7747af2176f853651a17e23b1b2268780aa114f6f74e0a9d005c53dedd` shows 70; 42.486389s / `1272000/29939` / `726ff8fa479d31e9861a76a045ee6dbf7c50a1f030d28a5da7f493e9ec0ae2a2` is still 70 while Matches falls to 2; 42.987408s / `1287000/29939` / `7beb38fe75983b03871230e34ad3402e5ca874fb5e297259ca11c282b8ba7a15` shows a score-count tween at 94; 43.488426s / `1302000/29939` / `4bffc468850a1d2cfd5b102801a2ad0c61df5ca8ec4caf782dbd2396ce1db8de` shows the same tween at 119; 43.989445s / `1317000/29939` / `5f8f644a0d48d618ca7e0a1a09c53aa5474e4f4e69d99c75a30e71c82a2e7336` settles at 120. A 390×844 CSS-pixel Headless Chrome 158 touch replay now verifies three local legal pairs at scores 30→70→120 with no runtime errors; pair IDs, screenshot hashes and rerun instructions are in [pass-03](mobile-review-2026-12-03/pass-03/README.md). This confirms the sampled score totals, not the source's exact touch sequence, timing, animation or counter semantics. Later combo tiers remain inferred and the `Matches` HUD meaning remains unresolved.

## Level 2 layout and score-tween pass — 2026-12-03

- The Level 2 shape was changed to a five-column, three-layer 96-tile stack to track the silhouette and tile scale in the 2025 recording. A 390×844 CSS-pixel CDP touch replay measured the local board at 274.59×506.08 CSS px, with 96 tiles and 22 initially free tiles. The source frame at 39.0s is 294×640; its visible board footprint is approximately 267×496 CSS px when scaled to 390 px wide. These bounds are visual estimates, not a pixel-difference score.
- The final local replay cleared three legal pairs in sequence (`3 Bamboo`, `6 Characters`, `South Wind`) and settled at 30, 70 and 120 points, matching the sampled source score checkpoints. The local score-tween screenshot visibly reads 94 beside `Combo 3`, matching the source frame at 42.987408s; at 43.989445s both show 120. This is a close animation checkpoint, not evidence of identical input timing or board data.
- HUD `Matches` is still a confirmed mismatch: local values are 0 at opening, then 2/4/6; the sampled source frames show 2 at 39.0s, 3 at 40.3s, 3 at 41.5s, 2 at 42.5s, and 2 at 43.989s. Its source meaning is unknown, so the local counter was not relabeled to force a visual match. Local face order and the specific pairs tapped also differ from the recording. Screenshots, the CDP replay and per-file hashes are in [pass-04](mobile-review-2026-12-03/pass-04/README.md).
- Current first-party [Google Play media](https://play.google.com/store/apps/details?id=com.nebula.mahjongtile) still could not be fetched as image pixels in this environment; no store screenshot comparison is claimed. Source audio remains a mixed YouTube AAC track with no clean music/SFX stems. The web audio remains an approximation. Overall fidelity is **not passed**: home/settings/daily screens, exact deal and face artwork, source `Matches` behavior, full completion/result flow and audio remain unresolved.

## Level 2 available-pair counter pass — 2026-12-03

- Archived five exact-decoded 294×640 source frames from 39.000–43.989445s with PTS values and PNG SHA-256 hashes in [pass-05](mobile-review-2026-12-03/pass-05/README.md). They show Score/Matches checkpoints `0/2`, `30/3`, `70/3`, `70/2`, and `120/2`.
- The counter's likely meaning is the number of currently available free pairs: it changes with tile exposure rather than increasing as the player clears pairs. This remains an inference, not an official rules statement. Level 2 now calculates that value from free tile faces; Level 1's tutorial path and later modes are unchanged.
- Seed `mahjong-level-2-7417` yields local HUD values `2→3→3→2` over the first three legal clears. At 390×844 / DPR 2, the 96-tile board opens with 22 free tiles; mobile touch scores `30→70→120`, and no runtime errors occur. The source and local face choices differ, and at source 42.486s the score is still 70 while the local trace has already completed the 120-point third clear.
- The third-pair local score tween screenshot at +555 ms reads 95, compared with source 94 at 42.987408s. The local cache v12 passes a fresh offline Level 2 reopen at Matches 2. Replay, screenshots, source frames and hashes are stored in pass-05.
- The source's exact board/deal, raised 3D tile geometry/materials, home/settings/daily/event states, complete win flow, physical Android behavior, and isolated original music/effects remain unverified. Mahjong Blast remains **not passed** at 80–90%.

- Same-size opening-frame diagnostics from 39.000s are 39.3613/255 full-frame RGB MAE, 22.7681 HUD MAE and 66.1925 board MAE; these are error measurements rather than similarity scores. The source and local images plus the full region table are in [`pass-05`](mobile-review-2026-12-03/pass-05/README.md). The board region remains the dominant visual gap.


## Level 2 tile-depth pass — 2026-12-03

- Rechecked the official [HURELAX site](https://www.hurelax.com/) and [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.mahjongtile). HURELAX describes Mahjong Blast as matching tiles and clearing the board; the current listing describes free identical-tile matching, timer-free play, offline support, and progressive levels. The current page reader returned listing copy but no screenshot pixels, so this update was compared to the archived 2025 third-party gameplay frame rather than store media. The listing update date is region/page dependent: a current search result reports Nov 30, while a previous page read showed Dec 1.
- The 39.000s / PTS 1167000/29939 frame is at mobile-review-2026-12-03/pass-06/source-39.000s.png; its PNG hash matches pass-05. Local Level 2 keeps the same board bounds, but a cooler bevel and layered gray-blue shadow improved the board crop raw MAE from 66.1925 to 59.8625 after the local 780×1688 capture was resized to 294×640. Full-frame raw MAE moved from 39.3613 to 36.4683. These are image-error diagnostics, not similarity scores.
- The new Level 2 replay confirms 96 tiles/22 initially free tiles, scores 30→70→120 over three touch-cleared pairs, HUD 2→3→3→2, active v13 cache, and offline reopening. It uses Headless Chrome, not an Android handset. Evidence and limitations are in [pass-06](mobile-review-2026-12-03/pass-06/README.md).
- No clean official music or effect track was found. The third-party AAC remains mixed, and this pass changes no audio. Tile-face artwork, deal, board silhouette, full progression/screens, and original audio remain material gaps; Mahjong Blast stays **not passed** at the 80–90% whole-game goal.


## Level 2 board and tool placement — 2026-12-04

- Rechecked the official [HURELAX site](https://www.hurelax.com/) and current [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.mahjongtile); both identify the game premise, and Play describes timer-free progressive tile matching with offline play. The public reader still did not expose screenshot pixels, so this comparison uses the exact-decoded 2025 third-party video frame at 39.000s / PTS 1167000/29939.
- Measured the local board bounds and source screenshot against each other. Reducing the Level 2 reference tile width to 51 CSS px and centering the board changed the measured board to 264.59×487.36 CSS px at 390×844 / DPR2; the source estimate is about 263×496 CSS px. Rounded-square controls were enlarged and repositioned to match the captured bottom tools.
- Same-size 294×640 diagnostics improved from pass-06 full/board/powerup RGB MAE 36.4683/59.8625/26.9028 to pass-07 33.1541/57.4109/11.2926. Board pixels within max-channel Δ16 are 10.83%; powerup pixels within Δ16 are 80.47%. These are error measurements, not similarity percentages. Source and local tile art and deal remain materially different.
- Headless Chrome 158 touch replay still clears three legal pairs for 30→70→120 and Matches 2→3→3→2 with no runtime errors. A fresh v16 worker activates and creates its cache, but navigator.serviceWorker.controller remained null after reload, so fresh-install offline reopen is not verified.
- Source audio remains a mixed YouTube AAC track with no isolated game music/effects; this pass makes no audio change. See [pass-07](mobile-review-2026-12-03/pass-07/README.md) for screenshots, replay and SHA-256 list. Mahjong Blast remains **not passed** at the 80–90% whole-game goal.
