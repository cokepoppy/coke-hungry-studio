# Block Blast! reference notes

Research date: 2026-11-30
Implementation branch: codex/block-blast

## Current store listing recheck — 2026-12-02

- The [Apple App Store listing](https://apps.apple.com/us/app/block-blast/id1617391485) now shows version 7.6.7 and describes an 8×8 board, drag-to-place controls, line clears, combos, daily puzzles, and Adventure Mode with progressive levels and jigsaw designs.
- The [Google Play listing](https://play.google.com/store/apps/details?id=com.block.juggle&hl=en_US) confirms 8×8 placement, row/column clears, combo play, and offline Classic-style rounds. Its update date currently reads Sep 10, 2026.
- The official channel remains [@BlockBlastOfficial](https://www.youtube.com/@BlockBlastOfficial). The reviewed first-party gameplay clip is still the 60-second challenge edit; it does not verify the ordinary Classic opening or a complete Adventure route.
- A Dec 2 search also returned several live streams surfaced on the channel page with unrelated creator text in their descriptions. These were not treated as verified HungryStudio footage; the 60-second challenge clip remains the only source whose uploader/video identity was checked for this pass.
- The current official-listing and evidence status is summarized in [FIDELITY_SCORECARD.md](FIDELITY_SCORECARD.md).

## Short-portrait layout check — 2026-12-02

- The official challenge source is 1080×1920 (9:16). Its empty-board outline is approximately x=55, y=495, w=970 px, which scales to x=19.6, y=176.1, w=344.9 at 384×683.
- In the local browser at 384×683 CSS px and DPR 1, the updated Classic board frame measured x=20.55, y=178.55, w=342.91. The header began at y=38, the score glyph at y=100.85, and the bottom tray region at y=544. The board aligns within a few CSS pixels; no same-state pixel difference was computed.
- A prior drag attempt started near the center of a five-cell piece and ended at x=42, y=200. The app rejected it because the pointer-relative anchor placed the piece's start column outside the board. This was an invalid test coordinate, not a valid placement or a demonstrated rules failure. That earlier attempt was at 384×683; a valid Classic touch replay at 390×844 is documented below, while a valid 384×683 drag has not been repeated.
- A different mobile check on the Adventure opening remains documented above in the implementation notes: a 2×3 piece moved to the lower-left increased progress from 0 to 6. That confirms an Adventure placement only; it is not evidence of the short-portrait Classic gesture.

## Classic clear-score calibration — 2026-12-02

- Revisited the verified official challenge clip at [v1fSYaYFghE](https://www.youtube.com/watch?v=v1fSYaYFghE). The retained source/frame ledger identifies the 1080×1920 video and SHA-256; the dense 30 fps source pass is centered on 26.5–28.5 s and 29.5–31.5 s.
- The sampled action sequence shows `Combo 8` at about 30.0 s, a `+90` popup at about 30.3 s, then `Combo 10` at about 30.57 s and `+220` around 30.83 s. The local prior formula (80 points per cleared line plus 10 per combo after the first) could not produce these later clear rewards.
- Updated Classic clear rewards to `10 × lines cleared × current clear streak`. This matches +90 for one line at streak 9 and +220 for two lines at streak 11; those line/streak pairings are an **inference** from popup values and their order, not independently visible board-state counts. Placed-block points remain awarded separately. Adventure scoring is unchanged because the recorded Level 1 event supports its separate +30 line reward.
- The official Apple listing explains that rows/columns earn points and combos but does not publish the formula. Treat this as a closer, clip-calibrated model, not a verified universal rule; platform/version variations and long streaks remain open.

## Seeded Classic clear touch replays — 2026-12-02

- Browser: Chrome 159 mobile emulation by CDP, 390×844 CSS px, DPR 1; not a physical handset. The home screen was opened by touch before entering Classic.
- To reproduce the sampled reward event, a temporary test-only hook seeded row 7 with seven occupied cells, set the clear streak to 8, and left one single-cell block in tray slot 0. The hook was removed after capture and is not part of the committed build.
- Touch sequence: drag from `(73.33, 767.50)` to `(343.86, 582.86)`, completing row 7 column 7. During the 250 ms clear, the display showed `Combo 9` and `+90`; after the animation the score/best score were 91 (1 placement point + 90 clear points), and the used slot was consumed. The row cleared.
- The local screenshots and SHA-256 hashes are in [`local-review-2026-12-02/manifest.json`](local-review-2026-12-02/manifest.json); the input/result data are in [`classic-combo-score-touch.json`](local-review-2026-12-02/classic-combo-score-touch.json). The source/action timestamp reference remains the official challenge clip window at 29.5–31.5 seconds.
- A second seeded touch replay filled the last cell of two rows with a vertical domino at streak 10. The local board showed Combo 11 and `+220` during the clear; after it completed, score/best were 222 (two placement points +220 clear reward). Its screenshot hashes and input/result are recorded in `local-review-2026-12-02/manifest.json` and [`classic-double-combo-score-touch.json`](local-review-2026-12-02/classic-double-combo-score-touch.json).
- This controlled touch replay verifies the web implementation and event timing. It does not prove the source video board state, exact streak/line mapping for +220, ordinary mobile session behavior, or full-screen pixel fidelity. The source PNGs are not committed; the frame ledger has source timestamps/hashes but no retained images for a same-state pixel diff.

## Classic touch replay — 2026-12-02

The Classic round was replayed in Chrome 158 mobile emulation at 390×844 CSS px, DPR 1, with CDP touch events (`touchStart` → `touchMove` → `touchEnd`). The measured outer `#boardFrame` was x=20.86, y=259.86, 348.27×348.27 px; the canvas interior was x=24.86, y=263.86, 340.27×340.27 px. The official 1080×1920 challenge frame's board outline is about x=55, y=495, 970×970 px. Width-scaled to 390 CSS px, its outer width is 350.28 px and x=19.86 px; the local outer frame differs by about 2 px in width and 1 px horizontally. The video and local screenshots are not the same board state, so this is a geometry comparison only; no pixel similarity is claimed. The different viewport aspect ratio also changes the expected vertical placement.

The test dragged the three-cell vertical purple piece from its tray center `(73.33, 740.50)` to the first board cell `(46.13, 285.13)`. The 8×8 board accepted it at row 0, column 0, score changed 0→3, best score changed 0→3, and only that tray slot emptied. A touch tap on the top-right gear opened the settings dialog; its sound and music switches were enabled. This validates one ordinary placement and settings access, not line-clear timing, a full combo sequence, game-over flow, audio fidelity, or physical-device behavior.

Screenshots, measured rectangles, action points, and result fields are recorded in [`local-review-2026-12-02/`](local-review-2026-12-02/manifest.json). The captured screenshots are local web-build evidence; they do not contain or replace the official source frames.

## First-party references

- [Official Block Blast! site](https://www.blockblast.com/) describes drag-and-drop block play, a relaxing puzzle loop, and multiple experiences including classic-style and adventure-driven play.
- [Apple App Store listing](https://apps.apple.com/us/app/block-blast/id1617391485) says to place colored blocks on an 8×8 board, complete rows or columns, plan for multi-line clears and combos, and lists Adventure and daily puzzle features.
- [Google Play listing](https://play.google.com/store/apps/details?id=com.block.juggle&hl=en_US) describes an 8×8 board, drag placement, row/column clears, combos, and daily puzzle goals. The listing displayed version 7.6.6 on 2026-11-30.
- [Official Block Blast! YouTube channel](https://www.youtube.com/@BlockBlastOfficial) is verified and identifies itself as the game's official channel.
- [“Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE) is a 60-second official channel clip. It is useful for the board, blocks, HUD, line-clear animation, and combo feedback. It is a timed challenge edit rather than an ordinary Classic playthrough.

## Video review record

Temporary source copies were used for frame review and are not tracked by Git.

- Video: v1fSYaYFghE, uploaded 2024-09-03, 60 seconds, 1080×1920, 30 fps.
- Video-only MP4 SHA-256: 57d438a879d984f98e038bec6dcda1e32dfa03f3e8d98b12e944336e22b3b045.
- Audio-only M4A SHA-256: e082a79027501f5ec67ee8274ffa4eb7ee16a0138de78dcecc96349412a3da72.
- Decoded 44.1 kHz stereo WAV SHA-256: 8e431e812fc94ec5c50b0de4cc48fa06f3646ce358888d3f18c8ef81fec9097f.
- A 0.5-second review pass extracted 121 frames; dense 30 fps passes cover 26.5–28.5 s and 29.5–31.5 s. Temporary PNGs/contact sheets were not committed; the source hash, important timestamps, and audio windows are retained above.

## Observations

- The board is 8×8, dark navy, and nearly full-screen width in portrait. The playable cells are small raised cubes with rounded/beveled edges and bright cyan, blue, green, orange, yellow, red, and purple fills.
- The visible HUD puts the crown/best score at top-left, settings at top-right, a large changing score above the board, and three pieces in a tray below it.
- This challenge video adds a 60-second timer and a “Challenging the highest score in 60s” banner. Those are treated as challenge-only controls, not part of the Classic screen.
- At about 26.93 s a vertical line-clear beam starts; the affected cells shrink/fade over roughly 0.2–0.3 s. A score increase follows, and “Combo 7” is visible by about 27.53 s.
- In the next sequence, “Combo 8” appears around 30.0 s, a +90 score popup appears around 30.3 s, “Combo 10” around 30.57 s, and +220 Good! around 30.83 s. These are timing observations from one edited challenge clip, not a universal timing contract.
- Store text confirms that rows and columns clear and combos reward planning. It does not publish the complete scoring formula, so exact score multipliers remain unverified. The playable implementation uses 1 point per placed block, 80 per cleared row or column, and 10 bonus points per consecutive clear after the first.

## Audio limits

The clip contains a mixed 44.1 kHz stereo track. Strong RMS windows near 26.71 s, 27.25 s, 28.08 s, 30.24–30.36 s, and 31.07–31.16 s overlap the reviewed action windows, but the promo mix does not isolate game effects from music and edit sound design. The observed loudness alone cannot identify which cue belongs to placement, line clear, or combo.

The web version therefore schedules original short Web Audio cues at the observed action points and provides a quiet original ambient loop. A 44.1 kHz FFT view of the 5–19 s mixed track shows persistent tonal bands near 233, 311, 350, 392, 466, 523, 622, 698, 784, and 932 Hz alongside repeated broadband transients. These bands ground the current loop's D-sharp/F/G/B-flat/C-area pitch palette and light bass accents, but overlapping effects mean this is not a reliable note-by-note transcription. The procedural sounds remain an approximation, and a clean in-game audio source has not yet been found.

## Fidelity pass — 2026-12-01

Compared the mobile build with official source frames at 27.133 s and 29.5–30.5 s. The updated Classic surface uses a flatter royal-blue background, a flat dark 8×8 grid, harder beveled block faces, a pink-purple score glow, and an unboxed piece tray. The 60-second banner and timer remain excluded from Classic because the source recording labels them as a challenge event.

At a 390×844 browser viewport, dragging a four-cell bar onto the board placed it and updated the score to 4. A separate 3×3 placement produced 9 points. These are interaction checks in browser emulation; the exact official score formula, block distribution, Adventure/Daily flows, and isolated source audio remain unverified. See the game README for the current limit.

## Adventure walkthrough audit — 2026-12-01

The official site/store listings establish that Adventure and daily puzzles exist, but the available official video is a 60-second Classic challenge. To observe the Adventure flow, this pass used the **third-party** walkthrough [Block Blast! – Adventure Mode Series Level 1–10](https://www.youtube.com/watch?v=xVpOH2LS8yM) by Nova’s Puzzle Den (uploaded 2026-03-06, 9:12). It is gameplay evidence, not an official source. The upload is 1920×1080 landscape with the portrait game screen in the center.

The video-only MP4 SHA-256 is `d9dc229c8edd709cdc39789532a7177df177bf541cdde271f9a8e6b4a9c50b58`; the AAC audio SHA-256 is `9a22cd7402b12649bda5918e4f85ee9567336fdb92bb3ee38f1387a3b91ba049`. AVFoundation extracted 31 exact-tolerance frames from 0–60 seconds at 2-second intervals (track timescale 11,974). The CSV and source/frame hashes are in [`adventure-video-audit-2026-12-01`](adventure-video-audit-2026-12-01/). Media files and contact sheets are temporary and are not committed.

| Video time | Observed state |
|---:|---|
| 4 s | Home screen with Block Blast logo and Adventure/Classic mode buttons. |
| 6 s | Adventure intro text, a large block silhouette, and a green Level 1 button. |
| 10 s | Level 1 starts on an 8×8 board with eight red cells already placed, a 0→128 progress bar, and a 2×3 block, four-cell bar, and five-cell bar in the tray. |
| 12 s | The first 2×3 placement changes progress from 0 to 6. |
| 20.83–21.60 s | A frame-by-frame recheck shows two adjacent bottom rows clearing, not one. At actual 20.778 s (PTS 248800), both rows are full; at actual 20.812 s (PTS 249200), they have begun clearing. The event lasts about 0.38 s and shows a `30` reward, then `Good!` with three thumbs-up icons; progress animates 20→53. A placed three-cell piece plus one `30` event reward explains the total. This disproves the earlier 30-points-per-line reading for this sampled event; the general Adventure clear rule and other levels remain unknown.
| 34 s | Progress reaches 128 and the game shows a confetti reward with “Unbelievable! Perfect!” |
| 40–42 s | The next level shows a blue-gem target of 6 and gold blocks. The short capture does not fully establish how every gem is collected. |
| 60 s | A “Well Done!” result appears after the second level sequence. |

Additional checkpoints were reviewed from the same third-party upload after the original first-minute pass:

| Video time | Observed state |
|---:|---|
| 4 s | The home screen uses the multicolor Block Blast logo, an Adventure button with a 7-day ribbon, and a Classic button. |
| 75 s | Adventure shows a score-style target of 380 with visible progress at 208. This is a mid-level state, not an opening seed. |
| 120 s | A later board displays three collectible counters: 2 blue diamonds, 1 orange token, and 4 stars. The 8×8 board contains red and gold cells with embedded tokens. |
| 240 s | The multi-token HUD shows counts 2, 1, and 1. This supports decrementing target counters as token cells are cleared, but does not establish every collection rule. |
| 300 s | A later stage shows a red-star counter at 72 and embedded red-star cells. |
| 420 s | A later board shows 2 diamonds, 5 orange tokens, and 2 purple stars over gold blocks. |

The source is edited third-party gameplay, so these timestamps do not establish exact level order or every stage transition. The local four-step route implements the observed score and multi-token objective patterns, but later seed coordinates, reward schedules, and the full level catalog remain inferred.

### Changes made from this evidence

- Added a portrait mode-selection screen and Adventure intro with a level button.
- The first implementation incorrectly used 10×10 and shifted several seed cells. A 30 fps recheck of the 9:12 gameplay capture corrected Level 1 to 8×8 and moved the eight seed cells to their observed coordinates. The opening hand and 128 target were retained.
- The sampled two-row clear changes progress from 20 to 53, shows `30` then `Good!` with three thumbs. The first implementation used a 380 ms row removal and 210 ms progress tween; pass 05 supersedes these timings with separate reward and clear-effect timing based on the 30 fps source frames. This remains one sampled event, not a verified general Adventure reward rule.
- The old 390×844 drag check against the incorrect 10×10 board is invalidated. A fresh Chrome viewport emulation at 390×844 now shows the corrected 8×8 board and observed starting pattern; dragging the 2×3 piece into the lower-left, as in the recording, changes progress 0→6 and removes the used piece. This validates only that opening move, not the full Adventure loop or a similarity percentage. A physical Android handset still needs checking.
- Added the observed level-complete reward. Level 2 now has a six-gem objective and gold blocks as a **playable approximation**; gem positions and the exact collection rule are inferred from sparse frames.
- These checks use browser viewport emulation, not a physical phone. The remaining levels, daily mode, full progress formula, and audio are still unverified. The walkthrough audio is a mixed AAC track, not isolated music/effect stems, so procedural Web Audio remains an approximation and is not counted as a fidelity pass. A separate official challenge clip also has a mixed audio track; it still does not expose clean stems.

### Adventure two-row reward correction and initial timing replay — 2026-12-03

Rechecked the existing third-party walkthrough at 30 fps and compared the source transition against the current mobile build. The downloaded video's SHA-256 matches the previously recorded source hash (`d9dc229c8edd709cdc39789532a7177df177bf541cdde271f9a8e6b4a9c50b58`). Its natural frame size is 1920×1080 and track timescale is 11,974. The source ledger records a full two-row board at requested 20.799994 s / actual 20.778353 s / PTS 248800 (PNG SHA-256 `8b7fe31683e4d7059d6116cf0086bbebb805c95262d5e536d3ccc9f390f03fe2`); at requested 20.833327 s / actual 20.811759 s / PTS 249200 those two rows are clearing (PNG SHA-256 `a242c56588e77354701af60ff3e2bb10ff21896961c3aa70c1e513f33493b8de`). The reward frame at actual 21.179222 s / PTS 253600 shows `30` and `Good!` with three thumbs (PNG SHA-256 `ac140810fd7e442fb14b6784f30ab0c13984b3dba423e10d4d6bf0e31ed09795`). The full source evidence is in [`adventure-video-audit-2026-12-01/clear-transition-30fps`](adventure-video-audit-2026-12-01/clear-transition-30fps/README.md).

The earlier one-row interpretation is incorrect: the pre-clear frame shows both bottom rows filled, and the next sampled frame shows both rows disappearing. The HUD moves 20→53 for a three-cell placement plus a single +30 reward. The local model applies one 30-point reward per Adventure clear action for this sampled path; it no longer multiplies that reward by the number of cleared rows. This first replay used a 210 ms progress tween and 380 ms clear; pass 05 supersedes those timings with source-anchored phases and a 600 ms effect tail. The footage does not establish rewards for other Adventure stages or larger multi-line clears.

The first touch replay used Chrome 158 Android mobile/touch emulation at 390×844 CSS px, DPR 1. A temporary seed set progress to 20 and prepared the two bottom rows so a CDP touch drag completed both. Its `+120/+240/+380 ms` samples remain in [`adventure-double-line-touch-cdp.json`](local-review-2026-12-03/adventure-double-line-touch-cdp.json) as history; pass 05 is the current source-timed replay and has separate screenshot hashes and state in [`pass-05`](local-review-2026-12-03/pass-05/REVIEW.md).

The walkthrough's audio remains a mixed AAC track rather than isolated game music/effect stems. This pass leaves synthesized audio unchanged and does not count it as source-matched.

### Frame review method

On macOS, extract exact sampled frames with the reusable [`tools/extract_video_window.swift`](../../tools/extract_video_window.swift). Use a coarse step (for example 0.5–2 seconds) to map screens, then a dense step (1/30 or 1/60 second) around a move, clear, win, or sound cue. The extractor records requested/actual times, source PTS, and SHA-256 for the source and every PNG. Write a short action ledger beside the frames: source time, input, board change, HUD change, animation start/end, and audio transient. Treat an edited promo as evidence of only the screens and events it actually shows.

## Classic frame-calibration pass — 2026-12-01

Rechecked exact frames from the official 60-second challenge video `v1fSYaYFghE` at 27.133 s, 29.500 s, 30.267 s, and 37.000 s. The extracted frames are in `/tmp/block-blast-research/detail-clear/`, `/tmp/block-blast-research/detail-combo/`, and `/tmp/block-blast-research/overview/`; their source hash is recorded above. The edit overlays a timer and neon banner, so those elements remain classified as challenge-only. The common game layer shows a flat blue backdrop, a dark 8×8 board, square beveled blocks, a gold crown and score at upper left, a gear at upper right, and three loose pieces below the board. A pink heart-shaped score flare appears around score updates in the sampled frames.

Pixel samples from the compressed 37.000 s frame (`overview/frame-00074-req-037.000000-pts-568320.png`) were taken from unobscured block centers: yellow `(233,175,52)`, green `(56,171,60)`, orange `(228,106,32)`, and red `(203,47,46)`. A blue center sample from the 29.500 s frame was `(66,90,222)`. The backdrop at `(15,150)` was `(49,67,124)`; a clear interior board sample at `(350,925)` in the 29.500 s frame was approximately `(29,34,62)`. These single-frame samples were used to pull the local palette and surfaces toward the reference; compression and glow mean they are not exact source texture values.

At 390×844 CSS pixels before this pass, the Classic board measured 358×358 at x=16, crown 23×23, and score text 39 px. The source board spans about 89.3% of the 1080 px frame width. The updated layout targets that board ratio, brings the top controls and score down to the reference's portrait placement, enlarges the crown, and raises the loose-piece size by giving the tray more vertical room. Classic and Adventure now use hard square bevels; Classic uses the measured palette, while Adventure retains its separately inferred red/gold colors. Score updates now add a short pink heart flare, matching the transient in the reviewed frames.

After the update, the 390×844 browser viewport reports a 348.27×348.27 board at x=20.87, a 32×32 crown at y=45, a 42 px score at y=125, and a 117 px tray beginning at y=709. Dragging a four-cell green zigzag into the upper-left produces a score of 4; reading the rendered center pixel returns `(56,171,60)`, matching the sampled unobscured green center in the 37.000 s source frame. These measurements verify the CSS target and one rendered color/move; they do not validate the full score curve, clear effect, random hand, or audio.

The 30 fps source recheck also caught a larger combo treatment than the old small score pill: `Combo 7` is over the lower board at 27.533 s, `Combo 8` at 30.000 s, and `Combo 10` at 30.567 s; at 30.800 s a `+220 Good!` popup is visible while Combo 10 remains. In the newly retained source frames, `Combo 7` first appears at 27.500 s at roughly 47% of board width, expands to about 79% at 27.533 s, and settles near 64% at 27.567 s. Its approximate center shifts from x=55% to 60% as the yellow numeral grows, then settles near 58%; y stays near 70%. Pass 07 moves the local anchor to x=55%/y=70% and shortens the pop animation from 420 to 80 ms. A seeded touch replay samples a similar compact/expanded/settled width range, though the exact source animation onset and independent numeral scaling remain open. The score has a broad pink heart flare behind it during score updates (large at 26.900 s, smaller by 27.200 s, then outlined at 27.533 s). The Classic combo text retains its mobile font size, white fill, blue outline, and yellow numeral. The score heart uses a smooth fill shape followed by a delayed pair of expanding outline rings; the fill height is 15vh and the fill/ring animations last 420/660 ms, with the rings delayed 120 ms to follow the sampled sequence. The visible popup values and intervening score values do not identify the full scoring formula, so the formula remains unverified.

The same source frames show a clear beam spanning each cleared column: a brief green-tinted beam is visible during the 27.200 s sequence, and two orange/gold beams are visible at 30.567 s while the cleared cells fade. Classic now draws a soft tinted band with a narrow white core along each cleared row or column, using the placed piece's palette as its tint; Adventure retains its separate red flash. The palette-to-beam link is an inference from two mixed frames, and the exact beam timing and brightness remain approximate. The earlier generic blue board-edge glow was removed from Classic because it was not visible in those frames.

In a temporary local visual fixture, six cells were seeded in a column and a green vertical domino completed it. The running Classic clear showed the green/white column beam, `Combo 2`, and `+90`; the fixture code was removed before reloading the production build. The 390×844 production page then accepted a pointer drag of a four-cell cyan zigzag into the upper-left, changed the score from 0 to 4, and removed that tray piece. These checks exercise one observed clear effect and one ordinary move, not a complete scoring curve or a similarity percentage. No physical Android device was used.

The final v21 mobile build also accepted two ordinary Classic drags in sequence (0→3, then 3→7). Browser screenshots showed the solid heart flare on the first score update and the expanding outline rings on the next captured update; the saved best score remained 9. This validates the two visual phases during play, not an exact millisecond match to the source clip.

This is a scoped Classic visual calibration, not an 80–90% pass. The source remains an edited challenge clip, and exact normal Classic opening screens, block RNG weighting, scoring, and isolated audio are still not established. A physical Android Chrome comparison and full interaction/animation/audio pass are still required before assigning a similarity percentage.

## Adventure menu and opening tray calibration — 2026-12-02

First-party sources remain the [official Block Blast site](https://www.blockblast.com/), [Apple App Store listing](https://apps.apple.com/us/app/block-blast/id1617391485), [Google Play listing](https://play.google.com/store/apps/details?id=com.block.juggle&hl=en_US), and [official YouTube channel](https://www.youtube.com/@BlockBlastOfficial). The official channel clip reviewed for Classic is a challenge edit and does not show an Adventure route. The Adventure menu and level evidence below comes from the explicitly third-party [Nova's Puzzle Den walkthrough](https://www.youtube.com/watch?v=xVpOH2LS8yM), uploaded 2026-03-06; it is gameplay evidence, not a first-party fidelity source.

The Adventure source is video `xVpOH2LS8yM`, 1920×1080, 9:12. The local MP4 SHA-256 is `d9dc229c8edd709cdc39789532a7177df177bf541cdde271f9a8e6b4a9c50b58`; the walkthrough AAC SHA-256 is `9a22cd7402b12649bda5918e4f85ee9567336fdb92bb3ee38f1387a3b91ba049`. The MP4/audio remain outside Git. The tracked coarse audit manifest gives actual decode times, source PTS, and PNG hashes; the dense clear manifest covers 20.200–21.600 s in 1/30 s steps.

| Requested time | Actual time / PTS | Source state | Source-frame PNG SHA-256 |
|---:|---:|---|---|
| 4.000 s | 3.975279 s / 47,600 | Home menu with logo, Adventure and Classic buttons | `832110fecfd00ebd919d8ab40ef90835caf665db98405b34eb2c43e66a3c155c` |
| 6.000 s | 5.979622 s / 71,600 | Adventure intro, trophy copy, 11-column × 14-row tiled silhouette, Level 1 button | `e66d609c3f75a7743b96f466bab86d58dfdc37ccf2786a1b5f768ebf4bf2dd3d` |
| 10.000 s | 9.988308 s / 119,600 | Level 1: 8×8 board, eight red seed cells, progress 0/128, opening 2×3 / 4-bar / 5-bar hand | `c2c5911fb61c609df297eba6dc7ee4cf08dee3aed28b63479cafe573edaf2928` |
| 12.000 s | 11.992651 s / 143,600 | First 2×3 placement; progress reads 6 and the used piece is removed | `2d2a3cc4725af5a66e25d2b714e41b0494b33fd4fead31ed533d2c0685a117f9` |
| 20.799994 s | 20.778353 s / 248,800 | Both bottom rows are full immediately before the clear | `8b7fe31683e4d7059d6116cf0086bbebb805c95262d5e536d3ccc9f390f03fe2` |
| 20.833327 s | 20.811759 s / 249,200 | Both rows are clearing; progress still reads 20 | `a242c56588e77354701af60ff3e2bb10ff21896961c3aa70c1e513f33493b8de` |
| 20.999992 s | 20.978787 s / 251,200 | Dense clear-transition sample: red flash and dissolving blocks | `f04769823b45d4a0300b4f5d0ab2a986a10bf2c8e5ab50b98dfdddabe7dcb1e7` |
| 21.199990 s | 21.179222 s / 253,600 | `30`, `Good!`, thumbs-up reward visible | `ac140810fd7e442fb14b6784f30ab0c13984b3dba423e10d4d6bf0e31ed09795` |
| 34.000 s | 33.973609 s / 406,800 | Level 1 reaches 128 and shows “Unbelievable! Perfect!” | `94d39308f2df6b84846bb4638fac0c7dc44465e85843738f93ad7c2b00ee5446` |
| 60.000 s | 59.996659 s / 718,400 | “Well Done!” result after the next level segment | `7d68ddb432e345032304ec854bcef97eae5b2c5bdf5bbd46924697f8a82cc906` |

### Local mobile comparison

The walkthrough’s central game view is about 810 px wide (x≈555–1365 in its 1920×1080 upload). At a 390×844 CSS viewport, scaling this view by 390/810 gives an Adventure board width of about 262 px. The local Chrome mobile emulation measured 261.3 px (outer frame x=64.34 px), within about 1.2 px of that width target. The opening 2×3 tray piece was previously drawn at up to 25 px per cell and spread across three full-width slots. The first source frame shows tray tiles at about 14 px after the same width scaling. The tray now uses a 14 px cap and a centered 66vw layout; the measured first preview is 30×46 px at x=94.19 px, versus roughly 29×43 px and x≈95 px in the scaled source. The three tray centers now match the source’s tighter central group.

The intro silhouette was previously rendered as Unicode square text with incorrect row lengths and cell gaps. Its current static 11-column row map reproduces the 14-row outline and cutouts visible at 5.98 s; at 390 px viewport width it renders 269 px wide, matching the source’s approximately 559 px silhouette scaled by 390/810. Its vertical gaps are redistributed for the taller 390×844 phone viewport, so that full-screen intro is not a direct pixel diff against the shorter 810×1025 recorded app view.

A manual Chrome touch-emulation replay started on the opening 2×3 piece’s upper-left cell and placed it at board row 5, column 0. The local progress changed 0→6, the seeded board gained the same six red cells shown at 11.99 s, and the tray removed the used piece. This is one exact opening interaction check, not a full-level verification. At the time of pass 04, the 20.2–21.6 s source clear had not yet been replayed locally; pass 05 below adds one source-derived clear-state replay.

Locally rendered 390×844 PNGs and their hashes are in [`local-review-2026-12-02`](local-review-2026-12-02/manifest.json). No reference-video images or captured audio are committed. This pass improves Adventure intro/board/tray matching but does not establish 80–90% whole-game fidelity; remaining gaps include the route beyond the sampled interactions, full Classic/Adventure state comparison, score formula, audio, and physical Android Chrome.

## Adventure double-row clear timing pass — 2026-12-03

The official [Google Play listing](https://play.google.com/store/apps/details?id=com.block.juggle) identifies HungryStudio and describes the 8×8 board, clearing rows and columns, and combos. The official [Block Blast about page](https://www.blockblast.com/about-us) describes the drag-match-clear puzzle model. The available frame-by-frame Adventure reward evidence below is from a third-party walkthrough, not a developer capture; the official pages do not verify that event's reward formula or timings.

The third-party Adventure walkthrough’s dense frame ledger gives these source moments after the first visible clear sparkles: at 0 ms the two rows remain visible and progress remains 20; at 167 ms progress is 53 with the `30` reward and thumbs over red bands; at 367 ms `Good!` appears while the bands remain; by 601 ms the rows are empty and a new piece is being dragged. The source timestamps, PTS, and PNG hashes are in [`clear-transition-30fps`](adventure-video-audit-2026-12-01/clear-transition-30fps/README.md).

The local renderer now uses dark-red row/column bands with square fragments; cleared block sprites fade within 34 ms while the effects continue through a 600 ms transition. The progress/`30` reward transition is timed at 160 ms and `Good!` at 360 ms, with two pink starbursts added to the completed reward. The touch replay on 390×844 Android Chrome emulation reached progress 53/`30` at 170.5 ms, `Good!` at 370.1 ms, and had completed the clear by the 611.6 ms screenshot. It logged pointer events with `pointerType: touch` and no runtime errors. A board-only source crop at `(687,244,546,546)`, resized to the local 261 px board, matched 61.5% of pixels within a max-channel tolerance of 32; mean absolute RGB error was 16.75/channel. This approximate metric is below 80% and does not rate the full screen. The Adventure background sample moved from `(58,83,141)` to `(46,67,123)`, close to the source sample `(46,66,125)`; an empty cell sample is `(32,38,75)` in both. Local screenshots, hashes, exact state, and the test fixture method are in [`pass-05`](local-review-2026-12-03/pass-05/REVIEW.md).

The fixture is a source-derived Level 1 board snapshot; it is not a complete route replay. The matching evidence is limited to this two-row clear. No whole-screen pixel score, original audio comparison, physical Android handset check, or full progression comparison was completed. Block Blast remains **not passed** for 80–90% overall fidelity.

## Classic two-column clear timing pass — 2026-12-03

Rechecked the official [“Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE) clip frame by frame around a Classic two-column clear. The original 1080×1920 video SHA-256 remains `57d438a879d984f98e038bec6dcda1e32dfa03f3e8d98b12e944336e22b3b045`. Frame inspection used a temporary 608×1080 HLS rendition with SHA-256 `796ff0495e4489e6a70482a1bec425e1c5691d095782b1d4cd7dd140ce62adc5`; extracted PNGs and the video are not committed. The full source-time, PTS, timescale, and frame-hash ledger is [`source-frames.csv`](local-review-2026-12-03/pass-06/source-frames.csv); source metadata and limitations are in [`source-manifest.json`](local-review-2026-12-03/pass-06/source-manifest.json).

At 26.833333 s / PTS 412160 the visible board still has the two central yellow columns and score 451. At 26.866667 s / PTS 412672, those columns are gone and score is 454, with no visible beam. At 26.900000 s / PTS 413184, score is 456 and two thin amber beams appear. The gold columns expand with square fragments; they remain visible at 27.166667 s / PTS 417280 and are gone by 27.200000 s / PTS 417792. All source frames are on a 15360-timescale track at 30 fps. The game banner obscures part of the source board, so these observations describe only this timed challenge clear.

The original and updated local renderers were replayed with the same source-derived board fixture and CDP touch placement at 390×844 CSS px. The fixture uses a three-cell corner to complete the final three cells of both columns; that exact source piece is inferred from the +3 score change and obscured board area. The local renderer now removes cleared blocks immediately, delays the gold beam, broadens the beam across each column, and fades it by 333 ms. Sampled local offsets land within about 16 ms of their requested times. The board crops are normalized to 540×540 and composite the board and particle canvases; this is effect timing evidence, not a full-screen, same-state pixel comparison. Pointer events, actual sample offsets, screenshots, and SHA-256 values are in [`pass-06`](local-review-2026-12-03/pass-06/REVIEW.md).

This pass improves one observed Classic clear only. The source does not reveal its prior touch, and one event cannot establish all clear types, score rules, ordinary Classic presentation, audio, or whole-game similarity. The overall fidelity status remains **not passed** for 80–90%.

## Classic combo-callout and score-overlap review — 2026-12-04

The [official site](https://www.blockblast.com/) describes drag-and-drop mobile play, and the [Apple listing](https://apps.apple.com/us/app/block-blast/id1617391485) describes its 8×8 board, row/column clears, points and combos. The reviewed first-party video is the official channel's [“Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE); its challenge banner and timer are promotional UI, not the ordinary Classic screen.

Pass 07 retained the decoded source images for 26.833333–27.566667 s. The ledger has one 30 fps row per frame with source time, PTS, 15360 timescale, PNG SHA-256 and observed score: [`source-frames.csv`](local-review-2026-12-04/pass-07/source-frames.csv). The source video and review-copy hashes are in [`source-manifest.json`](local-review-2026-12-04/pass-07/source-manifest.json). At 27.500000 s / PTS 422400, the visible `Combo 7` text center is about 55% across and 70% down the board. The local CSS anchor was 50%/75%, so pass 07 moves it to 55%/70%; local before/after mobile touch captures are in [`REVIEW.md`](local-review-2026-12-04/pass-07/REVIEW.md).

The expanded source window also changes the prior scoring interpretation. Score remains 456 through 27.166667 s, reads 471 at 27.200000 s as a green piece begins moving, then rises during that subsequent action to 600 at 27.500000 s. Thus the 594 local single-clear total and the earlier 456 source frame are not a like-for-like comparison; source score formula and reward timing remain **unverified**. The official scorecard was corrected accordingly and still marks overall 80–90% fidelity **not passed**. The challenge audio remains mixed, and no clean original music/effect stems were available to calibrate in this pass.

## Classic Combo 7 center trajectory pass — 2026-12-04

The [official site](https://www.blockblast.com/) presents Block Blast as a mobile app; the current [Apple listing](https://apps.apple.com/us/app/block-blast/id1617391485) and [Google Play listing](https://play.google.com/store/apps/details?id=com.block.juggle&hl=en_US) describe its 8×8 placement, line clears and combos. The reviewed gameplay is the official channel's [60-second challenge edit](https://www.youtube.com/watch?v=v1fSYaYFghE), not a full Classic run. A separate site at blockblast.co offers a browser puzzle but identifies itself as an unofficial fan version, so it was excluded as a source.

In official source frames 37–39, at 27.500000/27.533333/27.566667 s (PTS 422400/422912/423424 on a 15360 timescale), the Combo 7 width is approximately 47%/79%/64% of the board, while its center is approximately 55%/60%/58% across. The local pass-07 animation already matched the width trajectory reasonably closely but held the center at 55%. Pass 08 adds CSS horizontal anchor keyframes of 55%→60%→58%; the size curve remains 1×→1.6×→1.32× over 80 ms.

The same-seed 390×844 Chrome 158 touch replay before/after records pointerType touch, a placement at row 0/column 2, the two-column clear, score 451→594, and zero runtime errors. The replay harness pauses/seeks only the cosmetic Combo CSS animation at 0/33/67 ms for deterministic screenshots. Before/after widths at these phases are 49.1%/78.2%/65.2% in both builds; local centers change from 55.1%/55.1%/55.1% to 55.1%/60.1%/58.2%, close to source centers. The source is an edited video with a banner obscuring the board, and the test uses an inferred local fixture, so the result is a callout-geometry comparison only. See [pass 08](local-review-2026-12-04/pass-08/REVIEW.md) for screenshots, event traces, source frame links, hashes and remaining limits.

The source challenge audio remains a mixed promo and does not expose clean music/effect stems. No audio code changed, and overall Block Blast remains **not passed** at 80–90% whole-game fidelity.

## Classic Combo 7 independent numeral scale pass — 2026-12-04

Official frames 37–39 in [`pass-07/source-frames/`](local-review-2026-12-04/pass-07/source-frames/) show the yellow `7` scaling separately from the `Combo` word during the same 80 ms callout. The wider callout trajectory remains the Pass 08 curve: approximate source width/center pairs are 47%/55%, 79%/60%, and 64%/58% at 27.500/27.533/27.567 s. Pass 09 adds the number's `.55→1.6→1.4` scale at 0/33/67 ms and anchors its expansion at the right edge so the number stays inside the board.

Chrome 158 Android 14 / Pixel 8 user-agent emulation at 390×844 CSS px / DPR1 measures combined callout widths of 49.11%/78.19%/65.20% and centers of 55.09%/60.12%/58.19%. The local number alone measures 3.74%/17.27%/12.69% of board width, with centers 77.77%/90.58%/84.45%. These are CSS bounding boxes, not a pixel match to the source number: the challenge overlay obscures the board and no clean source-only yellow-number mask was archived.

The test-only seeded board and CDP touch still place a piece at row 0/column 2 and clear two columns. The 0 ms local board/effect crop matches Pass 08; later sample hashes differ as CDP reached 46.9/69.7 ms here versus 37.2/68.5 ms in Pass 08. The clear remains 333 ms, the inferred fixture ends at score 594, and runtime/console errors are zero. The promo audio is mixed and not evaluated. See [Pass 09](local-review-2026-12-04/pass-09/REVIEW.md) for screenshots, metrics, hashes, replay script, and limits. This remains one transient callout check; Block Blast is **not passed** at 80–90% whole-game fidelity.
