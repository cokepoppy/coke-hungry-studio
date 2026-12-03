# Rotate Rings reference notes

Audit date: 2026-11-30. Keep source video/audio and extracted review frames outside Git. Record public links, absolute media times, hashes, observations, and uncertainty here.

## Sources and confidence

| Source | Evidence | Confidence |
|---|---|---|
| [Google Play: Rotate Rings](https://play.google.com/store/apps/details?id=com.nebula.rotaterings) | Exact title and publisher Nebula Studio; drag-to-rotate; align openings across layered circles; unlock loops layer by layer; C rings, D rings, S locks; hints; offline and no timer pressure. The listing showed updated 2026-11-27 during this audit. | First-party store page. Rules/features are descriptive copy, not a complete interaction specification. |
| [App Store: Rotate Rings](https://apps.apple.com/us/app/rotate-rings/id6793924927) | Confirms product identity, drag rotation, gap alignment, C/D/S and triangle-frame families, clear feedback, and hints. | First-party store page. |
| [HURELAX / Nebula Studio](https://www.hurelax.com/) | Identifies the publisher/studio. The current games grid did not show Rotate Rings at audit time. | First-party corporate site; no game-specific manual found there. |
| [IOSTouchplayHD gameplay capture](https://www.youtube.com/watch?v=tJ0kVDFUmQU) | Tutorial gesture, early board geometry, piece removal, score changes, result panel, and later metal-coupled rod/shape obstacles. Title “Rotate Rings (by Nebula Studio) IOS Gameplay Video (HD)”; uploader IOSTouchplayHD; uploaded 2026-09-13; 12:53. | Third-party real-play capture, not an official channel. Directly useful for visible actions and timing. |

YouTube metadata lists 1178×2560 at 60 fps. The temporary review proxy was format 135 MP4 at 392×854/30 fps; SHA-256 `0e75c919e2aa61ada527819e9cc5f8ad00f6b1153b9013ab87ed8b04fe544039`. It is a lower-resolution review copy, so it is used for layout and transitions, not as evidence that the game itself runs at 30 fps. The downloaded M4A format 140 SHA-256 is `6ae3c17ac455347fc2d514f5c58d583839f85f1f6770402d43da6deb667f38ac`.

## Frame-by-frame review

Frames were extracted with the AVFoundation helper `tools/extract_video_window.swift` in the Solitaire Master reference project. The helper uses zero seek tolerance, saves requested and actual decoded time, source PTS/time scale, source-file SHA-256, PNG-byte SHA-256, CSV, and JSON. The proxy's source time scale is 15,360. Review passes:

| Pass | Source-time window | Interval | Count | Use |
|---|---:|---:|---:|---|
| Overview | 0–180 s | 1 s | 181 | Tutorial, level transitions, board families, and later obstacles. |
| Tutorial action | 2–6.5 s | 1/30 s | 136 | Bracket hand prompt, first rotation, score, and fade. |
| Level 4 clear | 39–44.5 s | 1/30 s | 166 | Compare source frames around a mid-board clear and score change. |

Reproduce a focused window on macOS with a local review video:

```sh
swift /path/to/coke-solitaire-master/tools/extract_video_window.swift \
  /tmp/rotate-rings-video.mp4 2 6.5 0.033333333 /tmp/rotate-rings-tutorial-frames
```

The complete PNGs and manifests remained in `/tmp/rotate-rings-research/` and were not committed. A sparse contact sheet located likely input/result windows; the 1/30 s pass then retained adjacent decoded frames so motion and score timing could be compared instead of inferred from the overview alone.

Selected one-second overview PNG hashes (SHA-256 of saved PNG bytes):

| Time | Observation | PNG SHA-256 |
|---:|---|---|
| 2 s | Level 1, score 0, two C rings, hand prompt | `aae906c6b5a9ee388c7f0b06c700ee286e07344e6eab4457846caf31fac1fa1c` |
| 4 s | First ring rotation begins | `339dd9c07f410e12919e85603320c24f8c10bb7b67b547db90bae4857e268fd7` |
| 6 s | Score reaches 200; rings fade | `3d571705c2eabff1d928f09f30fc861d6f61b5c200f0f5391363e9d34ee490d7` |
| 7 s | Trophy and “Level Complete” | `663d32494de51c085aea6e460a61299f28e353e8793046eef809338480c0f0d4` |
| 10 s | Level 2, three linked C rings | `4fc361d1ad88d0025fce2e5f8bc9ca401b54968d436231723de4d58bd40b6d18` |
| 14 s | Level 2 score 100; one piece has cleared | `16a11ad17832d89bdb0e9ca079f0d408f9ef7484b07404c7aec4626ba86405f3` |
| 16 s | Level 2 score 300; remaining rings fade | `ee7b9ba9ed6ee0c27ebd16f19111b9eaf50b4f37eb7a7ce89e7d3f43ebddcf01` |
| 20 s | Level 3, four C rings | `225709cda42ccbbc0f7f5fbb2443ece269c638d4b4115236a89101f86c25a9aa` |
| 31 s | Level 4, mixed ring/link board | `ffb4753fe18ec8cff6fdd38e4f8c14fc124b312de1e09fc829daebac4a619c2c` |
| 40 s | Level 4 score 100 and one faded ring | `62189caf9245459919ec41f7e133959d3c7fc64e2871cc663d0aabf80200294e` |
| 43 s | Level 4 score 200 after next clear | `03ef304c1fe3536666b2af640e91fc5a048779de59cae878b01b405be9fe618a` |
| 59 s | Level 4 score 1000 and final clear animation | `cf256b53e07ec557f19b03ef6c8d910b7706fcff89e1e65d8dc4f66f60102c53` |
| 82 s | Level 6 with C loops and a red U-shaped link | `38899fa9a3fda359a2d77c710d5f33991593f531759f62452ff8a1344fb5f095` |
| 132 s | Level 8 with full loops mixed with C rings | `a0aecbd3b3f5597857dea80ee1b62cdd74ccc6cc22bc1cab88a40b56f34071e8` |

The first-action dense ledger records 3.5667 s / PTS 54,784 / hash `f970c9742aa86ced589cfd1e5ebd4bd322e3092e1a7262b36b28d6540197c948`; 4.9667 s / PTS 76,288 / hash `c6198432339996d2a813f6a8a3d07068f04250337d49f63a155fe3ddff7368d2`; 5.5667 s / PTS 85,504 / hash `c5e0ecb88c4130e036747a725638e4681a908e4efc0dd085b9fa6e19015587b5`; and 5.9667 s / PTS 91,648 / hash `ba83dcef2e359ded3d34df75b67998d06690401c5f72107d8dee2f6cd747c6e2`. These samples bracket rotation, score arrival, and fade; the source shows the exact mechanic and visible cue more clearly than the sparse sheet.

## Observed rules and progression

- The level starts directly on a portrait puzzle screen: “Level” top center, gear at top right, score below, and a cream background. No in-game timer or move counter is visible in the first 180 seconds.
- Level 1 starts with two colored C loops joined by matching tabs. The tutorial says “Rotate the ring to the correct position to untie it”. A drag starts around 3.77 s; the score is 200 by the 5.5667 s decoded frame and both loops fade by about 5.97 s. The 7 s frame shows the trophy/ribbon result. Result score 200 and a Level 2 button follow around 8–9 s.
- Level 2 starts with three C loops. At 14 s score is 100 and one ring has cleared; around 16 s score is 300 and the remaining pieces clear. This supports 100 points per released ring and a level-local score that resets at the next level.
- Level 3 shows four C loops linked in a compact diamond. Level 4 introduces a larger set (eight rings plus two rod/link pieces), silver couplers, and a more tangled arrangement. Level 5–8 continue with C loops, near-closed loops, straight rods, bent hooks, and U-shaped links.
- The repeated core interaction is a continuous touch drag that rotates the selected piece. Align its opening/connector path, then release it from the tangle. Clear feedback removes a piece, increments score, and eventually runs a trophy, fireworks, “Level Complete” ribbon, and next-level transition.
- The score evidence supports 100 per removed component, but the result score can be higher than the ring count if non-ring link pieces score too. No hidden move penalty was visible. The exact physical collision solver and all booster behavior are not established by this recording.

Implementation uses explicit unlock angles and dependency links rather than reproducing the original 3D collision engine. This keeps the game solvable and gives the same observe → rotate → release → score loop while making the interlock order matter. It uses vectors for ring, rod, and frame silhouettes and provides authored later levels instead of copying the original level catalog.

## Audio review

The downloaded M4A is stereo AAC, 44,100 Hz, 772.9908 s. macOS `afconvert` produced stereo signed PCM16 WAV SHA-256 `24c47778ab48ab27ba5376eb723cb3375e22a0a52bf30390201efc878b4bdb77`. A 40 ms RMS/peak/spectrum audit returned median RMS 0 (the capture has quiet/silent intervals), p95 0.07046851, and max 0.22762288. Candidate transients near 6.00 s and 8.72 s align broadly with scoring/result moments, but the recording contains an overlaid music/effects track and does not isolate the in-game stems. Do not infer exact ring-cue identity from correlation alone.

The web build uses original Web Audio: a quiet, looping soft mallet/pad bed, a short rotational shimmer while turning, a light magnetic catch when an opening aligns, a bright release sparkle per piece, and a compact ascending result flourish. The cues are separate from music controls and are not copied source recordings.

## Fidelity limits

The official Play/App Store pages are detailed feature summaries but do not expose the collision algorithm. The corporate website is not yet listing this game. The YouTube source is third-party and provides only some stages and one recording session. The web version therefore recreates the observed early rules, scoring, result loop, beige portrait UI, and common piece families; exact 3D physics, full campaign level data, ads, purchases, and precise music stems remain unverified.

## Opening-board coordinate calibration — 2026-12-01

- Rechecked the original 392×854 proxy frames at 2.067 s (Level 1), 10 s (Level 2), 20 s (Level 3), and 31 s (Level 4), plus the 30 fps Level 4 clear window at 39.9–40.3 s.
- The earlier board used a 390×620 SVG viewBox inside a shorter playfield while the tutorial card was visible. At 392×854, that scaled the rings to about 0.79 and compressed their horizontal spacing. The first three layouts therefore looked smaller and more centered than the sampled frames. The tutorial card also sat roughly 14 px too close to the bottom edge.
- Repositioned Level 1's two rings to source centers near (115, 498) and (268, 498), Level 2's three rings near (140, 470), (264, 470), and (203, 580), and Level 3's four-ring diamond near (201, 363), (130, 498), (282, 498), and (198, 629). These are screen-space estimates mapped back through the current SVG viewport; they are evidence-based layout approximations, not pixel-difference measurements.
- Repositioned the Level 4 ring-and-link cluster from the observed frame geometry and kept the tutorial card at the recorded bottom margin on Levels 1–3. The Level 4 39.9–40.3 s sequence keeps the roughly 0.38 s release fade and score-at-clear-start behavior already represented in the build.
- Runtime screenshot and touch verification were not completed in that pass. The 2026-12-02 review below supersedes this note with same-size Chrome captures and a touch replay. The 3D molded material, complete source level catalog, physics, and isolated source audio remain open fidelity gaps.

## Frame-calibrated art and mobile interaction — 2026-12-02

- Rechecked the official [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.rotaterings) on 2026-12-02. It still identifies Nebula Studio, describes touch-and-drag rotation, matching openings, layer-by-layer unlocks, C/D/S obstacles, hints, soothing sounds, and no timer pressure; its displayed update date is 2026-11-27. These statements describe the intended loop, not the collision implementation.
- Rechecked YouTube provenance. The frame source remains the IOSTouchplayHD 12:53 recording above. A newer search result titled “Rotate Rings Game Gameplay” is uploaded by Drawing Tutorial With Nei, an unrelated channel, so it is not treated as official footage. HURELAX's official site still provides no game-specific design or gameplay spec.
- The 2 s frame contains an iOS “Game Mode: On” system banner that temporarily covers the level label. This is an operating-system overlay, so it is excluded from the web recreation. The underlying board has two C loops centered around (115, 498) and (268, 498) in the 392×854 source frame; the orange opening faces left, the green opening faces right, and a colored rectangular latch bridges the inner sides. Level 2 has red and green loops above an orange loop; Level 3 uses a four-loop diamond with the top opening up, side openings outward, and bottom opening down. Their tabs sit on ring bodies at interlocking points, not at open ends.
- The Level 4 31 s frame confirms a wider, taller tangle: top green and orange loops, a red curved metal-coupled hook, west and east loops, a lower cyan loop, a closed purple loop, a lower red loop, and a vertical green rod. Hiding the tutorial card must remove it from layout flow; reserving its height compressed the board. With the card removed, the ring centers, colored latches, rod couplers, and hook angle align closely with the 392×854 reference frame. The lower loops sit around y=585–660 and the vertical rod spans roughly y=593–696.
- The current web build was captured in Chrome at a 392×854 mobile viewport. Touch emulation dragged the green Level 1 loop from its top arc to the left side, cleared both connected rings for 200 points, displayed the trophy/ribbon after the observed score-and-fade interval, revealed the score and Level 2 button after a 1.5-second pause, and advanced to three Level 2 pieces. The result backdrop now covers the game view instead of appearing as a separate opaque card. This is a screenshot and gesture comparison, not an automated pixel-difference score or a physical-device test.
- The small molded shape details still use SVG shading and hand-drawn prompt art. The source recording's audio remains a mixed soundtrack/effects track, so Web Audio uses separate original synthesis for music, turning, catching, release, and the win cue. Full source level data, exact 3D physics, and isolated original audio stems remain unverified; this game is not marked as an 80–90% pass yet.

## Palette sampling and result timing pass — 2026-12-02

- Compared the 2.0 s source frame and local Chrome capture at identical 392×854 dimensions. The Level 1 board centers are x=115.1 and x=268.3 locally, matching the source estimates (115, 498) and (268, 498). The 83-unit ring radius maps to about 65 px; the connector block and tutorial card remain in the same visible positions.
- Sampled flat background and ring pixels directly from the source and the local screenshot. At the upper orange tube (115, 434), both are RGB (223, 127, 40); at the green tube (268, 432), both are (37, 179, 73). Background corner samples differ by only 1–2 RGB levels per channel after the gradient was warmed/darkened: source (247, 231, 205) vs local (246, 231, 204) near the top-left, and source (253, 241, 225) vs local (252, 240, 223) at (10, 800). Those point samples substantiate the color adjustment only; they are not a whole-frame similarity score.
- The material remains an approximation. The source has a molded 3D tube with more convincing cross-section highlights and shadows; the web version uses layered SVG strokes and a linear gradient.
- Replayed the observed Level 1 touch: dragging the green loop from its top arc to the left produced a 270° rotation, removed both linked loops, and set score to 200. The ribbon appeared before score details; the latter are now delayed 1.5 s after the ribbon to match the source's result cadence. A touch on Level 2 then showed its three rings and reset score to 0. Captures: [Level 1](comparison-local-level1-392x854-2026-12-02.png), [clear and score](comparison-local-clear-392x854-2026-12-02.png), [ribbon stage](comparison-local-result-ribbon-392x854-2026-12-02.png), [score and next level](comparison-local-win-392x854-2026-12-02.png), and [Level 2](comparison-local-level2-392x854-2026-12-02.png).
- This pass still does not verify 80–90% whole-game fidelity. The source is third-party footage; later source levels, exact 3D physics, and isolated original sound stems remain unavailable. No overall percentage is claimed.

## Tube depth and mobile touch pass — 2026-12-02

- The largest visible gap remaining in the opening comparison was the plastic-tube material: the local rings had the right shape and sampled flat colors, but still read as flat strokes beside the softly molded source tubes. The implementation now layers a 2.6 px lower-edge cast, a more defined dark rim, a broad low-opacity sheen, and a finer specular highlight over the existing color gradient. The orange reference sample at (115, 434) is therefore intentionally no longer a base-color-only point; its local RGB moved from (223, 127, 40) to (229, 150, 78) as the highlight crossed that tube segment. This is a material approximation, not proof of pixel identity. A same-size screenshot comparison changed 8,851 of 334,768 frame pixels (2.64%), concentrated on the ring artwork; the background and HUD were unchanged.
- Captured new local Chrome frames at 392×854 after the material update: [Level 1](comparison-local-level1-material-392x854-2026-12-02.png), [clear and score](comparison-local-clear-material-392x854-2026-12-02.png), [ribbon stage](comparison-local-ribbon-material-392x854-2026-12-02.png), [Level 2](comparison-local-level2-material-392x854-2026-12-02.png), and [settings](comparison-local-settings-material-392x854-2026-12-02.png). Level 1 image SHA-256: `6afaec5920239be72811df96f5ff5fac3100b78c3db1282d3ea3d4d849edb11d`.
- Replayed the Level 1 interaction using Chrome's mobile viewport and touch event emulation. The green loop center transformed to (268.26, 498.35) CSS px; dragging from its top point (268.26, 433.15) to its left point (203.07, 498.35) cleared the two linked rings. At 700 ms the visible state was Level 1, score 200, result not yet open; after the delayed reveal, the trophy/ribbon and score details were visible; tapping “Level 2” produced three pieces, score 0, and a closed modal. This was an emulated mobile Chrome check, not a physical phone test.
- On Level 2, dragging the red ring to its correct 90° release angle while the green ring still blocked it showed “Still held by the green piece”, kept score at 0, and left all three pieces in place ([blocked screenshot](comparison-local-level2-blocked-material-392x854-2026-12-02.png)). Releasing the green ring removed one piece and added 100 points, leaving two pieces ([freed screenshot](comparison-local-level2-freed-material-392x854-2026-12-02.png)). The settings dialog showed all three audio/vibration toggles; effects could be toggled off and restored, and the hint closed settings, named the ready red ring, and highlighted it ([hint screenshot](comparison-local-hint-material-392x854-2026-12-02.png)).
- The public Google Play page still describes drag rotation, opening alignment, layer-by-layer release, D/S/triangle variants, hints, and no timer; the App Store text independently describes the same core loop. The YouTube recording remains the third-party IOSTouchplayHD source listed above, not official footage. No separated source audio stems were available for a reliable cue-by-cue match, so music and effects remain original Web Audio syntheses. The full source campaign, exact 3D collision physics, and source music/effects are still unverified; Rotate Rings remains below a substantiated 80–90% fidelity claim.


## 60fps tutorial-to-result timing pass — 2026-12-02

A fresh download of YouTube format 298 from the IOSTouchplayHD recording (`588×1280`, 60fps; video SHA-256 `41a79e76cda16a56d5d2769e6802c125de112719aae725408c82ac7c5a8e2dd8`) allowed a denser check of the Level 1 clear. The separate format 140 M4A hash (`6ae3c17ac455347fc2d514f5c58d583839f85f1f6770402d43da6deb667f38ac`) matches the first-pass audio file exactly. The source remains a third-party capture.

The source tutorial card remains visible at 6.50s and 6.55s, but is hidden by 6.60s. A trophy enters around 6.90s and the Level Complete ribbon is visible at 7.00s. PTS and frame PNG hashes for 5.5667s, 6.50s, 6.55s, 6.60s, 6.65s, 6.90s, and 7.00s are in [`pass-04/frame-ledger.json`](mobile-review-2026-12-02/pass-04/frame-ledger.json).

The local build used to remove the tutorial card at `completeLevel()` (after the final piece fade), around half a second before the source card disappears. It now keeps the card visible for 550ms after `completeLevel()` and hides it before the result modal (which still opens 920ms after completion). This preserves the 135ms score delay, 380ms piece fade, and 1.5s delayed score/result details. The service worker cache is v4; `registration.update()` activated it and CacheStorage contained only `rotate-rings-v4`.

Chrome 158.0.8127.91 CDP touch emulation at 392×854 CSS px / DPR2 dragged the Level 1 green loop from top to left using 34 interpolated touch moves; a replay took about 1.55s, with normal scheduling variation. Score reached 200 during the clear, both loops were gone by +600ms, the tutorial card was still visible at +1000ms, hidden by +1100ms, and the result modal was visible by +1600ms. The new local screenshots and SHA-256 ledger are in [`pass-04`](mobile-review-2026-12-02/pass-04/README.md). This checks the matched transition and touch path, not physical hardware or an automatic whole-frame similarity percentage.

This improves one observable timing gap only. The 3D plastic/metal material, full campaign geometry and physics, and isolated original soundtrack/effect stems remain open. The source audio is still mixed and cannot be reliably separated. Rotate Rings remains **not passed** at the requested 80–90% threshold.

## Later-board source calibration and touch replay — 2026-12-03

- Rechecked the [Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.rotaterings) on 2026-12-03. It currently describes drag-to-rotate, matching openings, layer-by-layer release, D/S shapes, hints and timer-free play. The page describes mechanics but does not publish level blueprints or the release solver.
- Resampled the same third-party 588×1280/60 fps YouTube capture at the first visible Level 9–12 board states: Level 9 at 156.25 s / PTS 2,400,000; Level 10 at 185 s / PTS 2,841,600; Level 11 at 210 s / PTS 3,225,600; and Level 12 at 240 s / PTS 3,686,400. The source-video SHA-256 remains `41a79e76cda16a56d5d2769e6802c125de112719aae725408c82ac7c5a8e2dd8`. Selected decoded PNG hashes and local screenshot hashes are in [`pass-05/frame-comparison.json`](mobile-review-2026-12-03/pass-05/frame-comparison.json); source pixels remain outside Git.
- Replaced the invented Level 9 D/S/triangle board and the generic Level 10–12 templates with separate source-positioned boards. Source piece counts at the selected frames are 10, 8, 8 and 10; local counts now match. Level 10 reproduces its six loops and two bent hooks, Level 11's seven loops plus red U lock, and Level 12's six loops with four metal-coupled rods. Later material scale and fitting size were reduced only for these layouts.
- Compared unmodified 588×1280 source and Chrome PNGs directly, with no crop or color correction. Whole-frame RGB MAE is 12.38–18.10; board-only MAE is 18.13–27.75. The whole-frame fraction within max-channel Δ16 is 83.2–86.7%, heavily weighted by the matching background; board-only fractions are 72.7–78.3%. These are image diagnostics, not similarity percentages.
- Chrome 158 mobile touch emulation at 392×853 CSS px / DPR1.5 replayed two Level 10 releases. The red rail cleared for 100 points; an early blue-ring attempt remained blocked by the orange hook and displayed the source-like blocker toast; releasing the hook raised the score to 200. The replay left six pieces and emitted no runtime error. Full traces and local screenshots are in [`pass-05`](mobile-review-2026-12-03/pass-05/README.md).
- The service-worker cache is now v6. With HTTP cache disabled, the active `rotate-rings-v6` worker loaded a fresh Level 1 navigation at 392×853 / DPR1.5 while Chrome network emulation was offline, including `styles.css` and `game.js` ([`service-worker-replay.json`](mobile-review-2026-12-03/pass-05/service-worker-replay.json)). The saved level is retained across the new board data, while a mismatched saved run is reset so removed piece IDs cannot leak into redesigned Levels 9–12. This pass did not replay Levels 9, 11 or 12 through touch, nor a full Level 10 win. Levels 5–8 and later levels remain generated designs, and the hierarchy is an approximation because source collision rules are unpublished. The mixed source audio cannot isolate music or effects, and there was no physical Android test. Rotate Rings remains **not passed** at the requested 80–90% target.
