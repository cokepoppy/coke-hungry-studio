# Block Blast Lite reference notes

Research date: 2026-12-02
Implementation branch: codex/block-blast-lite

## First-party references

- [Hungry Studio official site](https://www.hungrystudio.com/home) identifies Block Blast as a studio game.
- [Block Blast Lite Google Play listing](https://play.google.com/store/apps/details?id=com.blockblast.lite&hl=en_US) calls Lite the official lightweight version and describes the same 8×8 board, drag-and-drop placement, row/column clears, combos, offline play, and high-score loop. The listing displayed a Nov 20, 2026 update on the research date.
- [Official Block Blast! YouTube channel](https://www.youtube.com/@BlockBlastOfficial) is the first-party video source. No Lite-specific gameplay upload was found during this research pass.
- [“Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE) is a 60-second official Block Blast clip used for shared gameplay behavior and animation timing. It is a timed challenge edit rather than an ordinary Classic playthrough.
- Official developer replies on the Lite listing (Nov 20 and Nov 23, 2026) say a Beta control in the top-right opens a custom photo option. This supports adding a photo-based block skin; exact interaction and presentation are not visible in the cited footage.

## Official Lite listing recheck — 2026-12-01

- The [official Google Play listing](https://play.google.com/store/apps/details?gl=us&hl=en&id=com.blockblast.lite) calls Lite the smaller, faster official version and says it keeps the 8×8 board, drag/drop, row/column clears, combos, high scores, offline play, satisfying effects, and instant feedback. It also includes six screenshot images in the listing; the page's image links were available as references, but the browser image viewer could not render them for a same-size visual comparison.
- The official listing displays an update date of Nov 20, 2026. HungryStudio replies dated Nov 20, Nov 23, and Nov 25 say to tap Beta in the top-right and choose a favorite photo for the custom block/board image feature. The current recreation has a Beta control and local-photo picker. A local SVG fixture successfully changed block faces, and “Use original blocks” restored the original palette.
- A focused YouTube search did not surface a Lite-specific first-party gameplay upload. The official Block Blast challenge clip is shared evidence only for the classic loop and effects, and its soundtrack is mixed; do not treat it as Lite-specific audio or as clean source material.
- App Store search returned a similarly named Lite app by an unrelated developer; it is excluded from this audit. HungryStudio's official Lite store listing is the source of record.

## Mobile interaction check — 2026-12-01

At a 390×844 Chrome mobile viewport, the local build showed the 8×8 board. A five-cell placement changed current and best score from 0 to 5 in the earlier interaction check. On the updated build, a four-cell T placement changed current score from 0 to 4, and a three-cell corner placement changed it from 0 to 3; each consumed the selected tray piece. The Beta modal previously accepted a local test image, applied it to the block faces, and restored the original blocks when removed. This does not verify line-clears, game-over, or a full session, and it is not a pixel-similarity score. Physical Android Chrome remains untested.

## Shared cell-rendering calibration — 2026-12-01

- The official timed challenge footage at 27.0667 s (1080×1920 source frame, from the temporary research copy) shows square block cells with a broad bright top bevel, a lighter left bevel, a saturated flat front, and dark right/bottom bevels. The recreation's board cubes now use a faceted angular outline and corresponding light/dark bevels instead of the previous rounded gradient tile.
- The canvas bevel is set to about 10.5% of a cell edge. This was visually compared with the source-frame crop in `/tmp/block-blast-research/source-cube-crop.png`; it is a hand-calibrated shape, not a measured whole-screen similarity score.
- The official observed line-clear transition lasts roughly 0.20–0.27 s; the recreation's clear phase is 250 ms. This is timing from one shared challenge event, not proof that every Lite mode uses the identical effect.
- No Lite-specific screenshot or video was available for a same-state comparison. This patch does not close the exact scoring/spawn rules, line-clear/game-over full-loop, physical-device interaction, or clean source-audio gaps. Fidelity status remains **not passed**.

## Shared gameplay video review record

Temporary source copies are in /tmp/block-blast-research/ and are not tracked by Git.

- Video: v1fSYaYFghE, uploaded 2024-09-03, 60 seconds, 1080×1920, 30 fps.
- Video-only MP4 SHA-256: 57d438a879d984f98e038bec6dcda1e32dfa03f3e8d98b12e944336e22b3b045.
- Audio-only M4A SHA-256: e082a79027501f5ec67ee8274ffa4eb7ee16a0138de78dcecc96349412a3da72.
- Decoded 44.1 kHz stereo WAV SHA-256: 8e431e812fc94ec5c50b0de4cc48fa06f3646ce358888d3f18c8ef81fec9097f.
- A 0.5-second review pass extracted 121 frames. Its manifest and contact sheets remain in the temporary research folder.
- Dense 30 fps passes cover 26.5–28.5 s and 29.5–31.5 s. The PNG hashes, actual media times, and PTS are in each temporary manifest.json.

## Frame-by-frame clear effect notes — 2026-12-01

- At 26.900 s the challenge footage shows a pink heart bloom behind the score; by 26.933 s the clear transition is visible as two bright gold vertical beams through the affected columns. Small square sparks move along the beams while the affected blocks contract/fade.
- The beams and sparks remain visible through about 27.100 s and have mostly dissipated by 27.167 s. The clearing animation is therefore roughly 0.2–0.27 s in this clip. This is one recorded event, not a universal timing measurement.
- The white “Combo 7” feedback is prominent directly under the score. The score counts upward across adjacent frames (451 → 454 → 456) around the piece placement; the promo banner covers part of the gameplay UI, so it does not establish the exact score formula.
- The Lite recreation uses a short score count-up, a pink score-heart flare with delayed rings, a large lower-board combo overlay, and column/row clear beams. These are visual matches to the shared challenge clip; they are not evidence that Lite has been compared frame-for-frame to an installed Lite build.
- The latest visual pass moves the combo overlay into the lower part of the board and separates the white italic “Combo” label from the yellow, blue-outlined count, matching the source-frame treatment. The clear beam now uses the newly placed piece's palette and a narrow white core; the greenish beam around 27.1 s and orange/gold beams around 30.6 s support this color mapping as an inference from the shared clip. Score updates now include the pink heart flare followed by the delayed outline rings visible around 26.9 s. No Lite-specific capture confirms these shared effects in the Lite app.
- The clip is edited, has a 60-second challenge banner/timer, and its audio mixes music with effects. Exact Lite screen layout, scoring, original music/effects, and game-over behavior remain unverified.

## Lite listing and shared gameplay observations

- The board is 8×8, dark navy, and nearly full-screen width in portrait. The playable cells are small raised cubes with rounded/beveled edges and bright cyan, blue, green, orange, yellow, red, and purple fills.
- The visible HUD puts the crown/best score at top-left, settings at top-right, a large changing score above the board, and three pieces in a tray below it.
- The Lite listing says the same full gameplay is kept while reducing app size and optimizing startup/performance. It does not specify different board rules or a separate progression mode.
- This challenge video adds a 60-second timer and a “Challenging the highest score in 60s” banner. Those are treated as challenge-only controls, not part of the Classic screen.
- At about 26.93 s vertical gold line-clear beams with square sparks start; the affected cells shrink/fade over roughly 0.2–0.3 s. A score increase follows, and “Combo 7” is visible during the clear sequence.
- In the next sequence, “Combo 8” appears around 30.0 s, a +90 score popup appears around 30.3 s, “Combo 10” around 30.57 s, and +220 Good! around 30.83 s. These are timing observations from one edited challenge clip, not a universal timing contract.
- Store text confirms that rows and columns clear and combos reward planning. It does not publish the complete scoring formula. Before the later calibration below, the web build used 1 point per placed block, 80 per cleared row or column, and 10 bonus points per consecutive clear after the first.

## Audio limits

The clip contains a mixed 44.1 kHz stereo track. Strong RMS windows near 26.71 s, 27.25 s, 28.08 s, 30.24–30.36 s, and 31.07–31.16 s overlap the reviewed action windows, but the promo mix does not isolate game effects from music and edit sound design. The observed loudness alone cannot identify which cue belongs to placement, line clear, or combo.

The web version schedules original short Web Audio cues and a quiet ambient loop. They are approximations only; the mixed promo track cannot establish the original music or effect timbre. A clean in-game audio source has not yet been found. Spectrum inspection of the mixed source revealed strong recurring tonal bands near 233, 311, 350, 392, 466, 523, 622, 698, 784, and 932 Hz. The Lite melody now uses a subset of these observed bands with a quiet bass accent, borrowed from the sibling Block Blast recreation; this is frequency-informed sound design, not a transcription or confirmation of Lite's soundtrack.

## Shared source fidelity pass — 2026-12-01

- The combo readout is now a large white italic “Combo” with a yellow count and blue stroke, placed over the board at roughly 75% of board height. The source clip shows this treatment between 26.9 and 30.8 s. The earlier small readout below the score did not match the observed placement or typography.
- The clear beam follows the palette of the just-placed piece, with a narrow white core and a colored outer band. The 27.1 s greenish beam and 30.6 s orange/gold beam support that as an inference from the shared clip; exact per-mode Lite behavior remains unconfirmed.
- Score updates use a pink heart flare plus a delayed outline pulse based on the recorded score-heart sequence around 26.9 s.
- The changed visual assets are in the Lite service-worker shell cache so offline installs receive them after the new worker activates.

## Board surface and mobile touch review — 2026-12-02

- Rechecked the [official Google Play listing](https://play.google.com/store/apps/details?gl=us&hl=en&id=com.blockblast.lite) on 2026-12-02. The page describes the 8×8 drag-and-drop, row/column clear and combo loop, lists 18 screenshots, and shows an update date of Dec 1, 2026. The screenshot links are present on the page, but their image contents were not available for same-state visual inspection in this review.
- The best first-party gameplay visual source remains the official channel's shared challenge clip, [“Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE). It is a challenge edit, not a Lite capture. Its temporary source copy is outside Git at `/tmp/block-blast-research/blockblast-official-1080p.mp4`, SHA-256 `57d438a879d984f98e038bec6dcda1e32dfa03f3e8d98b12e944336e22b3b045`.
- For the empty-grid surface, the reviewed 1080×1920 source frame at 3.000 s is `/tmp/block-blast-research/overview/frame-00006-req-003.000000-pts-46080.png`, SHA-256 `ce7ec504c0dcacec3ea267de817978e52c3c2a706552bfe6a656c573c362bdef`. Sampled source pixels away from the promo banner are RGB `(48,66,123)` at screen `(20,300)` for the backdrop and `(29,34,62)` at `(100,900)` in an empty board cell. The visible design is a flat blue backdrop, near-uniform dark indigo board with a thin square grid, and floating beveled pieces without three separate tray cards.
- A same-viewport baseline from starting commit `da0be32` is saved as [before-board-surface-390x844.png](./mobile-review-2026-12-02/before-board-surface-390x844.png), SHA-256 `705ee009ae5c820a3d0d500cd3204f64059a188c09e1af6585164c4466a2a221`. It showed the backdrop at `(61,99,166)` and empty cell at `(27,49,85)`, with a decorative diagonal pattern and individually rounded cell wells. The updated local start capture samples `(48,69,126)` on the backdrop and `(29,34,62)` inside the board cell. The cell interior now matches the sampled source value; the subdued backdrop differs by at most 3 RGB levels at the inspected pixel.
- The 2026-12-02 visual pass removes the diagonal backdrop treatment, reduces the blue saturation/brightness to the source range, changes empty cells to square flat wells separated by a one-pixel dark seam, trims the board frame, removes the tray card fills, and clips tray/drag cubes into the faceted shape used on the board. The service-worker shell cache was bumped to v6 so a fresh install fetches the edited files together.
- Mobile interaction record: Chrome mobile device emulation at CSS 390×844, DPR 2, touch input enabled. A manual touch drag moved the randomized first tray piece (“single, cyan”, one cell) from `(73.33,735)` to the top-left board cell center `(41.88,255.38)`. The score and best score changed `0→1`, slot 1 became disabled/empty, the other two pieces remained available, and the initial drag hint disappeared. This verifies one touch path through the app state; it does not exercise line clearing or game-over, and it is not a physical Android phone test.
- The fresh Chrome service-worker registration activated `block-blast-lite-shell-v6` and controlled the page. This confirms the changed app files are present in the current shell cache; offline playback while disconnected from the network was not tested.
- Review screenshots, captured locally rather than copied from the source, are in [mobile-review-2026-12-02](./mobile-review-2026-12-02/README.md). The start screenshot is `start-390x844.png`; the post-placement screenshot is `placed-piece-390x844.png`.
- This is a measured surface calibration against one shared Block Blast clip, not proof of 80–90% whole-game similarity. Lite-only screenshot appearance, exact spawn distribution, full line-clear/game-over progression, and source-isolated music/effects are still unverified. The existing Web Audio sounds remain approximations. Fidelity status remains **not passed**.

## Second mobile fidelity pass — 2026-12-02

- Rechecked the [official Lite Google Play listing](https://play.google.com/store/apps/details?gl=us&hl=en&id=com.blockblast.lite): the published loop is an 8×8 board, drag-and-drop placement, row/column clears, combos and high scores, with offline play and no time limit. The [verified official YouTube channel](https://www.youtube.com/@BlockBlastOfficial) has no Lite-specific playthrough identified here; the shared [60-second challenge clip](https://www.youtube.com/watch?v=v1fSYaYFghE) is not evidence for Lite-only screens or audio.
- The local first screen had two added instruction labels that are absent from the reviewed empty-board frame at 0:03 in the shared official clip. They are hidden in normal play; instructions remain in the Settings help panel. This is an inference from shared footage because no direct Lite capture was available.
- The v7 mobile review is recorded in [mobile-review-2026-12-02/README.md](./mobile-review-2026-12-02/README.md), with four hashed local Chrome captures. In Chrome mobile emulation (390×844 CSS px, DPR 2, touch enabled), a CDP touch drag placed a single block (score `0→1`, tray slot consumed), then 16 deterministic one-cell placements cleared two rows on consecutive moves. Score reached `186`, `Combo 2` appeared, and the cleared cell centers returned to the sampled empty-cell RGB `(29, 34, 62)`. This verifies that one touch path and the consecutive line-clear branch work; it is not a physical-device test or an exact scoring proof.
- `sw.js` is bumped to shell v7 for this visible UI adjustment.
- Fidelity remains **not passed**: Lite-specific screenshots/footage are unavailable for direct comparison, and exact spawn weights/scoring, the full game-over flow, Android-device touch, and clean source audio remain outstanding.

## Third pass: Lite combo reward calibration — 2026-12-02

- Rechecked the [official Block Blast Lite Google Play listing](https://play.google.com/store/apps/details?gl=us&hl=en&id=com.blockblast.lite). It describes an 8×8 board, drag-and-drop, row/column clears, combos, and says Lite keeps the full gameplay experience. It does not publish score values or a scoring formula.
- Rechecked the [official Block Blast YouTube channel](https://www.youtube.com/@BlockBlastOfficial) and searched for the `com.blockblast.lite` package and exact Lite title. No Lite-specific gameplay upload was identified. The only usable video evidence for combo rewards remains the official shared [60-second challenge clip](https://www.youtube.com/watch?v=v1fSYaYFghE), so it is not an installed Lite capture.
- In that shared clip, the nearby sampled readouts are Combo 8 at about 30.0 s, `+90` at about 30.3 s, Combo 10 at about 30.57 s, and `+220 Good!` about 30.83 s. The previous Lite formula (80 points per line plus a small streak bonus) could not produce those rewards.
- The Lite clear bonus now follows `10 × cleared lines × current consecutive-clear count`; placed-block points remain separate. This is an **inferred cross-version model**, supported by the Lite listing's “full gameplay experience” statement and the shared official challenge clip. The clip does not show the Lite app, and the mapping from its popup values to exact board/streak state is inferred, so this does not verify Lite's internal formula.
- A temporary local score fixture (removed before final build) seeded streaks 8 and 10 and created one-line/two-line placements. Chrome 158 touch emulation at 390×844 CSS px, DPR 2, replayed real tray-to-board touch drags. The one-line clear displayed Combo 9 and `+90`, then settled at score 91 (one placement point plus 90); the two-line clear displayed Combo 11 and `+220`, then settled at score 222 (two placement points plus 220). Captures and the full state trace are in [scoring-review-2026-12-02](./scoring-review-2026-12-02/README.md).
- The service-worker shell cache is now v8 so updated scoring ships to returning installations.

**Fidelity remains not passed.** This improves a score sequence using shared Block Blast evidence; there is still no Lite-specific screen/video comparison, no source-isolated Lite audio, no full natural session or game-over comparison, and no physical Android device test.

## Fourth pass: official screenshot access and full touch round — 2026-12-03

- Rechecked the [official Google Play listing](https://play.google.com/store/apps/details?hl=en_US&id=com.blockblast.lite). It now lists 18 screenshots, describes the 8×8 drag-and-drop row/column-clear combo loop, high scores, offline play and no time limit, and shows an update date of Dec 1, 2026.
- The listing's first screenshot link resolved to `https://play-lh.googleusercontent.com/yDZzj6st3g3pULyWKhH9eYw4PjRpvgrUuRDZDYqOqnn3rmeBRcDugcxWEAZ5XJv4COeXrgCHzl_SuaE7uOc1cA=w526-h296`. A bounded direct request on 2026-12-03 timed out after 25.0086 seconds with curl status `000` and 0 bytes. A prior browser image attempt returned HTTP 400. No official HURELAX screenshot page was identified. Since no pixels were returned, source screenshot boundaries, colors and layout cannot be measured; no visual values were guessed.
- A full controlled mobile touch replay is recorded in [mobile-review-2026-12-03](./mobile-review-2026-12-03/README.md), including its JSON move trace and three hashed screenshots. Headless Chrome 158 at 390×844 CSS px, DPR 2, touch enabled, placed seven pieces through CDP touch drags. Two horizontal four-cell placements cleared row 0 and displayed local score 18; the remaining four-cell piece and four 3×3 corner squares ended with the `No more moves` modal and score/best 58.
- The replay deck was forced for this deterministic interaction check. It proves the local tray-to-board touch path, one line clear and one end-of-game path in this build; it does not establish natural spawn weights, Lite's exact scoring formula, or parity with the inaccessible Lite presentation. This is emulator evidence, not a physical Android test.
- No code changed because no accessible Lite pixels established a concrete visual discrepancy. The clean original Lite audio source remains unavailable; local procedural Web Audio is still an approximation, and the edited shared challenge video is not Lite-specific audio evidence.

**Fidelity remains not passed.** The official gameplay rules and one complete controlled local touch round are now documented, but direct visual parity, natural scoring/spawn behavior, physical Android behavior, and original audio remain unverified.

## Sixth pass: official promo board block rendering — 2026-12-07

- Pass 06 uses official Google Play screenshot 2 as a board-art reference; it is a promotional phone composite, not a raw Lite session. The 8×8 board crop comes from the Pass 05 measured rectangle `(140,504,808,808)` and maps to a 366×366 CSS board at 390×640.
- A source-center fixture reproduces the 38 visible occupied cells and score/best labels for a controlled comparison only. It omits the four promo-highlight cells and sparkles, and is not used as a natural Level 360 seed.
- Canvas cube bevel changed from 10.5% to 15%; board/preview gaps changed from 2.6% to 2.0%. Source-sampled light/main/face-bottom/right-edge colors were added for visible yellow, green, cyan, blue and purple blocks, and the visible red tray block. The tray/drag CSS cube also uses the sampled face-bottom tone. Orange was not changed because the still has no orange gameplay cell.
- On the normalized 732×732 board crop, RGB MAE improves `26.2881→25.1300/255`. Five 24×24 center-face patch MAE averages `3.9773→3.1982/255`. These error diagnostics do not establish a visual similarity percentage; the crop includes unmatched promo effects.
- Chrome 158 CDP touch emulation at 390×640 and 390×844 / DPR 2 places one controlled cyan block at cell `[0,0]`, score `0→1`, with no runtime errors. The review server injects the fixture and deterministic test piece; the production random seed is unchanged. Shell cache advances from v14 to v15.
- Report, source-color sample coordinates, source/local board crops, and SHA-256 manifest: [Pass 06](./mobile-review-2026-12-07/pass-06/README.md). Still not passed: Lite-specific video/audio, natural distribution/scoring, clear/lose/result flow, physical Android, and full progression are not evidenced by this static promo.

## Fifth pass: Combo timing against official source frames — 2026-12-04

- Rechecked the [official Block Blast Lite Google Play listing](https://play.google.com/store/apps/details?hl=en-US&id=com.blockblast.lite): it describes the 8×8 drag-and-drop row/column-clear combo loop, high scores, offline play, and no time limit, and displays a Dec 1, 2026 update. The listing gallery now loaded in Chrome; it contains static promotional cards, including phone gameplay comps, rather than an interactive Lite capture. The [Hungry Studio games page](https://www.hungrystudio.com/en/games) describes the shared Block Blast drag-match-clear gameplay but no Lite-specific UI.
- The best available animation reference remains the official [“Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE). It is a timed challenge edit, not a Lite recording. Its local video-copy SHA-256 is `57d438a879d984f98e038bec6dcda1e32dfa03f3e8d98b12e944336e22b3b045`; source PTS and PNG hashes are listed in [pass-01](./mobile-review-2026-12-04/pass-01/README.md).
- The reviewed 608×1080 frames show a green clear beam at 27.3–27.4 s, score readings 531 and 591 during that phase, and Combo 7 with score 600 at 27.5 s. A later event has Combo 8 around 30.0 s then `+90` at 30.3 s, followed by Combo 10 at 30.5667 s then `+220 Good!` at 30.8333 s. The source banner partly covers the board, so this is timing evidence only and not a whole-screen comparison.
- `finishPiece()` previously displayed the new Combo and created the reward float when the clear started. It now preserves the old Combo during the beam, updates it at `completeClear()`, and starts the reward float after the clear with a 250ms delay. A review-only fixture was used for the test and removed before commit.
- Chrome 158 CDP mobile/touch emulation at CSS 390×693 and DPR `608/390` replayed touch drags from tray slot 0 to row 7 / column 7. In both controlled states, the old Combo remained during the first clear screenshot window; after the clear, seed 6 yielded Combo 7 / score 71 / `+70`, while seed 8 yielded Combo 9 / score 91 / `+90`. The local screenshots are 608×1080 and their SHA-256 values are recorded with capture-request/return windows in [the replay report](./mobile-review-2026-12-04/pass-01/combo-feedback-touch-replay.json). Capture duration was 84–119ms, so these are not instantaneous PTS samples.
- Audio was unchanged: the only YouTube copy has mixed audio (SHA-256 `e082a79027501f5ec67ee8274ffa4eb7ee16a0138de78dcecc96349412a3da72`), and no clean Lite music/effects source was available. Procedural Web Audio remains an approximation.

**Fidelity remains not passed.** The patch covers one timed clear/combo sequence only. Direct Lite video, natural full-session spawn/scoring/game-over parity, static-to-live UI parity, physical Android Chrome, and source-isolated audio remain unverified. No 80–90% whole-game claim is supported.

## Sixth pass: official offline claim smoke — 2026-12-04

- The official Google Play screenshot card 05 says “OFFLINE! no wifi needed.” Pass 02 recorded a complete shell cache but could not confirm an offline reopen because that Chrome page reported no controller.
- Pass 03 uses a fresh Chrome profile to load the app online, wait for the v10 worker and its nine cached shell URLs, switch to offline on an `about:blank` tab, and cold-navigate back to the app. The board opened under the worker while `navigator.onLine` was false; an actual touch drag placed a single block at `[0,0]`, changed score 0→1, and consumed one tray piece. No runtime or console errors occurred.
- The online page returned after reload was not controlled in this Chrome run; the subsequent offline top-level navigation was controlled and playable. This nuance is retained rather than treating the worker as controller on every transition. See [`mobile-review-2026-12-04/pass-03/`](mobile-review-2026-12-04/pass-03/).
- This validates the offline smoke path only. It does not compare full app visuals to the promo composite, establish natural piece weights/scoring, or supply original audio. Fidelity remains not passed.
