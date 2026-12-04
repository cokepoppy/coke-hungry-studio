# Tap Tile! reference notes

Research captured 2026-11-30 for this two-day recreation slice. Evidence labels distinguish published rules, directly observed video details, and implementation inferences.

## Sources

- **Official studio site:** [HURELAX / Nebula Studio](https://www.hurelax.com/). The studio lists Tap Tile! among its games. The app-store publisher is Nebula Studio; HURELAX PTE. LTD. is the legal developer/publisher entity.
- **Official Google Play listing:** [Tap Tile!](https://play.google.com/store/apps/details?id=com.nebula.tiles), package `com.nebula.tiles`; title “Tap Tile!”, subtitle “Triple Match, Pure Zen”. The page describes tapping/collecting tiles, making triples, planning taps, clearing the board, and progressing through thousands of levels with changing backgrounds.
- **Official Apple listing:** [Tap Tile!](https://apps.apple.com/us/app/tap-tile/id6762776406), app ID `6762776406`. The listing uses the same triple-match premise and says levels become more challenging. Store metadata observed on 2026-11-30 showed version 1.4.3 dated Nov 27, 2026; the Google Play page showed an update on Nov 26, 2026.
- **Gameplay video:** [Tap Tile! Gameplay Video for Android Mobile](https://www.youtube.com/watch?v=oS9VwToQfDk), uploaded by [Must Have Games — New Android Gameplay](https://www.youtube.com/@musthavegames_androidgameplay), May 10, 2026, 75 seconds. This is a third-party screen capture, not an official trailer. Search did not locate an official Tap Tile! gameplay upload.

## Video audit

The source was downloaded temporarily outside Git at 1280×720, 60 fps, H.264/AAC; the upload is presented as 1920×1080, 60 fps. SHA-256 of the reviewed local video: `0f6ce7d692302c3348d965f624455c6482efd4e255b041cb374f75c84da808fa`. A 1 fps overview covers 0–75 seconds (76 frames). The action window 0–3 seconds was decoded at the source interval (60 frames/sec, 181 frames including both endpoints), cropping the portrait phone display at x=437, y=0, width=406, height=720. Source timestamps use a 15,360 ticks/sec time scale.

| Source time | Observation |
|---|---|
| 0.000 s | The clip begins mid-level, already on Level 3 with two tiles in the tray. The interface has a dark navy seven-cell tray, floating white illustrated tiles, and four lower controls. |
| 0.500–1.483 s | More selected tiles travel from the board toward the tray. Small pauses between input animations are visible in the frame sequence. |
| 1.533–1.667 s | A matching set begins clearing; pale blue and white shards spread from the upper board/tray area. |
| 1.833–2.300 s | The burst continues across the tile field, then settles; the matched tray items are gone and the remaining board is visible again by 2.300 s. |
| 33–36 s | A koala result panel appears with a gold “INSIGHTFUL” ribbon, “You surpassed 96% of players!”, a chest meter, and a green next-level button. The next board is Level 4 with a different icon family. |

Selected cropped-frame PNG SHA-256 values (the complete 181-frame ledger was retained in the temporary audit directory):

- 0.000 s: `8a1a019a1eaa6c346195e23661b956d8de5d67a74f74f891c38140b14d09742c`
- 0.500 s: `2b067769a3664d4af774800fbc7a182491c760bbb704051d9ccd5ac37f9b8e7d`
- 1.000 s: `fce29c8595317b35c1caa70b230bc87c3f3847d1e6a46d5d5ec884e0160218a0`
- 1.500 s: `46cddadac228bbba7d766685ca3429487aaa0698aeaafd9a6ac5164cc4d657a4`
- 1.600 s: `2ee1ca83380254930f570c3ead3125b636e187f8073fa43e69199ac44c9a9ed8`
- 1.833 s: `cc0dd457bfc86a79260c1a70ce36a9110b9f0778ee24a415c18f59a6c19b57e2`
- 2.300 s: `988b826053eeabdc03a480cc7301cd65e840e74c5d2ced6e13dabde3c7e96b99`
- 3.000 s: `e672fba27bb271191abbbf2679230cdbf8232bfbf5c3dfe708b90a55ab8a07e2`

## Rules and interaction evidence

| Rule or screen element | Evidence | Recreation |
|---|---|---|
| Tap tiles into a collection tray and clear identical triples | First-party Google Play and Apple descriptions | Match by tile identity; a third matching tile clears the set automatically. |
| Progress through many levels and varying backgrounds | First-party store descriptions; visible Level 3 to Level 4 transition | The browser recreation has an endless level counter and rotates original icon themes every three levels. |
| Dark tray with seven visible cells | Directly visible throughout the gameplay capture | Seven collection slots. |
| White raised tiles, bright blue sky, harbor/city/water scene | Directly visible in the capture | Original responsive SVG harbor art and raised illustrated tile cards. |
| Undo arrow, hint bulb, shuffle arrows, settings gear | Four bottom icons are directly visible; their exact behavior is not demonstrated in the clip | Interpreted as undo, hint, shuffle, and settings. Each gameplay tool has one use per level. |
| Lose when the tray fills, and retry | Not shown in the capture; common triple-tile rule, also used as a lead in the older local Gemini prototype | Implemented when the seventh tray slot is occupied without an automatic triple clear. |
| No timer | No timer is visible in the audited screens; store copy emphasizes relaxed play but does not specify every mode rule | No timer, matching the visible calm gameplay. |
| Exact progression layouts and unlock/economy systems | Not observable in the short capture or first-party rules text | A small, guaranteed-clear two-layer layout grows by level; monetization, energy, and remote level maps are omitted. |

## Audio study

The separate downloaded audio track is AAC stereo, 44.1 kHz, 74.72 seconds; SHA-256 `ea8eafb69c78166dc593ccfd22da9a8d0afdb26c2f7fc43aeee0ef5012b203c3`. Converting it with macOS `afconvert` to 16-bit PCM yielded 3,295,168 frames per channel, all zero-valued samples. That may indicate a muted capture or a decoder/source issue; it does not establish that the game itself is silent. There is no reliable action-synchronized cue to copy or measure from this recording.

This web version therefore uses original Web Audio synthesis: separate settings for effects and background music, a soft pentatonic loop, a short pickup tick, a three-note match flourish, a lower full-tray cue, and a level-complete phrase. AudioContext starts after user input and suspends when the page is hidden. These are original cues shaped for the observed gentle cartoon pacing, not claimed samples of the game's original recordings.

## Comparison pass — 2026-12-02

The official [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.tiles) was rechecked. It still describes selecting tiles, clearing identical triples, keeping room for upcoming moves, and clearing every tile. The 75-second video remains the only usable gameplay recording in this audit; it is third-party and starts partway through Level 3.

The local implementation was rendered in headless Chrome at 406×720 CSS pixels to match the video crop's 406×720 portrait viewport. A Level 3 capture with two tiles in the tray is saved as [comparison-local-level3-tray-406x720-2026-12-02.png](comparison-local-level3-tray-406x720-2026-12-02.png). Its white raised tiles, seven-cell navy tray, blue harbor scene, header, and four bottom controls follow the written observations. The local tile faces use platform emoji and the harbor, layouts, buttons, and result-card details are original artwork, so this is a composition match rather than an asset-level match. The source frame images themselves are not present in this worktree, so this pass did not run a pixel-difference comparison.

| Observed behavior | Local comparison and change |
|---|---|
| Selected tiles travel from the board to the tray, with short pauses between inputs (0.500–1.483 s). | A tile now flies for 260 ms and further board taps wait until that arrival finishes, so consecutive tiles no longer overlap. |
| A triple begins clearing around 1.533 s; pale blue and white fragments continue through about 2.300 s. | A triple clears from the tray after the final tile arrives. The tray slots shrink away over 520 ms and pale blue/white polygon shards spread from the tray for 720 ms. The full-screen white flash was removed because the frame audit records localized fragments and no screen-wide flash. |
| The tray has seven cells; the video does not show booster behavior or a full-tray loss. | Touch input was exercised at the 406×720 mobile viewport: selecting three exposed matching tiles returned the tray to empty and reduced the visible board from 18 to 15 tiles. Undo, hint, shuffle, and full-tray loss remain inferred. |
| A koala result panel appears at the Level 3 clear, with a gold INSIGHTFUL ribbon, player percentile, chest meter, and green next button. | The existing result panel contains these visible elements, but its vector/emoji rendering and exact spacing have not been frame-compared. |

This pass improves observed tile timing and match placement; it does not establish 80–90% fidelity. Exact icon drawings, board maps, booster effects, loss/retry flow, and source game audio remain open comparison points. The available recording's extracted audio is all-zero PCM, so synthesized audio remains an unverified substitute.

## Artwork and mobile touch recheck — 2026-12-02

The official [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.tiles) and [Apple App Store listing](https://apps.apple.com/us/app/tap-tile/id6762776406) were rechecked for the rules used here: collect tiles, make triples, manage the tray, and clear the board. The only available gameplay capture remains the third-party 75-second [Must Have Games video](https://www.youtube.com/watch?v=oS9VwToQfDk). Its embedded portrait footage begins partway through Level 3; the source-video digest and sampled frame digests above are the frame audit ledger. The full source PNG sequence is not checked into this branch; pass-05 includes five selected 406×720 source crops for direct visual comparison, which still does not establish a whole-game similarity score.

### Change made

For the first tile family (Levels 1–3), all 16 item faces now use hand-drawn local SVG symbols, rendered identically on the board, in the collection tray, and during tile flight. This removes OS-specific emoji glyph variation from the part of the game visible in the audited Level 3 footage. The symbols are newly drawn approximations; they were not extracted from or traced over the source game. Later tile families still use system emoji. The service-worker shell cache was bumped to v3 and now precaches the SVG sprite.

### Captures and interaction check

- **Before:** [comparison-local-level3-tray-406x720-2026-12-02.png](comparison-local-level3-tray-406x720-2026-12-02.png) is the full 406×720 CSS-pixel local Chrome view before this artwork change. It shows two collected tiles and the old platform emoji faces.
- **After:** [comparison-local-level3-vectored-triple-cleared-board-crop-2026-12-02.jpg](comparison-local-level3-vectored-triple-cleared-board-crop-2026-12-02.jpg) is a 305×304-pixel crop from the local Chrome mobile viewport after a match cleared. SHA-256: `996e415bde3bc80f61becef9342733d20d31221928eac7f6cbf6618b313f0e7e`.

![Local Level 3 board after the vector-art update and triple clear](comparison-local-level3-vectored-triple-cleared-board-crop-2026-12-02.jpg)

The browser viewport was set to 406×720 CSS pixels at device scale factor 3 with Chrome touch emulation enabled. At Level 3, three uncovered “Red pepper” tiles were touched at viewport centers `(114.5, 237.4)`, `(350.5, 237.4)`, and `(55.5, 532.4)`. After the 260 ms tile flight and 520 ms match-clear animations had completed, the seven-slot tray was empty and the board contained 45 remaining tile buttons, down from 48. No browser console errors were reported. This verifies the mobile touch path in Chrome emulation, not on a physical handset.

| Comparison point | Evidence and result |
|---|---|
| Level 3 tile faces across devices | The old full-screen capture shows emoji; the new crop shows one consistent local SVG style for all first-family icons. This closes the OS-rendering inconsistency, but not source-art matching. |
| Tap, tray, and triple clear on mobile Chrome | Three touch-emulated taps on exposed matching tiles returned the tray to empty and removed the triple after its animations. |
| Frame and layout match | This earlier pass did not retain source PNG frames. Pass-05 now contains five selected time-aligned source crops and same-size local captures; substantial board-map, harbor, UI, and art differences remain. |
| Other game states and themes | Levels 4 onward still use platform emoji; exact level maps, booster outcomes, the loss/retry screen, and the progression economy are not established by the short recording. |
| Music and effects | The video audio remains all-zero PCM after decoding. Original synthesized cues stay in place; source/game audio fidelity remains unverified. |

This pass is **not 80–90% fidelity**. It improves the Level 1–3 tile art consistency and verifies a matching triple by mobile touch emulation, while the board geometry, scene, UI assets, later icon families, full-level progression, result/failure screens, and audio still lack enough source comparison evidence for that claim.

## Comparison pass — burst and Level 3 result — 2026-12-03

The same third-party [75-second Tap Tile! capture](https://www.youtube.com/watch?v=oS9VwToQfDk) remains the only usable gameplay reference found. The video file SHA-256 is `0f6ce7d692302c3348d965f624455c6482efd4e255b041cb374f75c84da808fa`. The source clip was decoded at 60 fps and the 406×720 portrait gameplay region was inspected frame by frame. The following reference moments are useful for this burst comparison (source frame hashes here are full 1280×720 frames):

| Video time | SHA-256 | Visible comparison point |
|---:|---|---|
| 1.750 s | `c9103c2595b5ae8cb982827f2fd287d019b078a64aaf428b9c04689fa742fc7e` | Burst concentrated near the tray and upper board. |
| 2.000 s | `53533fa83a2b354782579517ab38dcc92eb26c4b74c08218205faeeeb3b780ac` | Bright fragments spread across the upper and central tile field. |
| 2.250 s | `2a0891d71b2d16983d4f980754cd38aabfdc409a105fdae321291ed7b3127bc3` | Fragments have reached the lower board and are settling. |
| 34.000 s | `54f133a91788b23575d998c3f64e765a5ce5595d4670dd770fc1bdc4d217b3be` | Koala, INSIGHTFUL ribbon, 96% result copy, green Level 4 button, and chest progress. The portrait crop hash is `0686b0b2e5780750eb6c84c77d0063a4a605acad6631873c0f01819767843657`. |

The local comparison screenshots are in [pass-03](mobile-review-2026-12-03/pass-03/). They were captured at 406×720 CSS pixels, DPR 1, with Chrome touch emulation. The local burst replay begins with a partial trio in the tray, rather than reproducing the source clip's two different pre-existing tray items; the screenshots are sampled 220, 470, and 720 ms after the third touch. This aligns the visual phase and spatial spread, but is not a fully state-matched replay.

| Local evidence | Comparison and observed difference |
|---|---|
| `tap-tile-burst-fixed-220ms.png` | New burst is still close to the tray, corresponding to the source's early 1.75 s state. The local geometry is more radial and regular. |
| `tap-tile-burst-fixed-470ms.png` | Three delayed waves spread blue-white shards across the central board, corresponding to source's 2.00 s broad coverage. The source has denser, more irregular fragments and brighter screen-space bloom. |
| `tap-tile-burst-fixed-720ms.png` | Later fragments reach the lower board and begin to disappear, corresponding to source's 2.25 s settling phase. The local particles are larger/angular, and their fall paths are more uniform. |
| `tap-tile-level3-result-406x720.png` | After Level 3 clear, the local result elements are positioned near the source's 34 s composition: ribbon y≈217, copy y≈324, button y≈475, chest label y≈601, meter y≈650. Source positions are approximately ribbon 220, copy 338, button 477, label 596, meter 642 (all relative to the 406×720 crop). The layout is closer, but the source koala is 3D art while the local character is a platform emoji; background and other artwork also differ. |

The burst implementation now emits 144 shards in three staggered waves. A full Level 3 Chrome touch replay used 48 actual touch taps to clear all 48 tiles (16 triples), emptied the tray, and opened the Level 4 result screen; the stored screenshot and its SHA are included beside this note. The animation-only replay confirms the local touch event path and burst placement, but its tray setup differs from the source excerpt. No physical Android device was used and frame rate was not profiled.

### Fidelity outcome

This is a **not passed** review against the requested 80–90% target. It improves the observed burst progression and result-screen element placement, and records a complete mobile-emulated level transition. A representative source board-map and tile-art match, original character/result artwork, source-matched harbor and UI, booster and fail/retry flows, and synchronized original audio are still unverified or visibly different. The reference video's extracted AAC decodes to zero-valued PCM (see Audio study above), so its music and sound effects cannot be assessed; local synthesized audio remains an unverified substitute. The screenshots and hash ledger support these specific comparisons only, not a global percentage score.

## Comparison pass — burst-origin, draw order, and clear timing — 2026-12-03

The official [HURELAX site](https://www.hurelax.com/), [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.tiles), and [Apple App Store listing](https://apps.apple.com/us/app/tap-tile/id6762776406) were rechecked. The only usable gameplay footage found remains the third-party [Must Have Games recording](https://www.youtube.com/watch?v=oS9VwToQfDk), whose description identifies `com.nebula.tiles`. Its 1280×720/60 fps source hash and portrait crop are recorded in [pass-04/evidence.json](mobile-review-2026-12-03/pass-04/evidence.json). Three source timestamps (1.75, 2.00, 2.25 s) are recorded with full-frame hashes; source frames are not copied into Git.

### Evidence-driven change

The source at 1.75 s shows shards already covering three matched tray icons. At 2.00 s the matched tiles have cleared and only two unrelated tray items remain; shards fill the upper/central board. At 2.25 s fragments reach the lower board. The previous local burst used 144 regular shards from one tray-center origin. Inspection of the DOM stack also showed its particle layer nested inside the board's lower stacking context, so early fragments were hidden behind the tray.

This pass now emits 240 irregular shards in staggered randomized waves from the three matched tray slots, with a 55 ms wave gap. It places the particle layer above the tray and shortens the match-clear animation from 520 ms to 360 ms. The service-worker shell cache is now v7. The local time-aligned frames and their SHA-256 hashes are in [pass-04/evidence.json](mobile-review-2026-12-03/pass-04/evidence.json); PNGs are in [pass-04](mobile-review-2026-12-03/pass-04/).

### Mobile Chrome check

A 390×844 CSS-pixel Chrome 158 touch-emulation replay at DPR 2 tapped Pear, Letter A, then three Potted plant tiles. At match start the page had 240 particles; after the clear it remained on Level 3 with 43 board buttons plus 2 tray items. The match ended, particles were removed, the modal stayed closed, the v7 service-worker cache controlled the page, and there were no page errors. Screenshots and the exact test result are in `pass-04/`.

### Fidelity outcome and open gaps

This is a localized burst improvement, not an 80–90% whole-game match. The local debris now appears over the same tray items and follows the source's upper-to-lower spread, but it still uses flatter angular polygons with less dense glossy bloom. The source tile drawings, board map, harbor, complete UI, 3D koala result art, booster and fail/retry behavior, and broader progression are still not matched or sufficiently observable. The source video's AAC track decoded to all-zero PCM, so local synthesized music and effects remain unverified.

## Comparison pass — grape tile and source-aligned match replay — 2026-12-04

The official [HURELAX site](https://www.hurelax.com/), [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.tiles), and [Apple App Store listing](https://apps.apple.com/us/app/tap-tile/id6762776406) were reviewed with the same third-party [75-second gameplay capture](https://www.youtube.com/watch?v=oS9VwToQfDk). Pass-05 retains five selected portrait crops and full-frame/source-crop/local PNG digests in [frame-ledger.json](mobile-review-2026-12-04/pass-05/frame-ledger.json). Source PTS use a 15,360 ticks/sec time scale: 1.50 s/23040, 1.75 s/26880, 2.00 s/30720, 2.25 s/34560, and 3.00 s/46080.

The source Level 3 tray visibly holds Grapes ×2 and Letter B ×3 at 1.50 s. The pass added a hand-drawn grape SVG to the first tile family (Levels 1–3), then used touch-enabled Chrome emulation at 406×720 CSS pixels to select that five-tile sequence. The final B starts a match; the settled state has 43 board tiles, two grapes in the tray, no particles, and no open modal. Exact tile ids, touch points, pointer timestamps, animation offsets, screenshots, and hashes are recorded in [pass-05/touch-replay.json](mobile-review-2026-12-04/pass-05/touch-replay.json). A deterministic fixture assigns those types to five exposed tiles; it does not reproduce the source board map. Source touch coordinates and exact input timestamps are not visible in the video, so the local touch trace is evidence of the implemented path only.

The source and local frames make the remaining gap visible: the local board composition, tile art, harbor, full controls/tray skin, and particle gloss/density differ substantially. Source AAC decoded to all-zero PCM in the audio study above, so the local synthesized music and effects remain unverified. Chrome touch was emulated; no physical Android device was used. This is a localized visual/gameplay pass, **not passed for 80–90% whole-game fidelity**. The frame-ledger RGB MAE values are diagnostics between same-size screenshots and do not represent a global similarity percentage.

## Comparison pass — Level 3 source-frame tray and control placement — 2026-12-04

The official [HURELAX/Nebula Studio site](https://www.hurelax.com/), [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.tiles), and [Apple App Store listing](https://apps.apple.com/us/app/tap-tile/id6762776406) identify the game and describe tapping tiles, matching triples, planning moves, and clearing a board. The only usable reference remains the third-party [Must Have Games Android gameplay video](https://www.youtube.com/watch?v=oS9VwToQfDk); its description attributes `id=com.nebula.tiles`. Video SHA-256 is `0f6ce7d692302c3348d965f624455c6482efd4e255b041cb374f75c84da808fa`.

### Source frame and visible board observations

The 1280×720 / 60 fps video is cropped at `(437, 0)` to 406×720. At 1.500 s / PTS 23040 / time scale 15360, source full-frame SHA-256 is `016970ceb68017244c4db25e9e0f72a3bc3b5b4d35dafd94d83bc6826fa23df4`; the portrait crop SHA-256 is `0da455ef37a623627c356c2452bf526644b19a2ede844d745b5145fbce66bf96`. This is a mid-Level-3 state with Grapes ×2 and Letter B ×3 in the tray. The clip does not show the five preceding tap locations or prove this is the opening deal.

Pass 07 annotates 28 readable or partly readable tile faces and their approximate centers in `research/mobile-review-2026-12-04/pass-07/source-sample-visible-faces.json` and `source-sample-visible-face-map.png`. It does not claim a full board inventory, exact hidden tiles, or a recovered cover graph.

### Measured layout adjustment

On the same 406×720 screen, source tray bounds are approximately `(13,64,380,62)` and the four tool centers are approximately `(72,642)`, `(170,642)`, `(270,642)`, `(355,642)`. Source tile faces are about 54 px with roughly 1 px horizontal spacing. The previous local CSS put the tray near y=46 at 55 px high and used 39 px tools centered around x=90,165,241,316 at y≈690. Pass 07 moves the Level 3 tray to `(13,64,380,61)`, sets tool buttons to 72 px near the observed centers, increases the board face to 54.5 px with 1 px spacing, and nudges the board into the source bounds. The mean Euclidean tool-center error from the manual source target decreases from approximately 54.34 px to 0.70 px. Board width error decreases from about 16 px to 0.5 px. The local board bottom still stops about 9.5 px above the visible source tile extent; its regular arrangement remains visibly different. Levels 1–2 are unchanged. Service-worker cache advanced from v9 to v10.

The comparison image `source-local-state-comparison.png` places the source 1.500 s frame beside a local screenshot with the same five tray identities and no active burst. The local screenshot is **state-aligned, not timestamp-aligned**: a deterministic fixture sends five real CDP touch events to selected local tiles, then holds the match long enough to capture the settled tray before clearing. The source input coordinates and exact prior input timings are not visible. The local post-match snapshots retain Grapes ×2, 43 board tiles, and no particles after 1.5 s of settling; this verifies the local touch/clear path, not the original game's unseen input sequence.

Browser: Chrome 158.0.8127.108, Android 14 / Pixel 8 user-agent, touch emulation at 406×720 CSS px and DPR 1. This is not a physical handset check.

At 390×844 CSS px, `document.documentElement.scrollWidth` and `body.scrollWidth` are both 390. The Level 3 tray spans x=13..377 and all four tool rectangles remain inside the viewport (x=34.18..375.11, y=731.84..801). The screenshot and responsive metrics are retained in Pass 07's touch trace.

### Source frame sequence and audio

Pass 07's `touch-replay.json` carries exact source full-frame SHA-256 references for 1.50 s / PTS 23040, 1.75 s / PTS 26880, 2.00 s / PTS 30720, 2.25 s / PTS 34560, and 3.00 s / PTS 46080 (all use time scale 15360). These phases match the visible pre-clear tray, early burst, spread, settling, and post-clear screens. The AAC stream was previously decoded to 3,295,168 PCM frames per channel, all zero-valued; no usable original music/effect cue is available. Local synthesized audio remains unverified.

This remains **not passed** for the 80–90% whole-game target. Remaining gaps include the full layered board/deal, source tile art, harbor scene, exact controls and tray skin, particles, result art, progression/economy, booster and fail/retry outcomes, original audio, and physical Android validation. See [Pass 07 evidence and hashes](mobile-review-2026-12-04/pass-07/README.md).
