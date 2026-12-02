# Rotate Rings tutorial-to-result timing — 2026-12-02

## Reference checkpoint

Source: [IOSTouchplayHD's Rotate Rings recording](https://www.youtube.com/watch?v=tJ0kVDFUmQU), a third-party capture, not an official studio upload. A fresh 588×1280 60fps YouTube format 298 download has SHA-256 `41a79e76cda16a56d5d2769e6802c125de112719aae725408c82ac7c5a8e2dd8`; it was kept in `/tmp`, not committed. The separate M4A format 140 hash is `6ae3c17ac455347fc2d514f5c58d583839f85f1f6770402d43da6deb667f38ac`, identical to the audio already logged in `REFERENCE_NOTES.md`.

A 60fps frame-by-frame pass across 3.6–7.2s found a late tutorial-card transition that the earlier 30fps comparison had not isolated. At 6.50s and 6.55s, Level 1 still shows score 200 and the tutorial card after the rings disappear. At 6.60s and 6.65s, the card has gone. A trophy enters around 6.90s; the `Level Complete` ribbon is visible at 7.00s. Source frame PTS and PNG hashes are recorded in `frame-ledger.json`.

The local build previously hid the tutorial card immediately on `completeLevel()`, about 0.5 seconds too early. It now leaves the card up for 550ms after the final release animation and hides it before the result modal at 920ms. Score-at-clear-start, the 380ms piece fade, delayed result details, and the game logic are unchanged. The shell cache is now `rotate-rings-v4`; a normal registration update activated v4 and exposed only the v4 cache in CacheStorage.

## Chrome mobile touch replay

- Browser: Chrome 158.0.8127.91, headless CDP touch emulation; service worker bypassed to make the source edit deterministic.
- Viewport: 392×854 CSS px, DPR 2.
- Started fresh storage, then dragged the Level 1 green loop from its top point around the ring to its left point using 34 interpolated touch moves. Measured drag duration varied between 1.55s and 1.72s across runs due to CDP scheduling.
- After release, score reached 200 while both pieces were in the clearing animation. The board had no remaining pieces by +600ms; the tutorial card remained visible at +600ms and +1000ms, was hidden by +1100ms, and the result modal was open by +1600ms.
- The same replay left 200 score, cleared both interlocked C loops, and opened the trophy/ribbon screen. No JavaScript/runtime error occurred in the recorded run.

Local screenshots from the modified build are `rotate-rings-local-plus-200ms.png`, `rotate-rings-local-plus-600ms.png`, `rotate-rings-local-plus-1000ms.png`, `rotate-rings-local-plus-1100ms.png`, and `rotate-rings-local-plus-1600ms.png`; their SHA-256 hashes are in `mobile-touch-replay.json`. These are local Chrome captures. The downloaded source video/audio are not included in Git.

## Remaining gaps

This pass aligns one transition window, not whole-game fidelity. The molded tube/ring/connector art is still layered SVG approximation; only early levels have close layout observations, while the full source campaign and exact 3D release/collision solver are unavailable. The M4A is the same mixed track: music, gameplay effects, speech, and recording noise cannot be reliably separated, so no source cue is copied or acoustically matched. There was no physical Android phone check. Rotate Rings remains **not passed** at the requested 80–90% threshold.
