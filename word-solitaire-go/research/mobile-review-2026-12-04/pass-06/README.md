# Word Solitaire Go — Pass 06 toolbar layout comparison

**Result: a small, source-backed control-row calibration; whole-game fidelity remains NOT PASSED.** The source still only establishes appearance and visible text, not the exact functions for every tool.

## Reference

- Official [Apple App Store listing](https://apps.apple.com/us/app/word-solitaire-go/id6758197491), screenshot 1. URL: `https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/73/17/67/7317671a-3409-398f-eee7-1abf5ae293cb/WSG_game_1_1.jpg/320x480bb.jpg`.
- On 2026-12-04 the URL returned a 221×480 JPEG with SHA-256 `618ec8c16080b5ea883787363492e586f7c1853cbac2cc1d09204f942f639f7a`. Pass 05 recorded the same URL and scene with hash `be487b…9211eb3`; the CDN has returned different bytes for this still. The visible foundation states (Sea life 4/5, Numbers 1/3, Flowers 0/5) match the earlier observation.
- The five visible controls are small round icons at the bottom of the screen. Their centers were estimated from this first-party still at roughly x=`32, 72, 112, 152, 191`, y=`405`; no screenshot source frame shows every button being used.
- Exact-title and package-name YouTube searches, including searches scoped to HURELAX/Nebula Studio, did not surface an attributable gameplay recording. This does not prove that an unindexed/private upload does not exist. No animation timing, exact booster rule, or source audio cue is inferred from the still.

## Change

- At 390×844 CSS px, the five controls changed from roughly 61×50 px blue rounded rectangles with visible text labels to 42×42 px round icon buttons with labels hidden visually. Accessible button labels and existing click handlers remain in place.
- The normalized local button centers are x=`31.17, 70.83, 110.50, 150.17, 189.83`, y=`405.17` at 221×480. The outer diameter is about 24 px in the comparison image, close to the source's roughly 22–24 px controls. The control names and some icon shapes still differ: the local row includes Joker and Draw, while the still appears to show undo, hint, circular arrows, magnet, settings. The source still does not establish the exact behavior of its third and fourth icons, so no new behavior is claimed.
- The asset shell cache changed from v6 to v7.

## Same-size comparison

The source is not an opening-deal screenshot, so local and source board states differ. The local 390×844 DPR3 capture was Lanczos-resized to the source's native 221×480 dimensions, with no registration or color correction. Raw RGB figures are diagnostics, not a similarity percentage.

| Region | Pass 05 local | Pass 06 local | Change |
|---|---:|---:|---:|
| Full 221×480 frame MAE | 40.6340 | 40.4593 | −0.1747 |
| Toolbar + badges MAE, crop `(10,390)-(211,430)` | 46.5968 | 42.7602 | −3.8366 |
| Toolbar + badges pixels within max-channel Δ16 | 18.51% | 29.37% | +10.89 pp |
| Icon row MAE, crop `(12,390)-(210,426)` | 51.7764 | 47.4587 | −4.3177 |
| Icon row pixels within max-channel Δ16 | 9.95% | 22.15% | +12.21 pp |

The large remaining error comes from differing control icons/enabled states and from comparing different gameplay states. This pass supports only improved control size/shape/placement, not a whole-game fidelity rate. See [`comparison.json`](comparison.json), [`source-local-diff-strip.png`](source-local-diff-strip.png), and [`toolbar-source-before-after.png`](toolbar-source-before-after.png).

## Mobile touch replay

The copied Pass 05 replay script was run against the updated build at 390×844 and 360×640 CSS px, DPR3, using Chrome 158 headless mobile emulation and CDP touch events. This is simulated mobile input, not a physical Android device.

- At both viewports, the repeatable Level 1 test placed the Numbers group, placed Hundred to make Numbers `1/3`, then opened Sea life and placed Tide to make Sea life `1/5`.
- The first two moves changed the move count `26→25→24`; five stock taps exposed the Sea life group; the word was already visible. Runtime errors: 0. Full traces and screenshots are saved in this directory.
- At 360×640, the 42×42 px tool buttons fit in the 50 px toolbar row at y=525 and did not interfere with the tested drag/drop and stock taps.

## Audio and remaining gaps

The local Web Audio was not changed. There is no attributable gameplay audio source, so music/effect stems, waveform, spectrogram, action timing, and sound similarity remain unverified. The exact source deals/words, home/reward/settings flows, the local Joker/Draw behavior versus the visible source tools, source card illustrations, full level progression, and physical Android Chrome remain open. **Word Solitaire Go stays NOT PASSED at the requested 80–90% target.**

## Reproduction

Download the official still to a temporary path (do not add it to Git), then run:

```sh
python3 -m http.server 18128 --bind 127.0.0.1 --directory word-solitaire-go

curl -L --fail 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/73/17/67/7317671a-3409-398f-eee7-1abf5ae293cb/WSG_game_1_1.jpg/320x480bb.jpg' -o /tmp/wsg-official1.jpg
python3 word-solitaire-go/research/mobile-review-2026-12-04/pass-06/compare_reference.py /tmp/wsg-official1.jpg

CHROME_DEBUG_PORT=19269 WORD_SOLITAIRE_URL=http://127.0.0.1:18128/ \
  node word-solitaire-go/research/mobile-review-2026-12-04/pass-06/mobile-replay.mjs
VIEWPORT_WIDTH=360 VIEWPORT_HEIGHT=640 CHROME_DEBUG_PORT=19269 \
WORD_SOLITAIRE_URL=http://127.0.0.1:18128/ \
  node word-solitaire-go/research/mobile-review-2026-12-04/pass-06/mobile-replay.mjs
```
