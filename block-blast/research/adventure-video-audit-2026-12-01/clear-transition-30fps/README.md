# Level 1 clear event at 30 fps

Reference: [Block Blast! – Adventure Mode Series Level 1–10](https://www.youtube.com/watch?v=xVpOH2LS8yM), third-party walkthrough. Source MP4 SHA-256: `d9dc229c8edd709cdc39789532a7177df177bf541cdde271f9a8e6b4a9c50b58`; mixed AAC SHA-256: `9a22cd7402b12649bda5918e4f85ee9567336fdb92bb3ee38f1387a3b91ba049`.

The extractor sampled 43 frames from requested 20.200–21.600 seconds at 1/30-second intervals. `manifest.json` records requested and actual media times, source PTS, and the SHA-256 of each saved PNG. PNGs and audio/video source files are not committed.

## Evidence

- At 20.0 seconds the progress HUD shows 20.
- At requested 20.799994 s (actual 20.778353 s, source PTS 248800; frame PNG SHA-256 `8b7fe31683e4d7059d6116cf0086bbebb805c95262d5e536d3ccc9f390f03fe2`), both bottom rows are full.
- At requested 20.833327 s (actual 20.811759 s, source PTS 249200; frame PNG SHA-256 `a242c56588e77354701af60ff3e2bb10ff21896961c3aa70c1e513f33493b8de`), both bottom rows remain visible and a few pink clear sparkles begin below the board. By PTS 251200 the two rows are covered by red clear bands and fragments while the progress reaches 53; the reward remains over the bands at PTS 253600. By actual 21.413062 s (PTS 256400) the rows are empty while the next piece is being dragged, about 0.60 s after the first sampled clear sparkles. The source-anchored local replay is documented in [pass 05](../../local-review-2026-12-03/pass-05/REVIEW.md).
- At requested 21.199990 s (actual 21.179222 s, source PTS 253600; frame PNG SHA-256 `ac140810fd7e442fb14b6784f30ab0c13984b3dba423e10d4d6bf0e31ed09795`), the reward shows `30` and `Good!` with three thumbs-up icons. By about 21.5 seconds the progress HUD reads 53.
- A three-cell piece was placed during the sequence. `20 + 3 + 30 = 53` matches the HUD, even though **two rows** clear. This refutes the earlier single-row interpretation and the 30-points-per-line model for this observed move. The local build now applies one 30-point reward per Adventure clear action for this sampled path; rewards for other Adventure events remain unverified.
- Comparing the 10.0-second frame at full resolution shows eight columns and eight rows. Earlier notes and the first implementation mistakenly called this board 10×10.

For recreation, keep the source video locally and run:

```sh
swift tools/extract_video_window.swift /path/to/adventure-video.mp4 20.2 21.6 0.033333 /tmp/block-blast-adventure-clear
```

The source audio is a mixed gameplay track. Its exact transient cues cannot be separated into music and game-effect stems from this recording.
