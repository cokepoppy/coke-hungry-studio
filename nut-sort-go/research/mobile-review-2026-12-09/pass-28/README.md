# Nut Sort GO! — Pass 28

**Decision: not release-ready.** Pass 28 closes the most visible Level 3 settled-clear mismatch: the oversized `WELL DONE` pop now fades into the smaller source-like ribbon label, while the Level 3 gold ring stays centered over the empty bolt. This is a targeted frame correction, not evidence of 80–90% whole-game similarity.

## Source comparison

The reference is the third-party [IOSTouchplayHD YouTube capture](https://www.youtube.com/watch?v=IMDGCcRem4s), at 42.4 s (the Level 3 clear, 1.3 s after the sampled start). The retained source frame and hash manifest are in [Pass 23](../pass-23/README.md). The local route uses Chrome desktop touch emulation at 392×854; the direct screenshot request was at +1300 ms and completed 111.3 ms later. It is not a physical Android Chrome capture.

The source/local comparison and machine-readable regions are [`pass28-source-local-comparison.png`](pass28-source-local-comparison.png) and [`pass28-image-diagnostics.json`](pass28-image-diagnostics.json). Full-frame RGB MAE is 16.269 for Pass 24 and 16.082 for Pass 28. The banner crop improves 63.721→61.732. These values are pixel-distance diagnostics only; they do not translate to a fidelity percentage. The small full-frame change reflects remaining board/material, sparkle, and glow differences around the corrected label.

## Mobile route

[`pass28-level3-392x854-online.json`](pass28-level3-392x854-online.json) records ten tap transfers, the completed `4/0/4/4/0` board, x12 result, wallet 0, no horizontal overflow, and zero app runtime errors. The route reaches the result screen and exposes active Home/NEXT hit targets.

## Remaining release gaps

Level 3 still has noticeably different board rendering and a simpler sparkle burst. The video only covers the tutorial, early boards, and one room loop; the complete level/room catalogs, source-separated music/effect stems, dynamic result scenes beyond two captured cases, and physical Android Chrome remain unverified. The local audio is synthesized because the available recording is mixed. **Do not deploy Nut Sort or start Rotate Rings yet.**
