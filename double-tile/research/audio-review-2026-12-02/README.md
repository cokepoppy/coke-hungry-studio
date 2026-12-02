# Double Tile audio comparison — 2026-12-02

## Sources

- The source is the third-party [KHG Levels 1–20 recording](https://www.youtube.com/watch?v=SMKgqPO_QaE), not a developer upload. Its M4A was fetched for review and matches the earlier recorded SHA-256 `2482949ef6bd33324a3dce0ea3238ccdab01b8177a29e040e53e4c8373a7780e`. The source file is kept outside the repository.
- The official [Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.mahjong) describes a calm audio/visual theme. A Nov 24, 2026 developer reply on the listing says voice effects can be disabled in Settings ([review thread](https://play.google.com/store/apps/details?id=com.hungrystudio.mahjong&reviewId=060ed0d4-9019-4906-81d0-6154e3bdab56)). The recreation currently has Music and Sound toggles, with synthesized tones and no character voice layer.

## Comparison method

- Decoded the M4A to 44.1 kHz stereo PCM16 with macOS `afconvert`, cropped source time 13.5–19.0 seconds at exact sample indices, and measured 20 ms RMS plus STFT.
- Captured local browser audio from a fresh Level 2 run in Chrome 158 using a `MediaStreamAudioDestinationNode` attached to the game's Web Audio master output. Mobile viewport was 346×640 CSS px, DPR 1; touch input used CDP touch start/end at current tile bounds. The capture contains only the browser Web Audio graph, not a phone speaker or microphone path.
- Local play started at Level 2 and cleared three currently exposed pairs. Observed scores were 0→240→360→520, with `Combo 3` on the third pair. Local match events begin about 0.29, 1.05, and 1.79 seconds after recording began. This is an emulated touch replay on a randomized board, as in the prior Level 2 score calibration; the input order is not proven to match the video.
- The comparison figure normalizes each clip to its own peak. Absolute RMS is not compared because the source recording's capture gain, room/device path, and codec processing are unknown, whereas the local clip is a headless Web Audio tap.

## Findings and limits

The source crop has strong transients at approximately 13.99, 16.20–16.23, 17.09–17.15 and 18.45–18.49 seconds. The first overlaps the visible `+240` pop around 14 s; later bursts occur in the Level 2/Combo 3 segment. The source also contains a continuous mixed bed and dense broadband energy. It is not a clean stem: this analysis cannot assign individual peaks to a tile tap, pair clear, combo, character voice, music or recording artifact.

The local Web Audio capture has repeated, compact, pitched match cues with rising chord components. Its spectral pattern is visibly simpler than the source recording's mixed activity, but this normalized comparison does not establish a sound-quality or exact-loudness delta. Source action times are not fully visible for every transient; direct onset alignment is therefore unavailable. The local 20 ms RMS peaks were about 0.0166 at 0.29 s, 0.0133 at 1.05 s and 0.0134 at 1.79 s. These values only describe the local direct graph tap and are not level-comparable to the source capture. The comparison supports the gap “synthesized match cues do not reproduce an identifiable source voice/effect layer,” not an invented sound formula.

No source audio is bundled into the game. No code sound changes were justified from this mixed recording. To make an exact sound match, the original app or clean isolated music/effect assets are still needed. This second pass does **not** make Double Tile pass the 80–90% target.

## Artifacts

- [`mixed-audio-comparison.png`](mixed-audio-comparison.png) shows source and local 20 ms RMS envelopes and normalized spectrograms. Cyan markers are measured source transients (top) and local match-event times (bottom).
- The source M4A, source WAV crop and local WAV/WebM capture remain in `/tmp` and are not committed. Touch inputs, scores, event times and hashes are summarized in [`mobile-audio-touch-trace.json`](mobile-audio-touch-trace.json). M4A hash matches the existing reference-note entry. The extracted WAV crop SHA-256 is `366d0122d62e811b8245e8d8d764e047aa1541579aa20ba20f1a00561b92f957`; local Web Audio WebM SHA-256 is `9551db16b38763e88de610bf5b10d36fe25cdd616b47755a4b6ea2323e3a11e5`; local decoded 48 kHz WAV SHA-256 is `3343c8c3b02830c4c2e537a0a26dd86818575cf16d673bdf11d10c94d7f55526`.
