# Level 1 clear event at 30 fps

Reference: [Block Blast! – Adventure Mode Series Level 1–10](https://www.youtube.com/watch?v=xVpOH2LS8yM), third-party walkthrough. Source MP4 SHA-256: `d9dc229c8edd709cdc39789532a7177df177bf541cdde271f9a8e6b4a9c50b58`; mixed AAC SHA-256: `9a22cd7402b12649bda5918e4f85ee9567336fdb92bb3ee38f1387a3b91ba049`.

The extractor sampled 43 frames from requested 20.200–21.600 seconds at 1/30-second intervals. `manifest.json` records requested and actual media times, source PTS, and the SHA-256 of each saved PNG. PNGs and audio/video source files are not committed.

## Evidence

- At 20.0 seconds the progress HUD shows 20.
- At 20.83–21.2 seconds, a red line-clear flash and blocks dissolving are visible; the effect lasts roughly 0.38 seconds.
- The reward animation shows `30`, `Good!`, and thumbs-up icons. By about 21.5 seconds the progress HUD reads 53.
- A three-cell piece was placed during that sequence. `20 + 3 + 30 = 53` matches the observed HUD. The implementation adopts a 30-point bonus for this one-line event, while multiple lines, combo streaks, and other progress rules remain unverified.
- Comparing the 10.0-second frame at full resolution shows eight columns and eight rows. Earlier notes and the first implementation mistakenly called this board 10×10.

For recreation, keep the source video locally and run:

```sh
swift tools/extract_video_window.swift /path/to/adventure-video.mp4 20.2 21.6 0.033333 /tmp/block-blast-adventure-clear
```

The source audio is a mixed gameplay track. Its exact transient cues cannot be separated into music and game-effect stems from this recording.
