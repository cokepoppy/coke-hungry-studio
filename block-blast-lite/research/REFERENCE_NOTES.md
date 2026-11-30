# Block Blast Lite reference notes

Research date: 2026-11-30
Implementation branch: codex/block-blast-lite

## First-party references

- [Hungry Studio official site](https://www.hungrystudio.com/home) identifies Block Blast as a studio game.
- [Block Blast Lite Google Play listing](https://play.google.com/store/apps/details?id=com.blockblast.lite&hl=en_US) calls Lite the official lightweight version and describes the same 8×8 board, drag-and-drop placement, row/column clears, combos, offline play, and high-score loop. The listing displayed a Nov 20, 2026 update on the research date.
- [Official Block Blast! YouTube channel](https://www.youtube.com/@BlockBlastOfficial) is the first-party video source. No Lite-specific gameplay upload was found during this research pass.
- [“Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE) is a 60-second official Block Blast clip used for shared gameplay behavior and animation timing. It is a timed challenge edit rather than an ordinary Classic playthrough.
- Official developer replies on the Lite listing (Nov 20 and Nov 23, 2026) say a Beta control in the top-right opens a custom photo option. This supports adding a photo-based block skin; exact interaction and presentation are not visible in the cited footage.

## Shared gameplay video review record

Temporary source copies are in /tmp/block-blast-research/ and are not tracked by Git.

- Video: v1fSYaYFghE, uploaded 2024-09-03, 60 seconds, 1080×1920, 30 fps.
- Video-only MP4 SHA-256: 57d438a879d984f98e038bec6dcda1e32dfa03f3e8d98b12e944336e22b3b045.
- Audio-only M4A SHA-256: e082a79027501f5ec67ee8274ffa4eb7ee16a0138de78dcecc96349412a3da72.
- Decoded 44.1 kHz stereo WAV SHA-256: 8e431e812fc94ec5c50b0de4cc48fa06f3646ce358888d3f18c8ef81fec9097f.
- A 0.5-second review pass extracted 121 frames. Its manifest and contact sheets remain in the temporary research folder.
- Dense 30 fps passes cover 26.5–28.5 s and 29.5–31.5 s. The PNG hashes, actual media times, and PTS are in each temporary manifest.json.

## Lite listing and shared gameplay observations

- The board is 8×8, dark navy, and nearly full-screen width in portrait. The playable cells are small raised cubes with rounded/beveled edges and bright cyan, blue, green, orange, yellow, red, and purple fills.
- The visible HUD puts the crown/best score at top-left, settings at top-right, a large changing score above the board, and three pieces in a tray below it.
- The Lite listing says the same full gameplay is kept while reducing app size and optimizing startup/performance. It does not specify different board rules or a separate progression mode.
- This challenge video adds a 60-second timer and a “Challenging the highest score in 60s” banner. Those are treated as challenge-only controls, not part of the Classic screen.
- At about 26.93 s a vertical line-clear beam starts; the affected cells shrink/fade over roughly 0.2–0.3 s. A score increase follows, and “Combo 7” is visible by about 27.53 s.
- In the next sequence, “Combo 8” appears around 30.0 s, a +90 score popup appears around 30.3 s, “Combo 10” around 30.57 s, and +220 Good! around 30.83 s. These are timing observations from one edited challenge clip, not a universal timing contract.
- Store text confirms that rows and columns clear and combos reward planning. It does not publish the complete scoring formula, so exact score multipliers remain unverified. The playable implementation uses 1 point per placed block, 80 per cleared row or column, and 10 bonus points per consecutive clear after the first.

## Audio limits

The clip contains a mixed 44.1 kHz stereo track. Strong RMS windows near 26.71 s, 27.25 s, 28.08 s, 30.24–30.36 s, and 31.07–31.16 s overlap the reviewed action windows, but the promo mix does not isolate game effects from music and edit sound design. The observed loudness alone cannot identify which cue belongs to placement, line clear, or combo.

The web version therefore schedules original short Web Audio cues at the observed action points and provides a quiet original ambient loop. The procedural sounds match the broad bright/chiming character and short event timing without reusing the captured recording. A clean in-game audio source has not yet been found.
