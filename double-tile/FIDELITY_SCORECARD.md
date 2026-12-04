# Double Tile — evidence-backed fidelity scorecard

Review date: 2026-12-04 · branch `codex/double-tile`

## Decision

**Not verified at the requested 80–90% level. No whole-game percentage is claimed.** The public store copy establishes pair matching, level progression, Hint and Shuffle, offline play, and a calm audio/visual theme. It does not expose the level maps, general scoring formula, tile rules, or the game screens as pixel data. See the [current Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.mahjong).

## Evidence and remaining deltas

| Area | What has evidence | What still differs or cannot be verified | Confidence |
|---|---|---|---|
| Home, tutorial, result UI | Prior review notes sampled the KHG Levels 1–20 recording at 0–10 s and adjusted hierarchy, tutorial copy/order, result flow, and tutorial score checkpoints. A 346×640 Chrome touch replay reproduced the three tutorial pairs and 720-point result. | The newly recovered source segment ends at 25.329 s and only verifies the opening Level 2 slice. Home/tutorial/result source pixels are not part of this pass's retained PTS set, so no new same-size comparison is claimed for those screens. | Medium for flow; low for pixel match |
| Level 2 board and backdrop | A local deterministic 56-tile board renders at 346×640; the fresh touch trace measures 56 tiles / 26 exposed and a tile union x=55–291, y=94.05–567.22 (DOM bounds, excluding shadows). Eight exact source frames have PTS and SHA-256 evidence. Pass-08 compares the same opening source frame and 346×640 local state before/after the backdrop change. | The source's visible card shadows are approximately x=51–295, y=95–568. The local arrangement still uses a generated grid/pyramid and differs in tile density, overlap, positions, faces and ordering. Opening full-frame RGB MAE improved 55.5030→48.7974; fixed board-crop MAE remains 78.1971 (0–255 channel scale). These are raw error metrics, not similarity percentages. | High for sampled frames; low for full map |
| Pair/cover rules | Store copy confirms tapping identical pairs, planning, Hint and Shuffle. Tutorial footage was previously observed to show upper tiles covering lower tiles and matching edge tiles to free blocked tiles. Touch replay verifies local available-pair clearing and Level 1 progression. | Full source availability/edge rules, all Level 2 tile coordinates, board solvability sequence, and later level layouts are not recovered. The Level 2 seed `15729` is only a deterministic local fixture. | Medium for core loop; low for complete rules |
| Score/combo | PTS-confirmed source frames show Level 2 states `score 0 / Matches 3` at opening; `score 0 / 4` during the first `+240` pop; `240 / 4` settled; `240 / 5` in the second match; and `520 / 4` with COMBO 3 on the third. Local CDP replay now reproduces `score 0→240→240→520`, `Matches 3→4→5→4`, the first pop, second mascot and 200/600/1000 ms Combo frames. | Local increments `[240,0,280]`, the selected tile sequence, effect art and timing curve only fit this sample and do not establish general scoring or animation rules. Later scores/actions are unverified. | High for sample anchors only |
| Boosters/progression | Local Hint/Shuffle controls and Level 1 → 2 progression are touch-reachable. Store copy confirms Hint/Shuffle and hundreds of levels. | Booster costs, rewards, ad gates, exact progression/reward sequence, later board catalog, and current pink-tile/free-turn rules are not established by accessible source footage. Recent store reviews raise those mechanics but do not define them. | Low |
| Art/animation | Eight same-size Level 2 source frames are stored; local first-match +score/mascot and Combo 3 effects are captured at 346×640. The largest artwork targets can now be compared directly. | The local source art remains hand-authored SVG approximation; tile arrangement, original art, card overlap/shadows, mascot drawing, particles and animation curve are still materially different. Board-region error remains high. | Low for visual match |
| Audio | The source recording was previously analyzed as a mixed track. Store developer reply confirms voice effects have a separate setting; local Music, Sound Effects, and Voice Effects controls persist independently. Chrome Web Audio replay verifies the voice gate. | Original source stems, voice lines/timbre, music/effect timing and levels are unavailable. Current Combo 3 voice is nonverbal synthesis and is not a sound match. | Low |
| Mobile input / offline | Chrome 158 CDP touch replay clears three legal Level 2 pairs at 346×640 under the v30 shell; the recorded offline-emulated reload opened 56 tiles. The pass-08 trace records an active v30 worker/cache but `controller:false` at its checkpoint, so service-worker-only offline control is not confirmed. The prior pass-06 replay completes all tutorial pairs at 346×640 and 320×568 offline. | Desktop Headless Chrome touch emulation is not a physical Android handset. Device-specific hit areas/audio output remain unverified. | Medium for browser touch path |

## Current reproducible check

The [pass-08 background pass](research/mobile-review-2026-12-04/pass-08/README.md) includes same-size before/after captures, the exact opening-frame PTS/SHA, raw pixel-error diagnostics, mobile touch replay and audio limits. The [pass-07 source-frame record](research/mobile-review-2026-12-04/pass-07/README.md) retains the full sampled Level 2 sequence and touch evidence. The [pass-06 replay record](research/mobile-review-2026-12-03/pass-06/README.md) covers tutorial flow and compact-width layout; pass-05 retains the earlier Level 1 → Level 2 replay.

## Work needed before a pass decision

1. Recover additional official or recorded footage beyond the partial 25.329-second clip, then transcribe the complete source Level 2 map and successive board states.
2. Tune tile layout, card/art assets, overlap shadows and HUD geometry against exact source frames; the current high board-region error rules out a pass.
3. Replay later legal and failed/mismatched actions, Hint and Shuffle, solvability and level progression against source behavior.
4. Verify contemporary special-tile/bonus rules from source footage or first-party material; compare original music, pair-clear, combo and voice layers, recording unresolved audio if it cannot be isolated.
5. Repeat the touch path on Android Chrome before claiming handset verification.

Only after those comparisons and checks are complete should this game be considered for the 80–90% threshold.
