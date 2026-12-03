# Double Tile! — Mahjong Puzzle

Mobile-first web recreation of a layered pair-matching tile puzzle, tuned for portrait Chrome.

## Run

From the repository root:

~~~sh
python3 -m http.server 4173
~~~

Open http://localhost:4173/double-tile/ in mobile Chrome. The page is designed to work offline after its first successful load.

## Gameplay slice

- Tap two identical exposed tiles to clear the pair. Upper tiles cover the tiles below them; matching them reveals the lower layer.
- Progress through authored first levels and generated later boards. Local progress, score record, coins, boosters, and audio settings persist in the browser.
- Hint points to an available pair. Shuffle creates new pairs and guarantees an exposed match.
- Pair clears use a short lift, flash, and burst animation with score, combo, vibration, and original synthesized audio feedback. Music, ordinary sound effects, and the generated Combo 3 voice-like cue have separate controls.

The store listing confirms pair matching, level progression, and Hint/Shuffle boosters; the tutorial footage demonstrates that upper tiles unlock lower ones. The first pass compared the home screen, three-pair tutorial, result screen, and Level 2 stack against sampled video frames. The first tutorial's stable score steps and instruction sequence, home/victory hierarchy, and Level 2 board footprint have been adjusted to the observed footage. A follow-up mobile-touch pass calibrated the first Level 2 score and third-match total to the sampled 240-point and 520-point anchors. Level 2 now has a deterministic local replay fixture, and the Combo 3 character layer stays visible through the sampled 600 ms window. This is a frame-calibrated sample, not a recovered source board or general scoring formula. Exact later level data and special-tile logic are not published.

**Fidelity status: Not passed for the requested 80–90% target.** The first-level flow and key screen layouts now track sampled footage more closely. Holiday tile faces are original SVG approximations; later level data, exact tile positions, and source-matched audio remain incomplete.

See [FIDELITY_SCORECARD.md](FIDELITY_SCORECARD.md) for the current evidence-backed gap ledger and pass criteria. The Dec 3 [pass-05 replay](research/mobile-review-2026-12-03/pass-05/README.md) reruns the Level 1 → Level 2 mobile-touch slice and corrects a timing race in the replay harness; it does not add new source-frame pixels or establish whole-game fidelity.

## Research

The Dec 3 [pass-06 responsive/offline replay](research/mobile-review-2026-12-03/pass-06/README.md) fixes clipped Level 1 tutorial tiles at 320 px width, preserves the existing 346×640 layout, and completes all three tutorial pairs offline at both sizes.

See [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for first-party references, sampled video timestamps, SHA-256 records, gameplay observations, audio limits, and the two-day scope boundary. The second-pass mixed-source audio check is documented in [research/audio-review-2026-12-02/](research/audio-review-2026-12-02/README.md).

The Dec 2 Chrome mobile-emulation touch check and saved comparison screenshots are in [research/mobile-review-2026-12-02/](research/mobile-review-2026-12-02/README.md). The Dec 3 deterministic Level 2 replay and animation timing check are in [research/mobile-review-2026-12-03/pass-03/](research/mobile-review-2026-12-03/pass-03/README.md). They make the sampled sequence repeatable and align Combo 3 visibility at two timestamps; the game is still **not verified at 80–90% fidelity**.

The Dec 3 [pass-04 voice-settings replay](research/mobile-review-2026-12-03/pass-04/README.md) adds the store-documented independent Voice Effects control and verifies its touch state, persistence, and Combo 3 Web Audio gate. The cue is generated and nonverbal because source voice audio cannot be separated from the YouTube mix; this is not a sound match.
