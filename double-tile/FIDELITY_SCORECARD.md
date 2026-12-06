# Double Tile — evidence-backed fidelity scorecard

Review date: 2026-12-06 · branch `codex/double-tile`

## Decision

**Not verified at the requested 80–90% level. No whole-game percentage is claimed.** The public store copy establishes pair matching, level progression, Hint and Shuffle, offline play, and a calm audio/visual theme. It does not expose the level maps, general scoring formula, tile rules, or the game screens as pixel data. See the [current Google Play listing](https://play.google.com/store/apps/details?id=com.hungrystudio.mahjong).

## Evidence and remaining deltas

| Area | What has evidence | What still differs or cannot be verified | Confidence |
|---|---|---|---|
| Home, tutorial, result UI | Prior review notes sampled the KHG Levels 1–20 recording at 0–10 s and adjusted hierarchy, tutorial copy/order, result flow, and tutorial score checkpoints. A 346×640 Chrome touch replay reproduced the three tutorial pairs and 720-point result. | The newly recovered source segment ends at 25.329 s and only verifies the opening Level 2 slice. Home/tutorial/result source pixels are not part of this pass's retained PTS set, so no new same-size comparison is claimed for those screens. | Medium for flow; low for pixel match |
| Level 2 board and backdrop | A local deterministic 56-tile board renders at 346×640. Pass 12's fresh 390×844 touch trace measures 56 tiles / 25 exposed at the opening; its 346×640 DOM tile union is x=50.0–295.5, y=94.10–567.10. Eight source frames carry PTS/SHA-256 evidence. Pass 10 annotates eight front cards; Pass 11 maps additional faces. [Pass 12](research/mobile-review-2026-12-06/pass-12/README.md) records 39 visible-card face/rect/confidence entries against the same PTS `1141349/90000` (third-party KHG video); board RGB MAE improves `75.2369→72.9353`, tile-footprint `79.7715→77.2855`, and mapped-lower-stack MAE `82.5464→79.2408`. | The board crop remains `72.9353/255`. Remaining faces/order, exact hidden positions, original artwork and the full source board are materially different or unreadable. Metrics are raw diagnostics, not similarity percentages. | High for cited frame; low for full map |
| Pair/cover rules | Store copy confirms tapping identical pairs, planning, Hint and Shuffle. Tutorial footage shows upper tiles covering lower tiles. Pass 12 estimates Level 2 blocking from visible source rectangle intersections and checks a three-pair touch path. | The hidden source tile identities and exact cover/edge graph remain unknown. Geometry-based blockers are approximations, and the Level 2 seed `15729` is only a deterministic local fixture. | Medium for core loop; low for complete rules |
| Score/combo | PTS-confirmed source frames show Level 2 states `score 0 / Matches 3` at opening; `score 0 / 4` during the first `+240` pop; `240 / 4` settled; `240 / 5` in the second match; and `520 / 4` with COMBO 3 on the third. Local CDP replay now reproduces `score 0→240→240→520`, `Matches 3→4→5→4`, the first pop, second mascot and 200/600/1000 ms Combo frames. | Local increments `[240,0,280]`, the selected tile sequence, effect art and timing curve only fit this sample and do not establish general scoring or animation rules. Later scores/actions are unverified. | High for sample anchors only |
| Boosters/progression | Local Hint/Shuffle controls and Level 1 → 2 progression are touch-reachable. Store copy confirms Hint/Shuffle and hundreds of levels. | Booster costs, rewards, ad gates, exact progression/reward sequence, later board catalog, and current pink-tile/free-turn rules are not established by accessible source footage. Recent store reviews raise those mechanics but do not define them. | Low |
| Art/animation | Eight same-size Level 2 source frames are stored; local first-match +score/mascot and Combo 3 effects are captured at 346×640. Pass 11 adds a snowflake orb and stocking SVG. Pass 12 adjusts visible card placement and cover estimates. | Local source art remains hand-authored SVG approximation; detailed source art, card overlap/shadows, mascot drawing, particles and animation curve are materially different. Board-region pixel error remains high. | Low for visual match |
| Audio | The source recording was previously analyzed as a mixed track. Store developer reply confirms voice effects have a separate setting; local Music, Sound Effects, and Voice Effects controls persist independently. Chrome Web Audio replay verifies the voice gate. | Original source stems, voice lines/timbre, music/effect timing and levels are unavailable. Current Combo 3 voice is nonverbal synthesis and is not a sound match. | Low |
| Mobile input / offline | Pass 12 Chrome 158 CDP touch emulation at 390×844 clears three targetable local pairs; HUD reads `0→240→240→520` and `3→4→5→4`, 56→50 tiles, with zero JavaScript runtime exceptions. The v36 service worker did not control the tested page; Pass 12 does not establish an offline reload. Pass 10 verified an offline-emulated reload under v34. | Desktop Headless Chrome touch emulation is not a physical Android handset. Device-specific hit areas/audio output and offline behavior under the changed v36 shell remain unverified. | Medium for browser touch path |

## Current reproducible check

The [pass-12 source-layout pass](research/mobile-review-2026-12-06/pass-12/README.md) has same-size before/after captures, per-region RGB diagnostics, source-frame PTS/SHA, 39-entry visible-card map, 390×844 touch trace and audio limitations. Pass 11 retains its separate source-face mapping. The [pass-10 front-stack pass](research/mobile-review-2026-12-04/pass-10/README.md) retains the original eight-card reconstruction, and the [pass-08 background pass](research/mobile-review-2026-12-04/pass-08/README.md) includes the prior backdrop comparison. Pass-07 retains the sampled Level 2 sequence; pass-06 documents tutorial and compact-width touch flow.

## Work needed before a pass decision

1. Recover additional official or recorded footage beyond the partial 25.329-second clip, then transcribe the complete source Level 2 map and successive board states.
2. Tune tile layout, card/art assets, overlap shadows and HUD geometry against exact source frames; the current high board-region error rules out a pass.
3. Replay later legal and failed/mismatched actions, Hint and Shuffle, solvability and level progression against source behavior.
4. Verify contemporary special-tile/bonus rules from source footage or first-party material; compare original music, pair-clear, combo and voice layers, recording unresolved audio if it cannot be isolated.
5. Repeat the touch path on Android Chrome before claiming handset verification.

Only after those comparisons and checks are complete should this game be considered for the 80–90% threshold.
