# Classic video frame ledger

These CSV and JSON files record requested/decoded timestamps and SHA-256 hashes for frames sampled from BDP Droid's public gameplay upload. No video or frame image files are bundled.

- `0-60s-2fps/`: the first 60 seconds sampled every two seconds.
- `60-580s-20s/`: a coarse pass across the rest of the 579.6-second upload.
- `7-10s-30fps/`: a dense pass around a clear animation. This window contains an apparent scene/score discontinuity near 7–8 seconds, so compare individual frames instead of treating the entire window as one continuous round.

Source URL and video hash are included in each manifest. The observations and the limits on Journey/audio evidence are in the [reference notes](../REFERENCE_NOTES.md).
