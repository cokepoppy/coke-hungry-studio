# Block Blast Lite reference notes

Research date: 2026-12-01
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
- Store text confirms that rows and columns clear and combos reward planning. It does not publish the complete scoring formula, so exact score multipliers remain unverified. The playable implementation uses 1 point per placed block, 80 per cleared row or column, and 10 bonus points per consecutive clear after the first.

## Audio limits

The clip contains a mixed 44.1 kHz stereo track. Strong RMS windows near 26.71 s, 27.25 s, 28.08 s, 30.24–30.36 s, and 31.07–31.16 s overlap the reviewed action windows, but the promo mix does not isolate game effects from music and edit sound design. The observed loudness alone cannot identify which cue belongs to placement, line clear, or combo.

The web version schedules original short Web Audio cues and a quiet ambient loop. They are approximations only; the mixed promo track cannot establish the original music or effect timbre. A clean in-game audio source has not yet been found. Spectrum inspection of the mixed source revealed strong recurring tonal bands near 233, 311, 350, 392, 466, 523, 622, 698, 784, and 932 Hz. The Lite melody now uses a subset of these observed bands with a quiet bass accent, borrowed from the sibling Block Blast recreation; this is frequency-informed sound design, not a transcription or confirmation of Lite's soundtrack.

## Shared source fidelity pass — 2026-12-01

- The combo readout is now a large white italic “Combo” with a yellow count and blue stroke, placed over the board at roughly 75% of board height. The source clip shows this treatment between 26.9 and 30.8 s. The earlier small readout below the score did not match the observed placement or typography.
- The clear beam follows the palette of the just-placed piece, with a narrow white core and a colored outer band. The 27.1 s greenish beam and 30.6 s orange/gold beam support that as an inference from the shared clip; exact per-mode Lite behavior remains unconfirmed.
- Score updates use a pink heart flare plus a delayed outline pulse based on the recorded score-heart sequence around 26.9 s.
- The changed visual assets are in the Lite service-worker shell cache so offline installs receive them after the new worker activates.
