# Nut Sort GO! reference notes

Audit date: 2026-11-30. Keep source footage outside Git; retain source URLs, observations, and frame/audio hashes here.

## Sources and confidence

| Source | What it establishes | Confidence |
|---|---|---|
| [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort) | Exact title and publisher, color sorting, drag/drop matching, screws as room-decorating rewards, level progression. Listing says updated 2025-11-25. | First-party store listing; rules are broad marketing copy. |
| [HURELAX official site](https://www.hurelax.com/) | Lists Nut Sort GO! and describes sorting colorful nuts as the game premise. | First-party publisher site; no detailed manual found. |
| [Apple App Store listing](https://apps.apple.com/us/app/nut-sort-go/id6754952717) | Confirms the product identity and room/decor progression description. | First-party store listing; the seller-provided description is not independently verified by Apple. |
| [YouTube gameplay video](https://www.youtube.com/watch?v=IMDGCcRem4s) | Tutorial, board layout, moves, level results, room handoff, and visible transitions. Title: “Nut Sort GO! (by Nebula Studio) IOS Gameplay Video (HD)”; uploader IOSTouchplayHD; published 2025-12-26; duration 12:05. | Direct gameplay capture, but third-party upload, not an official channel. |

The video advertises 1178×2560 at 60 fps. The temporary review copy used for extraction was YouTube format 134, 294×640 at 30 fps; its MP4 SHA-256 is `ad4421fd2cf496234e6695718d8debdafc16b197dd9f07e73308eb4c5fd866b0`. Do not treat that proxy's 30 fps as the original app's frame rate.

## Frame-by-frame review

The extraction helper used was `tools/extract_video_window.swift` from the Solitaire Master reference project. It asks AVFoundation for exact requested media times with zero tolerance and records requested/actual times, source PTS/time scale, source-file hash, PNG-byte SHA-256, CSV, and JSON manifest. The source time scale reported for this proxy was 29,909. Three passes were reviewed:

| Pass | Window / interval | Frames | Purpose |
|---|---:|---:|---|
| Overview | 0–180 s, 1 s | 181 | Locate tutorial, transitions, levels, room, and results. |
| Tutorial | 4–20 s, 0.1 s | 161 | Inspect instruction sequence and first completion. |
| Level 3 | 37–44 s, 1/30 s | 211 | Inspect board geometry and a stack-completion effect at source-frame spacing. |

Repeatable invocation on macOS (using a local review copy):

```sh
swift /path/to/coke-solitaire-master/tools/extract_video_window.swift \
  /tmp/nut-sort-review.mp4 37 44 0.033333333 /tmp/nut-sort-level3-frames
```

The tool writes individual PNGs plus `frames.csv` and `manifest.json`. Build a contact sheet from the sparse overview to find actions; then extract each important action at the source frame interval and compare adjacent PNGs. Record the first changed frame, motion onset, settling frame, HUD/result changes, and any uncertain interpretation. Review outputs and the video stayed under `/tmp/nut-sort-research/` and were not committed.

Selected one-second overview PNG hashes (SHA-256 of PNG file bytes):

| Time | Observation | PNG SHA-256 |
|---:|---|---|
| 0 s | Intro title | `0e42b09075e5e4a28d2f2ec7e394cb9e040f4259494e3bfc9e4ccba6809582f8` |
| 4 s | Two-bolt tutorial, “Tap to select a nut” | `cc5909aa68d71e0f69d228d9d1d44d61d66522277b0a5118584111025c1956bc` |
| 7 s | “Tap to move the nut” | `291a69676f39343fc0061d3d800b17bb5e93a151cc762b4582abec8194ce0500` |
| 11 s | Level 1-2 board, counter 4, same-color rule | `eba0df797cded77abb40e6e278590d8daffa1dcc16db6ad6d4415263d68be1f7` |
| 17 s | Two solved stacks, counter 8, same-color tip visible | `8e3d0c9966801d902bc7a0807cf12f7d374401f92528f4535a02c1c5e5cc9f5a` |
| 20 s | “WELL DONE” clear banner, counter 12 | `49f81ebaf1b6a72e7254acca241a8873188402620c3e69ecfe1fd34c1c058e32` |
| 24 s | Room restore/hold-to-build transition | `7c39041afc73fe897bffe9d69bf79b6bbde3b0de07ef068c6401163a37c38487` |
| 27 s | Sunlit Lounge home screen | `aa6f5ab91fa51af7b98891c90835daab8b312c6fa3cd5280b8a7214adf11ec47` |
| 37 s | Level 3 board | `74dcc68b6604ff1dca0ffde0a237d3d33bbce6682d3f66d581ccb32a71b4b2e9` |
| 40 s | Level 3 in play | `5a3d1efcdd0de3d381b2d6d4a299fc2f6f3a69c3b39499b1c42f1be790648ffd` |
| 43 s | Completion feedback | `7592de743ce9abc183a2608bb80475cdbbff8bf28a0803b8cab060cefac31056` |

## Observed rules and flow

- At 4–8 s, the tutorial shows two bolts, each with two red nuts. The instruction changes from “Tap to select a nut” to “Tap to move the nut”; a glove hand points at the active bolt.
- At 11–17 s, the screen reads “LEVEL 1-2”. It shows three bolts and two colors; the third bolt is empty. The 11 s board has four red and four yellow nuts split across the first two bolts. At 17.7 s both colors are sorted and the counter has risen from 4 to 8.
- Around 20 s, a green “WELL DONE” bar and bright particle burst appear over the board; the top counter reaches 12. Around 21 s a separate blue result screen shows the game logo, a multicolor token marked x12, a home button, and NEXT.
- At 24 s, the room-restoration screen shows a grey sofa and a “Hold to Build” control with the 12-token cost. By 27 s the room is furnished, the wallet is back at 0, and the home CTA says PLAY / LEVEL 3. This couples sorting to room decoration, as the store listing describes.
- The Level 3 board at 37–44 s has five bolts in a two-over-three arrangement, a back/restart control, a gear, and three bottom controls visually consistent with undo, hint, and add-bolt. The video does not fully explain all booster rules; controls are implemented as common sort-puzzle behavior and labeled accordingly.
- The Level 3 frame at 37 s shows three colors and two empty bolts. Reading each stack from bottom to top, the visible opening board is `[red, yellow, yellow, yellow]`, `[green, red, red, red]`, `[yellow, green, green, green]`, then two empties. The three color counts are each four. The hint control is a lightbulb icon.
- Later sampled levels add colors and bolts: Level 4 shows six bolts; Levels 10–11 show about eight. There is no visible timer in these early screens.
- The top-left circular arrow resembles restart/back at this scale. Its exact behavior was not established, so the web build labels it Restart.

Implementation decisions after the 2026-12-01 review: the two observed tutorial boards are encoded explicitly. Level 1-1 starts with two red nuts on each of two bolts; Level 1-2 uses the observed three-bolt/two-color state and a five-move solution path. The on-screen counter model keeps 0 during Level 1-1 then adds 4 on clear, awards 2 for each completed color stack in Level 1-2, and adds 4 on clear; this matches observed counts 0→4→8→12 but is an inference, not a confirmed economy rule. Clearing Level 1-2 opens the 12-token room-build step and then Level 3. Later layouts are deterministic and generated by reversing legal moves from a solved board, so they retain a solution path; they remain approximations, not extracted original level data.

## Audio review and implementation

The YouTube M4A review track is 725.2027 s, stereo AAC at 22,050 Hz; M4A SHA-256 `46c8b1020eb6523da071ffabe4636b94203b7bf64bc870809f9e88246b26832f`. The decoded stereo PCM WAV used in the audit has SHA-256 `eb8e3db9949d9bdf480c2aeed3ad696d69a125100945ee6a61769a27a32cbec7`, 22,050 Hz, and 725.2027 s. A 40 ms hop audit reports global RMS median 0.0320385, p95 0.09846278, and max 0.24261796, with 40 candidate loud events. These are mixed-video levels, not isolated app stems.

Candidate transients recur near 19.60, 42.44, 65.32, 67.32, 85.76, 103.68, 120.36, and 123.00 s. The soundtrack mixes music, effects, and possible video-level treatment; timing coincidence alone does not identify which sound is an in-game cue. Therefore `audio.js` synthesizes original soft looping tones and separate selection, move, invalid-move, sorted-stack, hint, build, and win cues with Web Audio. Music/effects have separate settings. These are functional approximations, not copied recordings or a claim of exact note transcription.

## 2026-12-01 fidelity audit

The first audit had a substantive timestamp mistake: the 17 s screenshot is still on the Level 1-2 board, not the “WELL DONE” result. The result starts around 20 s, followed by its reward screen around 21 s. The frame labels and observations above now reflect the inspected PNGs.

This pass realigns the mobile layout against the 294×640 reference frames at a 390×844 CSS viewport: solid indigo game background; centered currency and level HUD; larger, stacked nuts over threaded bolts; the two tutorial messages and hand pointer; and the exact sampled Level 3 opening arrangement. The clear feedback now has a separate green “WELL DONE” banner and particle/ray burst before the blue result screen; the result logo, token, action buttons, darkened room-build prompt, curtains, and hand pointer are closer to the sampled frames. Level 3's sampled initial state is encoded explicitly; its solution sequence is provided to the Hint control.

On 2026-12-01, the 390×844 mobile browser flow was played from a clean local save. Level 1-1 kept its counter at 0 while moving and changed to 4 after clearing. Level 1-2 moved from 4 to 6 when the yellow stack completed, then to 12 on the red stack and clear reward. The separate clear-animation window, result screen, darkened 12-screw room prompt, long-press build control, and Level 3 progression CTA were exercised. The sampled Level 3 start was then checked for its five bolts, positions, colors, and available controls. This verifies the observed opening progression and touch flow, not an 80%–90% visual or audio match.

## Limits

The source provides no developer-authored rules document or official play-through channel footage in this audit. The full stage catalog, room catalog, exact economy, booster costs, all sound stems, and precise original animation timings remain unknown. Core sorting, the observed opening boards, level completion/reward loop, responsive portrait UI, and synthesized feedback are implemented; the bolt/nut art, intermediate room states, and full catalog remain approximations. This game has not passed the 80%–90% fidelity gate.

## Restored room art refinement — 2026-12-02

- Rechecked the [official Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort): it still describes color sorting, drag/drop, screw rewards, and room decoration; it shows an update date of 2025-11-25. The [HURELAX site](https://www.hurelax.com/) continues to list the title. Search found the same [third-party YouTube gameplay capture](https://www.youtube.com/watch?v=IMDGCcRem4s), with no official play-through upload found.
- Source frame 27 (294×640) shows the completed Sunlit Lounge: pale corner walls, wood floor and platform, golden window frame, lime curtains, turquoise sofa with yellow cushions, and a small turquoise ottoman. The frame SHA-256 is `aa6f5ab91fa51af7b98891c90835daab8b312c6fa3cd5280b8a7214adf11ec47`.
- Added `assets/room-sunlit-3d.png`, a transparent 1312×1199 generated isometric render guided by the source frame, and display it at room restoration stage 3. CSS clipping trims the noisy transparent margin; earlier room stages retain the editable SVG state art. The generated asset SHA-256 is `4b7f03ed46758c6006ffe9936c51101e459218378c672d6c1e3a623d9d82dba6`.
- The service worker is v11 and precaches the finished-room art. A post-change 390×844 touch replay and screenshots are recorded under [mobile-review-2026-12-02](mobile-review-2026-12-02/). The generated image is an approximation, not the game's source asset.
- **Overall fidelity remains below 80%–90%.** The observed opening puzzle and counter flow were previously checked, but the remaining hardware art, intermediate room designs, full level catalog, and isolated original sound cues are still missing or approximated.

## Room-loop correction and mobile replay — 2026-12-02

- A frame-by-frame review of the 24.0–27.0 second room segment exposed a major logic mismatch: the original spends 12 screws in one hold and restores the room in that hold. The previous web build charged 12, then 20, then 28 screws across three separate builds. The web loop now charges 12 once and transitions through the observed 0% → 43% → 93% → 100% sequence over 2.5 seconds, with wallet steps 12 → 8 → 4 → 0. Existing partial room saves migrate to the completed room state because the source video only shows this one-hold purchase.
- The room art crossfades during the build, displays a progress placard, and emits small colored nut pieces during the later progress phases. The stage-3 generated art now occupies nearly the same mobile bounds as source frame 27: local silhouette about x=13–377, y=245–600 at 390×844; source at that scale is about x=13–376, y=248–595.
- The [390×844 touch replay](mobile-review-2026-12-02/) reached 100% with 0 screws and kept the completion screen on the home view until finger release. After release, PLAY / LEVEL 3 became visible without launching the level. A separate 600 ms release canceled the build, restored 0%, preserved 12 screws, and kept the prompt open.
- Mid-progress screenshots landed at 49% and 94% because the capture command takes time after the corresponding progress threshold; their wallet totals were 8 and 4 respectively. The source checkpoints are 43% and 93% at 25.5s and 26.0s.
- This replay confirms the room flow and generated room sizing only. It does not establish 80%–90% total fidelity: the bolt and nut assets, level catalog, missing intermediate room art, and isolated original music/effects remain incomplete or approximated. The video soundtrack is mixed and does not expose source stems.

## Second-pass source audit — 2026-12-03

Rechecked the current [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort), [App Store listing](https://apps.apple.com/us/app/nut-sort-go/id6754952717), and [HURELAX site](https://www.hurelax.com/). They continue to establish the broad color-sort → screw reward → room-decoration loop; none supplies original board seeds, exact booster rules, or a later-level generation specification. The available [YouTube capture](https://www.youtube.com/watch?v=IMDGCcRem4s) remains a third-party upload. No developer play-through was found.

This pass reviewed the existing frame/touch/audio records and current implementation; it did **not** rerun Chrome touch input or recapture the source. The previous evidence already includes the 4–8s tutorial, 11–21s Level 1-2 clear/reward, 24–27s room build, and 37–44s Level 3 window; mobile input at 390×844; the one-hold 12-screw room correction; and a mixed-source-audio limitation. No new source-supported discrepancy was found that warrants a code change. Remaining material gaps are unchanged: modeled 3D hardware is approximated with CSS, full original level and room catalogs are absent, intermediate room art is not sourced, and original audio stems cannot be isolated. Nut Sort GO remains **not passed** at the requested 80–90% threshold. See [`mobile-review-2026-12-03/pass-02`](mobile-review-2026-12-03/pass-02/README.md) for this scope and decision.

## Level 4 source-board correction and touch replay — 2026-12-03

- Rechecked the [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.nutsort), [App Store listing](https://apps.apple.com/us/app/nut-sort-go/id6754952717), and [HURELAX site](https://www.hurelax.com/). They confirm the broad sort/reward/room loop, but do not specify later-level board data or score details. The available [YouTube gameplay capture](https://www.youtube.com/watch?v=IMDGCcRem4s) is a third-party upload.
- A fresh 392×854, 30 fps review proxy showed that Level 4 opens on six bolts, four colors, and two empties, while the earlier generic generator produced five bolts and three colors. The board is now explicit, with the observed bottom-to-top stacks and a 13-move solution. A versioned run key prevents an older generated Level 4 save from taking precedence. Level 4 now awards four screws per completed stack and a 12-screw clear reward: the touch replay reached 4, 8, 12, then 28 from a clean starting wallet.
- Source frames at 46.3, 52.0, 54.1, 57.1, 58.1, and 60.0 seconds, PTS values, hashes, the old-vs-new discrepancy list, mobile Chrome touch-emulation trace, same-size screenshot diagnostics, mixed-audio window analysis, and remaining gaps are in [`mobile-review-2026-12-03/pass-03`](mobile-review-2026-12-03/pass-03/README.md). Source media remains outside Git. The screenshot metric is not a fidelity score.
- The 58.1 s source result displays `x16` while its upper-left wallet reads 12; the web result still shows the accumulated `x28` as one figure. CSS hardware art, clear-animation timing/art, later boards, and isolated original sound cues remain approximations. This Level 4 pass does not meet the whole-game 80%–90% gate; Nut Sort GO remains **not passed**.

## Level 4 route and frame audit — 2026-12-08

- Pass 11 re-read the source frames at 46.3, 52.0, 54.1, 57.1, 58.1, and 60.0 s and reconstructed the complete 16-transfer Level 4 route. The earlier 13-transfer route omitted the final source moves; the new clean-save Chrome touch replay reaches the observed sorted stacks, clear state, wallet 12 with `x16` reward, then settled wallet 28. Individual touch instants remain inferred because the recording has no touch overlay.
- A short Level 4 counter-display delay reproduces the source's transient `8` while the cyan completion glow is visible; the clear state displays `16`. The capture log records 16/16 moves, correct stack counts, and zero browser errors.
- The 392×854 screenshot comparison records raw RGB MAE, not a similarity percentage. Full-frame MAE ranges from 9.5747 at the opening to 24.4632 at the result; the clear-frame board ROI is 41.1499. The bright source completion aura, white/cyan clear burst, banner styling, and result-screen logo/buttons remain visible gaps. The 80%–90% gate is not met.
- The source YouTube recording is a third-party mixed track. Exact source music and effect stems are unavailable. The local audio capture only documents synthesized sounds. Physical Android Chrome input was not tested; input was replayed in desktop Chrome mobile emulation.
- Cache v36 precaches the new progress-token sprite; a 390×844 offline reload succeeded with the CSS, game script, hardware sprites, progress icon, and all four nut sprites cached. See [Pass 11](mobile-review-2026-12-08/pass-11/README.md) for trace, screenshots, raw metrics, and file hashes. This game is not published to the VPS because it is below the requested release gate.


## Level 4 completion timing and frame review — 2026-12-08, Pass 12

The source recording at 52.0 s and 54.1 s shows the Level 4 progress counter at 4 and 8 while stacks complete; at 57.1 s the counter is 16 with a full-screen `EXCELLENT` burst/banner, the 58.1 s result shows wallet 12 and reward x16, and the 60.0 s state has wallet 28. Pass 12 adds a cyan/blue completed-stack halo, delays the visible score update 800 ms to preserve the 54.1 s transient, and changes the clear-to-result timer from 1050 to 1000 ms. The Chrome replay reaches clear at 10.801 s, result at 11.804 s, and reward settled at 13.356 s after its 46.3 s opening anchor; it solves the 16-transfer board with 0 app runtime errors.

The 392×854 MAE table, touch trace, audio capture, and mobile checks are in [`mobile-review-2026-12-08/pass-12`](mobile-review-2026-12-08/pass-12/README.md). The 52.0 s screenshot request landed at 5.703 s and the 54.1 s request at 7.919 s. The clear event itself landed at 10.801 s, but the screencast frame at 11.228 s does not visually show the source banner, so its RGB MAE is not a phase-aligned animation comparison. Remaining art, burst/result screen, full catalogs, isolated source audio, and physical-device verification gaps are substantial. **Pass 12 does not meet the 80%–90% fidelity target and is not approved for deployment.**


## Nut Sort GO! Pass 23 — corrected early-clear timing

- Pass 23 replaces the Pass 22 assumption that the Level 1-2 clear began at 19 s. Frame-neighbor review of the 392×854, 30 fps third-party YouTube proxy shows clear onset at 18.1 s, score 8→12 at 18.3 s, green ribbon onset about 18.5 s, full wordmark by 19.0 s, settled ribbon around 19.4 s, continuing particles at 20.2 s, and result at about 20.6 s. Level 3 repeats the same 8→12 / +200 ms pacing from 41.0 to 41.2 s, with result at about 43.5 s.
- The rule tip is visible at 17.7 s and gone by 18.1 s; the local Level 1-2 rule tip is timed to approximately 6.9 s after board opening. Its final measured local width, line spacing, and vertical placement were adjusted using the matching 392×854 opening still.
- Pass 23 runs a five-transfer Level 1-2 route, a ten-transfer Level 3 route, the first 12-screw hold-to-build room loop, and a 360×640 route in desktop Chrome mobile touch emulation. Level 1-2 NEXT opens the Level 3 build prompt; a 2.7 s hold spends 12 and reaches room stage 3. The route JSONs and same-size comparisons are under [`mobile-review-2026-12-09/pass-23`](mobile-review-2026-12-09/pass-23/README.md).
- Full-frame RGB MAE across the 16 selected opening/clear/result pairs ranges from 3.956 to 25.481, depending on phase. These are localized diagnostics, not fidelity percentages. Result-frame MAE is artificially low because source-capture-derived layers are used on two early result scenes. The board rendering and clear effects remain visibly different.
- Source audio is still a third-party mixed recording without isolated music or effect stems. Web Audio remains synthesized; exact audio similarity is unknown. Phone hardware Chrome has not been tested; the route evidence is desktop Chrome touch emulation.
- **Not passed and not deployed.** Full level/room catalogs, independent dynamic result rendering, source-like clear effects, original audio, and physical-phone validation remain release gaps. Keep Rotate Rings queued until the Nut Sort source-backed release gate is passed and published.

## Nut Sort GO! Pass 34 — Level 7 opening and late-level touch review

- The third-party iOS recording shows Level 7 at 01:30 with eight bolt positions, six colors, two lower-right empty bolts, and Undo / Hint / Add Bolt controls. No blocker is visible in this frame; the earlier classification of yellow nuts as locks was mistaken. Level 11 at 02:39 also has eight positions and two lower-right empty bolts, but its exact stack arrangement differs from the Google Play Level 11 still. Treat the static screenshot as an in-progress/moving-nut frame, not the fixed puzzle seed.
- `colorCountFor(7)` now produces six colors; the two empty bolts are moved to the lower-right positions when the generated board has exactly two empties, with `solutionPath` indices remapped. A 392×854 mobile-emulated run clears the generated Level 7 in 12 taps/moves and leaves six uniform stacks plus two empties, with no runtime errors or horizontal overflow.
- The 392×854 Level 11 offline reload is controlled by service worker cache v97; a touch transfer moves one nut from 4→3 and 0→1. Level 7 and Level 11 board captures at 506×900 stay inside the viewport. These are Chrome touch-emulation checks, not physical Android Chrome tests.
- Pass 34 smooths the late-level CSS nut top highlight, but the 3D nut, clear/result effects, room catalog, source-specific economy and full level catalog are still visibly or functionally incomplete. The iOS video shows the late-level tool tray, while the Android Play screenshots omit it, so platform parity is unresolved. The source video has a mixed audio track and `[음악]` captions only; original music/effect similarity cannot be measured.
- **Not passed and not deployed.** See [`mobile-review-2026-12-10/pass-34`](mobile-review-2026-12-10/pass-34/README.md) for the frame notes, gap ledger, capture artifacts, and remaining release blockers.

## Nut Sort GO! Pass 35 — late-level review and result progression

- The third-party iOS recording shows Level 16/17 on an eight-position 4×2, six-color board, `EXCELLENT` on a late-level clear, and Level 24 still using eight positions. The loose purple nut in the Level 24 frame is mid-transfer, not a ninth bolt. The preceding completed-level result screen shows an x24 reward and Home/NEXT actions; its level number is not visible.
- Source Level 3 result (~43.5s) → Level 4 opening (~46.3s) and the completed-level result (~07:37) → Level 24 board (~07:50) support direct NEXT progression. `NEXT` now enters the next puzzle; `Home` still returns to the room screen. The prior behavior returned to the room after every NEXT and inserted a build interaction into the observed sequence.
- Chrome mobile touch emulation cleared Level 3 in 10 moves at 392×854, then verified NEXT reaches Level 4 directly; at 506×900 the Home action returns to the Level 4 room/build prompt. Both reports show no horizontal overflow or app runtime errors. Screenshots, reports, and hashes are under [`mobile-review-2026-12-10/pass-35`](mobile-review-2026-12-10/pass-35/README.md).
- A generated 3D nut sprite and enlarged source-crop variants were visually tested at Level 24 and rejected: the 3D candidate exposed an oversized dark hole after hue transforms, while the older crops clipped when enlarged. The app keeps the existing CSS late-level approximation pending a better source-matched asset.
- The generated Level 24 solution path was replayed with mobile taps; six stacks cleared, the score/reward reached x24, and two empty bolts remained. This checks solvability and reward arithmetic, not the source's exact mixed board or late-level result artwork.
- At about 07:38 in the [IOSTouchplayHD recording](https://www.youtube.com/watch?v=IMDGCcRem4s&t=457s), the late-level x24 result has Home/NEXT buttons but no accumulated-wallet counter. Level 4 remains a separate source-verified wallet-plus-reward presentation. The local app hides the counter on Level 5+ result screens; the observed late result appears to precede Level 24 (likely Level 23), so applying it to the broader late-level range is documented as an extrapolation.
- After the Level 5+ result-layout change, a fresh Level 4 392×854 route still clears in the source-backed 16 moves with wallet 12 / x16, settles to wallet 28, and reports no overflow or runtime errors. Its report and screenshot are in [`mobile-review-2026-12-10/pass-35`](mobile-review-2026-12-10/pass-35/README.md).
- The 3D nut and result illustrations remain visibly less faithful; the full level/room catalog, current Android late-level controls, original separated music/effects, and physical Android Chrome remain unverified. These are material whole-game gaps, so no 80%–90% claim is made. **Not release-ready; not deployed; Rotate Rings remains queued.**
