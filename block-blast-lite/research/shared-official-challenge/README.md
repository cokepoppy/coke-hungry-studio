# Shared official gameplay clip: clear and combo windows

Source: [“Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE), official Block Blast channel. This clip is used only as evidence for the shared Classic block-puzzle loop; it is a timed challenge edit, not a Lite-specific playthrough.

The local video copy used for frame review has SHA-256 `57d438a879d984f98e038bec6dcda1e32dfa03f3e8d98b12e944336e22b3b045`. The mixed AAC track has SHA-256 `e082a79027501f5ec67ee8274ffa4eb7ee16a0138de78dcecc96349412a3da72`. Source media and extracted PNGs are not committed.

## Captured windows

- `clear/`: 61 sampled frames across 26.5–28.5 seconds, nominally 30 fps. The visible vertical clear beam begins around 26.93 seconds; affected cells shrink and fade over roughly 0.2–0.3 seconds. “Combo 7” is visible around 27.53 seconds.
- `combo/`: 61 sampled frames across 29.5–31.5 seconds, nominally 30 fps. “Combo 8” appears around 30.0 seconds, a `+90` popup around 30.3 seconds, “Combo 10” around 30.57 seconds, and `+220 Good!` around 30.83 seconds.

Each directory's `manifest.json` records requested/actual media times, source PTS, and a SHA-256 for each extracted PNG; `frames.csv` is the compact ledger. The mixed soundtrack overlaps the action, so these windows cannot isolate the original game effects from music or video-edit sound design. Do not tune a Lite-specific sound claim from this clip.

To reproduce a window when the source MP4 is available locally:

```sh
swift tools/extract_video_window.swift /path/to/blockblast-official-1080p.mp4 26.5 28.5 0.033333 /tmp/block-blast-lite-clear
swift tools/extract_video_window.swift /path/to/blockblast-official-1080p.mp4 29.5 31.5 0.033333 /tmp/block-blast-lite-combo
```
