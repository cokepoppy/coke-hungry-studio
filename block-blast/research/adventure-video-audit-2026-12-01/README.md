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
| 10 s | 8×8 board; eight red prefilled cells; objective progress 0/128; opening tray has a 2×3 rectangle, 4-bar, and 5-bar. |
| 12 s | First 2×3 placement; progress reads 6. |
| 20 s | Progress reads 20 before the next placement and clear. |
| 20.83–21.60 s | Dense 30 fps review shows the red clear animation, the `30 Good!` reward and thumbs-up icons; progress ends at 53. The placed piece has 3 cells, so this event is consistent with +3 placement progress and +30 clear reward. Other line counts and streaks remain unverified. |
| 34 s | Progress 128, reward overlay “Unbelievable! Perfect!” |
| 40–42 s | Next level shows a blue diamond objective of 6 and gold blocks. Gem placement/collection rules remain partially obscured. |
| 60 s | “Well Done!” result in the second level. |

The earlier playable build had a 10×10 board and incorrect seed coordinates; that was not a faithful reproduction. The corrected build now uses the observed 8×8 geometry and seed positions. A 2026-12-03 recheck found the sampled Level 1 reward comes from two rows clearing together for one `30` bonus, not one row at 30 points each; the mobile replay and source-frame details are in the [reference notes](../../REFERENCE_NOTES.md). Level 2 gem positions and clear-to-collect behavior are still inferred. The dense transition evidence is in `clear-transition-30fps/`; the source media and PNGs stay outside the repository.
