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
| 4 s | Level 1, “Tap to select a nut” | `cc5909aa68d71e0f69d228d9d1d44d61d66522277b0a5118584111025c1956bc` |
| 7 s | “Tap to move the nut” | `291a69676f39343fc0061d3d800b17bb5e93a151cc762b4582abec8194ce0500` |
| 11 s | Same-color / empty-bolt rule | `eba0df797cded77abb40e6e278590d8daffa1dcc16db6ad6d4415263d68be1f7` |
| 17 s | “WELL DONE” after sorting | `8e3d0c9966801d902bc7a0807cf12f7d374401f92528f4535a02c1c5e5cc9f5a` |
| 20 s | Screw reward result | `49f81ebaf1b6a72e7254acca241a8873188402620c3e69ecfe1fd34c1c058e32` |
| 24 s | Room restore/hold-to-build transition | `7c39041afc73fe897bffe9d69bf79b6bbde3b0de07ef068c6401163a37c38487` |
| 27 s | Sunlit Lounge home screen | `aa6f5ab91fa51af7b98891c90835daab8b312c6fa3cd5280b8a7214adf11ec47` |
| 37 s | Level 3 board | `74dcc68b6604ff1dca0ffde0a237d3d33bbce6682d3f66d581ccb32a71b4b2e9` |
| 40 s | Level 3 in play | `5a3d1efcdd0de3d381b2d6d4a299fc2f6f3a69c3b39499b1c42f1be790648ffd` |
| 43 s | Completion feedback | `7592de743ce9abc183a2608bb80475cdbbff8bf28a0803b8cab060cefac31056` |

## Observed rules and flow

- At 4–11 s, the tutorial first selects a top nut, then moves it, then states that a nut can only be placed on a nut of its own color. The board also permits an empty bolt. A move transfers one top nut.
- A bolt holds four nuts. Completing a single-color bolt increments the level progress. Complete all colors to clear the level; the 17 s result shows a celebratory “WELL DONE” overlay.
- After the result, the player receives screws (around 20 s), which lead into a room restoration interaction around 24–27 s. This couples sort levels to room decoration, as the store listing describes.
- The Level 3 board at 37–44 s has five bolts, a level/progress header, a gear button, and three bottom controls visually consistent with undo, hint, and add-bolt. The video does not fully explain all booster rules; controls are implemented as common sort-puzzle behavior and labeled accordingly.
- Later sampled levels add colors and bolts: Level 4 shows six bolts; Levels 10–11 show about eight. There is no visible timer in these early screens.
- The top-left circular arrow resembles restart/back at this scale. Its exact behavior was not established, so the web build labels it Restart.

Implementation decisions: level layouts are deterministic per level and generated by reversing legal moves from a solved board, so each generated layout retains a solution path. Capacity is four, the color count grows up to six, and the extra-bolt tool is available. The source footage only shows early levels; generated layouts are an approximation, not extracted original level data.

## Audio review and implementation

The YouTube M4A review track is 725.2027 s, stereo AAC at 22,050 Hz; M4A SHA-256 `46c8b1020eb6523da071ffabe4636b94203b7bf64bc870809f9e88246b26832f`. The decoded stereo PCM WAV used in the audit has SHA-256 `eb8e3db9949d9bdf480c2aeed3ad696d69a125100945ee6a61769a27a32cbec7`, 22,050 Hz, and 725.2027 s. A 40 ms hop audit reports global RMS median 0.0320385, p95 0.09846278, and max 0.24261796, with 40 candidate loud events. These are mixed-video levels, not isolated app stems.

Candidate transients recur near 19.60, 42.44, 65.32, 67.32, 85.76, 103.68, 120.36, and 123.00 s. The soundtrack mixes music, effects, and possible video-level treatment; timing coincidence alone does not identify which sound is an in-game cue. Therefore `audio.js` synthesizes original soft looping tones and separate selection, move, invalid-move, sorted-stack, hint, build, and win cues with Web Audio. Music/effects have separate settings. These are functional approximations, not copied recordings or a claim of exact note transcription.

## Limits

The source provides no developer-authored rules document or official play-through channel footage in this audit. The full stage catalog, room catalog, exact economy, booster costs, all sound stems, and precise original animation timings remain unknown. Core sorting, level completion/reward loop, responsive portrait UI, and original synthesized feedback are implemented; 3D art is represented by CSS and inline SVG.
