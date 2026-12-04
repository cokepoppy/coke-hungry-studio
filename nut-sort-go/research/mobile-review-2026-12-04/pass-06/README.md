# Nut Sort GO! — Pass 06: Level 4 result screen

## Decision

**Not passed** for 80–90% whole-game fidelity. This pass brings the two sampled Level 4 result states closer to the source and corrects the reward wheel timing. It does not establish fidelity for the rest of the campaign, source audio, 3D nut/bolt art, or physical Android Chrome.

At 392×854, raw unscaled full-frame RGB MAE fell from 41.9584 to **24.9661** for the source 58.1s result frame, and from 40.4744 to **24.8108** at 60.0s. These are pixel-error diagnostics, not similarity percentages. The result title/glow, broad reward crop, reward badge crop, and lower-button crop all improved against Pass 05 in both samples. The source and local reward badge colored-sector bounds measure 69×71 and 70×70 px at 58.1s, respectively; at the settled 60.0s sample the reward wheel is absent in both.

## References and captured states

- The third-party [IOSTouchplayHD gameplay capture](https://www.youtube.com/watch?v=IMDGCcRem4s) is the reference video. Its 392×854, 30 fps proxy SHA-256 is `31b8e31b5959a0096927fd99e47e4c1c61464f28909e470625652c67ef826fb0` (details in Pass 05).
- Pass 05 source images and their PTS/time metadata are retained under [source-frames](../pass-05/source-frames/).
- Source 58.1s (`PTS 1,737,000 / 29,909`): wallet 12 and `x16` reward visible. Source PNG SHA-256: `92df3cc3fa8562d9bdfcaa53bfd622549abd8482adce7b717b0599a435376826`.
- Source 60.0s (`PTS 1,794,000 / 29,909`): wallet 28 and reward gone. Source PNG SHA-256: `36a6f4f2cddbae6f32761f7c18225c02e7ca82311168dbe6f08fe9d1f222d8d3`.

The [comparison JSON](comparison.json) stores the source and local frame hashes, crop rectangles, MAE values, and reward-wheel bounds. [Result contact sheet](result-checkpoints-source-pass05-pass06.png) shows both checkpoints, and [reward-wheel crops](reward-wheel-crops.png) enlarges the 58.1s badge for orientation comparison. MAE is calculated on the original PNGs without scaling or color registration.

## Changes in Pass 06

- Rebuilt the result background with the bright upper-center glow, blue lower gradient, and low-contrast bubbles from the sampled result screen.
- Moved and widened the two-line `WELL DONE` lettering and result nut to approximate the source title block and adjusted the lower home/next controls.
- Resized the reward wheel to a 70×70 CSS-pixel box, shifted it to align its colored-sector bounds with the source, and matched the observed green/yellow/orange/red clockwise sector order and approximate boundaries. The source wheel has faceted 3D shading; the local CSS wheel remains a simplified approximation.
- Shortened the Level 4 reward settlement delay to 1,550 ms after result reveal, followed by its 220 ms fade. In the replay, `x16` is visible in the wallet-12 capture and fully faded by the wallet-28 capture.

## Measurements

| Checkpoint | Full frame Pass 05 → Pass 06 | Title/glow | Reward | Reward badge | Reward label | Lower buttons |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 58.1s, wallet 12 / x16 | 41.9584 → **24.9661** | 56.6876 → **36.0099** | 29.6872 → **16.2164** | 74.0700 → **30.5344** | 32.9517 → **30.3948** | 38.0532 → **30.9947** |
| 60.0s, wallet 28 / settled | 40.4744 → **24.8108** | 55.6065 → **34.4898** | 14.5951 → **11.8127** | 16.0448 → **11.4282** | 15.4248 → **12.0489** | 39.9606 → **32.4683** |

The broad reward crop includes both artwork and background. Its improvement here comes from adjusting both the reward composition and result-screen blue gradient; the isolated badge crop is retained so those effects are visible separately. The isolated badge remains the least certain art match because its source has rounded highlights, bevels, and surface shading absent from the CSS approximation.

## Mobile replay and audio evidence

[Replay JSON](pass06-touch-replay.json) records 13 CDP touch moves at 392×854 CSS pixels and DPR 1, reaches progress 16, and reports no runtime errors. The clear effect occurred at 10.831s, the result appeared at 11.881s, the wallet-12 / x16 screenshot was taken at 11.939s, and the wallet-28 screenshot at 13.895s. The recorded reward-settled transition began at 13.431s; the 60.0s-state capture confirms the local cue is gone. This is desktop Chrome mobile emulation, not a physical Android test.

The same run captured 14 seconds of local Web Audio in [the audio recording](pass06-level4-local-audio-capture-392x854.webm), SHA-256 `4dad28f0895d4b322ec60f7a5df655df6ed97e7793db3c82f59d52588b43e78a`. The source video contains a mixed AAC recording, so music and individual game effects cannot be isolated from it. This pass confirms local audio activity during the clear sequence; it does **not** claim that the soundtrack or effects match the source.

## Remaining gaps

- Only one deterministic Level 4 run has source-frame comparison. Other seeds, levels, room progression, boosters, and failure/retry flows remain unverified.
- The result card is still a CSS approximation. The source title nut, faceted reward wheel, background texture, shadows, and animation choreography differ.
- Original audio stems are unavailable, and physical mobile Chrome remains untested.

## Reproduction

From the review worktree root:

1. `node nut-sort-go/research/mobile-review-2026-12-04/pass-06/replay.mjs` replays 13 mobile-emulated touch moves, captures the two result states and local audio, and writes the replay JSON.
2. `python3 nut-sort-go/research/mobile-review-2026-12-04/pass-06/compare_frames.py` regenerates source/local hashes, reward-wheel bounds, ROI MAE, and the result contact sheet (Pillow and NumPy required).
