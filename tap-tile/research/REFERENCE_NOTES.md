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
