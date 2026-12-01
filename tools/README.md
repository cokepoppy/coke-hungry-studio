# Video frame review utility

`extract_video_window.swift` uses macOS AVFoundation to request frames at zero time tolerance and writes PNGs plus `frames.csv` and `manifest.json`. Each frame record includes its requested and actual media time, source PTS, time scale, and SHA-256. The manifest also records the input video dimensions and hash.

```sh
swift tools/extract_video_window.swift input.mp4 26.5 28.5 0.033333 /tmp/game-frame-review
```

Use a coarse sample first to map menu/game/result screens, then sample densely around a move, clear, transition, or audio cue. Keep the source recording outside the repository; commit the timestamp/hash ledger and observations, not copyrighted gameplay video or screenshots.
