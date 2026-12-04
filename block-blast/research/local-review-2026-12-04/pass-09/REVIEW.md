# Block Blast fidelity pass 09 — independent Combo numeral scale

Review date: 2026-12-04 · Branch: `codex/block-blast` · Scope: the yellow Combo numeral's 80 ms scale curve.

## Source frames

- Official references: [Block Blast site](https://www.blockblast.com/), [Apple App Store](https://apps.apple.com/us/app/block-blast/id1617391485), [Google Play](https://play.google.com/store/apps/details?id=com.block.juggle&hl=en_US), and the official channel's [60-second score challenge](https://www.youtube.com/watch?v=v1fSYaYFghE).
- The three source images are retained in [Pass 07](../pass-07/source-frames/): [frame 37](../pass-07/source-frames/frame-37.png), [frame 38](../pass-07/source-frames/frame-38.png), and [frame 39](../pass-07/source-frames/frame-39.png). Their decoded times are 27.500000, 27.533333, and 27.566667 s (PTS 422400, 422912, 423424; timescale 15360). The source shows the yellow `7` starting small, growing distinctly beyond the word “Combo” at its peak, and settling while the full label moves right and slightly back.
- Pass 08 measured the combined source callout at roughly 47% / 79% / 64% of board width and its center at 55% / 60% / 58% for the same frames. It also identified the missing independently scaled yellow numeral.

## Change and measurements

- Added a separate numeral keyframe over the existing 80 ms `Combo` animation. Its scale is `.55 → 1.6 → 1.4` at 0 / 33 / 67 ms. `transform-origin: right center` keeps the enlarged yellow `7` on the right side of the board instead of clipping it off the edge.
- Chrome 158 mobile emulation at 390×844 CSS px / DPR 1 measured the combined callout at 49.11% / 78.19% / 65.20% of the board, with centers at 55.09% / 60.12% / 58.19%. These remain close to the Pass 08 approximate source measurements. Local numeral bounds are recorded separately: widths 3.74% / 17.27% / 12.69% of board width; centers 77.77% / 90.58% / 84.45% across the board.
- The official video does not provide a clean numeral-only pixel mask, and the challenge banner overlaps the board. The independent scale is grounded in the visible frame sequence; the local numeral bounds are reproducible measurements, not an exact source-pixel score.
- `pass09-touch-replay.json` records the touch placement, source-linked fixture, animation times, label/numeral DOM bounds, and hashes. The harness pauses both CSS animations at 0 / 33 / 67 ms for deterministic screenshots. Two columns clear, the clear effect remains 333 ms, score reaches 594 in the inferred local fixture, and no runtime or console errors occur. The 0 ms board/effect crop matches Pass 08 byte-for-byte; the later crops differ because the browser reached 46.9 ms and 69.7 ms after clear start here, versus 37.2 ms and 68.5 ms in Pass 08. The board/effect rendering code was not changed.

## Evidence and limits

- Mobile screenshots: `pass09-combo-000ms-390x844.png`, `pass09-combo-033ms-390x844.png`, and `pass09-combo-067ms-390x844.png`.
- Source frames remain from an edited 60-second challenge with a banner obscuring board details. The touch fixture and score sequence are inferred; they are not an equivalent source gameplay state. The source promo audio is mixed, so music/effect matching remains unverified. Chrome was emulated, not a physical Android device.
- This pass improves one transient callout only. Ordinary Classic start, complete scoring and piece-generation rules, game-over/restart, full Adventure progression, clean original audio and physical-device behavior remain open. Block Blast remains **NOT PASSED** at the requested 80–90% whole-game target.
