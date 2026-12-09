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

The store listing confirms pair matching, level progression, and Hint/Shuffle boosters; the tutorial footage demonstrates that upper tiles unlock lower ones. The first pass compared the home screen, three-pair tutorial, result screen, and Level 2 stack against sampled video frames. The first tutorial's stable score steps and instruction sequence, home/victory hierarchy, and Level 2 board footprint have been adjusted to the observed footage. The Dec 4 [pass-07 source-frame review](research/mobile-review-2026-12-04/pass-07/README.md) recovered exact PTS for the first Level 2 sequence and corrected the calibrated score/HUD states to `0 → 240 → 240 → 520` and `3 → 4 → 5 → 4`. It also fixes a Level 2 render error and retunes its tile geometry and match reward timing. This remains a sampled trace, not a recovered board map or general scoring formula. Exact later level data and special-tile logic are not published.

The Dec 4 [pass-08 background calibration](research/mobile-review-2026-12-04/pass-08/README.md) darkens the Level 2 screen edges and aligns its wood tone to the exact opening source frame. [Pass 10](research/mobile-review-2026-12-04/pass-10/README.md) reconstructs eight manually annotated front cards. [Pass 11](research/mobile-review-2026-12-06/pass-11/README.md) assigns additional identifiable source-frame faces and two theme-specific SVGs. [Pass 12](research/mobile-review-2026-12-06/pass-12/README.md) adds 39 per-card visible-source geometry/face entries and adjusts the irregular front stack and cover estimates; same-frame 346×640 board RGB MAE moves 75.2369→72.9353 and tile-footprint MAE 79.7715→77.2855. These are pixel-error diagnostics, not similarity percentages. The remaining face order, tile artwork, exact source cover graph and later boards remain unresolved.

[Pass 13](research/mobile-review-2026-12-06/pass-13/README.md) adds four direct source-frame crops for the Level 2 top cap cards. [Passes 14–16](research/mobile-review-2026-12-07/pass-16/README.md) progressively map the visible stack; [Pass 17](research/mobile-review-2026-12-08/pass-17/README.md) adds crop anchors for the remaining 17 local fixtures, reducing same-frame 346×640 board RGB MAE `27.9631→16.2087` and full-frame MAE `20.2807→13.6085`. The opening now draws source pixels for all 56 local fixtures (48 screenshot-state crops, 8 isolated crops), but the 17 added faces are unidentified and crop seams/neighbor pixels remain visible. These are pixel-error diagnostics, not similarity percentages; the hidden cover graph remains different or inferred.

**Fidelity status: Not passed for the requested 80–90% target.** Pass 17 improves one Level 2 opening frame and touch-tests a source-framed pair at 390×844, including a v45 offline reload. The 17 added board face identities, exact level maps, later progression, physical Android behavior, source-matched animation and original mixed source audio remain incomplete or unverified.

See [FIDELITY_SCORECARD.md](FIDELITY_SCORECARD.md) for the current evidence-backed gap ledger and pass criteria. The Dec 3 [pass-05 replay](research/mobile-review-2026-12-03/pass-05/README.md) reruns the Level 1 → Level 2 mobile-touch slice and corrects a timing race in the replay harness; it does not add new source-frame pixels or establish whole-game fidelity.

## Research

The Dec 8 [pass-17 source-frame coverage replay](research/mobile-review-2026-12-08/pass-17/README.md) records all 56 fixture crop states, native-size comparison, 390×844 touch pair, and v45 offline run. [Pass 16](research/mobile-review-2026-12-07/pass-16/README.md) and Passes [13](research/mobile-review-2026-12-06/pass-13/README.md), [14](research/mobile-review-2026-12-07/pass-14/README.md), and [15](research/mobile-review-2026-12-07/pass-15/README.md) retain preceding crop and layout work. The Dec 6 [pass-12 source-layout replay](research/mobile-review-2026-12-06/pass-12/README.md) records the visible-card map and 390×844 touch sequence. [Pass 11](research/mobile-review-2026-12-06/pass-11/README.md) retains the preceding face map; the Dec 4 [pass-10 front-stack pass](research/mobile-review-2026-12-04/pass-10/README.md) retains the eight-card mapping and v34 offline check. Pass-07 retains the earlier tile geometry, HUD, score and combo evidence. The Dec 3 [pass-06 responsive/offline replay](research/mobile-review-2026-12-03/pass-06/README.md) fixes clipped Level 1 tutorial tiles at 320 px width and completes all three tutorial pairs offline at both sizes.

See [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for first-party references, sampled video timestamps, SHA-256 records, gameplay observations, audio limits, and the two-day scope boundary. The second-pass mixed-source audio check is documented in [research/audio-review-2026-12-02/](research/audio-review-2026-12-02/README.md).

The Dec 2 Chrome mobile-emulation touch check and saved comparison screenshots are in [research/mobile-review-2026-12-02/](research/mobile-review-2026-12-02/README.md). The Dec 3 deterministic Level 2 replay and animation timing check are in [research/mobile-review-2026-12-03/pass-03/](research/mobile-review-2026-12-03/pass-03/README.md). They make the sampled sequence repeatable and align Combo 3 visibility at two timestamps; the game is still **not verified at 80–90% fidelity**.

The Dec 3 [pass-04 voice-settings replay](research/mobile-review-2026-12-03/pass-04/README.md) adds the store-documented independent Voice Effects control and verifies its touch state, persistence, and Combo 3 Web Audio gate. The cue is generated and nonverbal because source voice audio cannot be separated from the YouTube mix; this is not a sound match.
