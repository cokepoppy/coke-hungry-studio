# Double Tile — evidence-backed fidelity scorecard

Review date: 2026-12-03 · branch `codex/double-tile`

## Decision

**Not verified at the requested 80–90% level. No whole-game percentage is claimed.** The public store copy establishes pair matching, level progression, Hint and Shuffle, offline play, and a calm audio/visual theme. It does not expose the level maps, general scoring formula, tile rules, or the game screens as pixel data. See the [current Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.mahjong).

## Evidence and remaining deltas

| Area | What has evidence | What still differs or cannot be verified | Confidence |
|---|---|---|---|
| Home, tutorial, result UI | Prior review notes sampled the KHG Level 1–20 recording at 0–10 s and adjusted hierarchy, tutorial copy/order, result flow, and score checkpoints. A 346×640 Chrome touch replay reproduced the three tutorial pairs and 720-point result. | Source video and source PNGs are absent in this worktree. No same-size source/local diff can be recomputed now; store screenshot bytes also could not be fetched. | Medium for flow; low for pixel match |
| Level 2 board | A local deterministic 56-tile layered board renders at 346×640. Current measured board box is x=50, y=94.819, w=246, h=508.234. | Exact source tile map and PTS are missing. The earlier ~244px source width is an unretained estimate and is not comparable to the measured local tile union. No IoU or pixel-similarity score is available. | Low |
| Pair/cover rules | Store copy confirms tapping identical pairs, planning, Hint and Shuffle. Tutorial footage was previously observed to show upper tiles covering lower tiles and matching edge tiles to free blocked tiles. Touch replay verifies local available-pair clearing and Level 1 progression. | Full source availability/edge rules, all Level 2 tile coordinates, board solvability sequence, and later level layouts are not recovered. The Level 2 seed `15729` is only a deterministic local fixture. | Medium for core loop; low for complete rules |
| Score/combo | Source timeline/hash ledger records first-pair `+240`/settled 240 at 14–15 s and 520/COMBO 3 at 17 s. The local replay reproduces those two totals and keeps the banner visible around 600 ms, then hidden by ~1,000 ms. | The source frame PNGs are unavailable for pixel review. Local 360 intermediate points and the first three Level 2 pairs are fitted test fixtures, not observed source rules. Character art and animation remain approximations. | Medium for the two anchors only |
| Boosters/progression | Local Hint/Shuffle controls and Level 1 → 2 progression are touch-reachable. Store copy confirms Hint/Shuffle and hundreds of levels. | Booster costs, rewards, ad gates, exact progression/reward sequence, later board catalog, and current pink-tile/free-turn rules are not established by accessible source footage. Recent store reviews raise those mechanics but do not define them. | Low |
| Art/animation | Level 2 holiday illustrations are project-authored SVGs; pair clear and Combo 3 include custom motion. | The source illustration set, exact layer shadows, particles, mascot artwork, and animation curves are not captured as local reference pixels. | Low |
| Audio | The source recording was previously analyzed as a mixed track. Store developer reply confirms voice effects have a separate setting; local Music, Sound Effects, and Voice Effects controls persist independently. Chrome Web Audio replay verifies the voice gate. | Original source stems, voice lines/timbre, music/effect timing and levels are unavailable. Current Combo 3 voice is nonverbal synthesis and is not a sound match. | Low |
| Mobile input / offline | Chrome 158 CDP touch replay clears the tutorial offline at 346×640, then resizes both tutorial reflow states to 320×568. After the responsive fix, all tile and booster bounds stay inside the smaller viewport and the final pair completes at 720 points. | Emulated desktop Chrome is not a physical Android handset. Device-specific hit areas/audio output remain unverified. | Medium for browser touch path |

## Current reproducible check

The [pass-06 replay record](research/mobile-review-2026-12-03/pass-06/README.md) includes offline Service Worker state, touch events, screenshots, hashes, score states, viewport bounds, and exception count. It exposed a real clipping issue in the Level 1 tutorial reflow at 320×568; horizontal positions now scale with the stage width while preserving the 346×640 source-sized coordinates. The [pass-05 replay record](research/mobile-review-2026-12-03/pass-05/README.md) retains the Level 1 → Level 2 score and Combo 3 timing checks.

## Work needed before a pass decision

1. Recover locally viewable, timestamp-accurate source screenshots or a source recording; then compare matching 346×640 states with pixel masks and board/tile boundaries.
2. Transcribe and replay at least the opening source board sequence with legal taps, including failed/mismatched actions and both boosters.
3. Verify the contemporary special-tile/bonus rules from source footage or first-party material before implementing them.
4. Compare identifiable original music, pair-clear, combo, and voice layers. Record any layer that cannot be isolated as unresolved.
5. Repeat the touch path on Android Chrome before claiming handset verification.

Only after those comparisons and checks are complete should this game be considered for the 80–90% threshold.
