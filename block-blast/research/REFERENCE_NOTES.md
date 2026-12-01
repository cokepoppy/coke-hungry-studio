# Block Blast! reference notes

Research date: 2026-11-30
Implementation branch: codex/block-blast

## First-party references

- [Official Block Blast! site](https://www.blockblast.com/) describes drag-and-drop block play, a relaxing puzzle loop, and multiple experiences including classic-style and adventure-driven play.
- [Apple App Store listing](https://apps.apple.com/us/app/block-blast/id1617391485) says to place colored blocks on an 8×8 board, complete rows or columns, plan for multi-line clears and combos, and lists Adventure and daily puzzle features.
- [Google Play listing](https://play.google.com/store/apps/details?id=com.block.juggle&hl=en_US) describes an 8×8 board, drag placement, row/column clears, combos, and daily puzzle goals. The listing displayed version 7.6.6 on 2026-11-30.
- [Official Block Blast! YouTube channel](https://www.youtube.com/@BlockBlastOfficial) is verified and identifies itself as the game's official channel.
- [“Challenging the highest score in 60s”](https://www.youtube.com/watch?v=v1fSYaYFghE) is a 60-second official channel clip. It is useful for the board, blocks, HUD, line-clear animation, and combo feedback. It is a timed challenge edit rather than an ordinary Classic playthrough.

## Video review record

Temporary source copies are in /tmp/block-blast-research/ and are not tracked by Git.

- Video: v1fSYaYFghE, uploaded 2024-09-03, 60 seconds, 1080×1920, 30 fps.
- Video-only MP4 SHA-256: 57d438a879d984f98e038bec6dcda1e32dfa03f3e8d98b12e944336e22b3b045.
- Audio-only M4A SHA-256: e082a79027501f5ec67ee8274ffa4eb7ee16a0138de78dcecc96349412a3da72.
- Decoded 44.1 kHz stereo WAV SHA-256: 8e431e812fc94ec5c50b0de4cc48fa06f3646ce358888d3f18c8ef81fec9097f.
- A 0.5-second review pass extracted 121 frames. Its manifest and contact sheets remain in the temporary research folder.
- Dense 30 fps passes cover 26.5–28.5 s and 29.5–31.5 s. The PNG hashes, actual media times, and PTS are in each temporary manifest.json.

## Observations

- The board is 8×8, dark navy, and nearly full-screen width in portrait. The playable cells are small raised cubes with rounded/beveled edges and bright cyan, blue, green, orange, yellow, red, and purple fills.
- The visible HUD puts the crown/best score at top-left, settings at top-right, a large changing score above the board, and three pieces in a tray below it.
- This challenge video adds a 60-second timer and a “Challenging the highest score in 60s” banner. Those are treated as challenge-only controls, not part of the Classic screen.
- At about 26.93 s a vertical line-clear beam starts; the affected cells shrink/fade over roughly 0.2–0.3 s. A score increase follows, and “Combo 7” is visible by about 27.53 s.
- In the next sequence, “Combo 8” appears around 30.0 s, a +90 score popup appears around 30.3 s, “Combo 10” around 30.57 s, and +220 Good! around 30.83 s. These are timing observations from one edited challenge clip, not a universal timing contract.
- Store text confirms that rows and columns clear and combos reward planning. It does not publish the complete scoring formula, so exact score multipliers remain unverified. The playable implementation uses 1 point per placed block, 80 per cleared row or column, and 10 bonus points per consecutive clear after the first.

## Audio limits

The clip contains a mixed 44.1 kHz stereo track. Strong RMS windows near 26.71 s, 27.25 s, 28.08 s, 30.24–30.36 s, and 31.07–31.16 s overlap the reviewed action windows, but the promo mix does not isolate game effects from music and edit sound design. The observed loudness alone cannot identify which cue belongs to placement, line clear, or combo.

The web version therefore schedules original short Web Audio cues at the observed action points and provides a quiet original ambient loop. The procedural sounds match the broad bright/chiming character and short event timing without reusing the captured recording. A clean in-game audio source has not yet been found.

## Fidelity pass — 2026-12-01

Compared the mobile build with official source frames at 27.133 s and 29.5–30.5 s. The updated Classic surface uses a flatter royal-blue background, a flat dark 8×8 grid, harder beveled block faces, a pink-purple score glow, and an unboxed piece tray. The 60-second banner and timer remain excluded from Classic because the source recording labels them as a challenge event.

At a 390×844 browser viewport, dragging a four-cell bar onto the board placed it and updated the score to 4. A separate 3×3 placement produced 9 points. These are interaction checks in browser emulation; the exact official score formula, block distribution, Adventure/Daily flows, and isolated source audio remain unverified. See the game README for the current limit.
