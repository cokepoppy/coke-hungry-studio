# Block Blast Adventure video audit

Reference: [Block Blast! – Adventure Mode Series Level 1–10](https://www.youtube.com/watch?v=xVpOH2LS8yM), Nova’s Puzzle Den (third-party, 2026-03-06).

- Captured segment: 0–60 seconds, sampled every 2 seconds.
- Video: 1920×1080 landscape upload, 1080p AVC download; SHA-256 `d9dc229c8edd709cdc39789532a7177df177bf541cdde271f9a8e6b4a9c50b58`.
- Audio: AAC, 44.1 kHz stereo; SHA-256 `9a22cd7402b12649bda5918e4f85ee9567336fdb92bb3ee38f1387a3b91ba049`.
- AVFoundation frame track timescale: 11,974. The manifest records actual media time, PTS, and PNG hashes for all 31 extracted frames.
- The media and PNGs are not committed. The CSV/manifest preserve the source identity and review points without redistributing the recording.

## Reproduce the sample

With the source file available locally on macOS:

```sh
swift tools/extract_video_window.swift /path/to/adventure-video.mp4 0 60 2 /tmp/block-blast-adventure-frames
```

For a move transition, use a shorter window and dense step, for example `19.5 20.5 0.033333`. For audio, keep the video timestamp as the shared reference and note the cue onset/offset separately; this upload has a mixed track, so it cannot identify clean music and effect stems.

## Review notes

| Time | Evidence |
|---:|---|
| 4 s | Home menu has Adventure and Classic buttons. |
| 6 s | Adventure intro, “Take part in the Adventure and win the trophy,” block silhouette, Level 1 CTA. |
| 10 s | 10×10 board; eight red prefilled cells; objective progress 0/128; opening tray has a 2×3 rectangle, 4-bar, and 5-bar. |
| 12 s | First 2×3 placement; progress reads 6. |
| 20 s | Clear flash appears on filled row; progress reads 20. |
| 22 s | The subsequent state reads 53, confirming that clear events affect objective progress, without exposing the scoring formula. |
| 34 s | Progress 128, reward overlay “Unbelievable! Perfect!” |
| 40–42 s | Next level shows a blue diamond objective of 6 and gold blocks. Gem placement/collection rules remain partially obscured. |
| 60 s | “Well Done!” result in the second level. |

The playable build follows the observed Level 1 setup and first hand. Its line-clear progress bonus is a local approximation; Level 2 gem positions and clear-to-collect behavior are inferred, not confirmed by the short captured section.
