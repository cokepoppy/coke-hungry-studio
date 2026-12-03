# GOGO! Blast visual pass 03 — Combo HUD alignment

This pass makes one reference-led UI correction and captures the same mobile states again. The third-party source video is `GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively` by Empty Fellow. Its URL, file SHA-256, frame PTS values, and source frame hashes are in the [pass 02 frame ledger](../pass-02/frame-ledger.json); the source video and extracted PNGs remain outside Git.

## Change

In the 38.000 s Level 4 frame, `Combo 5` sits closer to the progress meter than in the local capture. The local label was shifted 12 CSS px left by changing `.combo-banner` from `right:10px` to `right:22px`; its vertical position and type styling were left alone. The current 38 s screenshot visually aligns the label's right edge with the source. This is a small HUD correction, not a whole-game score claim.

## Replay and captures

Chrome 158.0.8127.91 Headless used mobile emulation at 290×640 CSS px, DPR 1, with touch emulation enabled, service-worker bypass, and cache disabled. The page used `styles.css?v=28` and `game.js?v=27`. Five CDP touch taps on the same source-observed Level 4 arrows replayed the sequence in the [pass 02 touch trace](../pass-02/level4-touch-replay.json), reaching 4%, 9%, 13%, 17%, then 22%. The final state showed 18 arrows and `Combo 5`.

- [Level 4 at 0%](level4-0-290x640.png) — SHA-256 `a407be759ba180416468bd73746ca3df1f0b4674b1dc68a083106d137fb0e33e`
- [Level 4 at 22%, Combo 5](level4-22-combo5-290x640.png) — SHA-256 `6c60b0350ec978a29490cf7f7afd09b6a64ea39b63116f36eb55be6e8bda194e`
- The source/local screenshot hashes and pixel metrics are in [frame-ledger.json](frame-ledger.json).

## Comparison

The 38 s source frame and local capture are both 290×640 and compared without scaling or registration. The colored board mask remains at 59.2% exact IoU and 95.8% 2 px tolerant F1. Across the full screenshot, mean absolute RGB error is 9.38; 89.6% of pixels have a maximum-channel absolute difference of 16 or less, and 92.1% are within 32. The board crop's 16-or-less share is 82.5%; header is 90.1%; bottom tools are 94.6%.

These numbers describe one static frame and depend on the chosen pixel thresholds. They do not rate other levels, gameplay timing, touch feel on a physical phone, menus, music, or effects. They do not establish the requested 80–90% whole-game fidelity. The color/path mask results and the unchanged arrow artwork still show visible route-edge and arrowhead differences.

## Audio and device limits

The source recording's music and effects are mixed together, so it does not isolate a clean exit or blocked cue. No original audio file was recovered. This pass used Chrome touch emulation, not a physical Android handset, and made no acoustic comparison.
