# Mahjong Blast / Mahjong Wonders reference notes

## First-party reference

- Official studio site: [HURELAX / Nebula Studio](https://www.hurelax.com/). The site lists Mahjong Blast under Our Games and summarizes it as matching tiles and clearing the board in a relaxing Mahjong adventure. The site did not expose a separate game-detail page during this review.
- Current Android listing: [Mahjong Blast — Google Play](https://play.google.com/store/apps/details?hl=en&id=com.nebula.mahjongtile), package `com.nebula.mahjongtile`, publisher Nebula Studio, support/developer contact HURELAX PTE. LTD. Page checked 2026-11-30; it showed an update date of 2026-11-27.
- The listing describes classic Mahjong solitaire: find two free identical tiles, remove them, and clear the layout. It explicitly says there is no timer and mentions daily challenges and hundreds of progressive levels. It also promotes offline play.
- The older video and iOS listing use Mahjong Wonders; the Android listing is now Mahjong Blast. This repository's title is retained from the provided game list. The current Google Play publisher is Nebula Studio, not Hungry Studio.

## YouTube reference and frame study

- Main observed capture: [Mahjong Blast: Wonders™ (by Nebula Studio) IOS Gameplay Video (HD)](https://www.youtube.com/watch?v=81miCoAAznE), uploaded by IOSTouchplayHD on 2025-09-18. This is a third-party gameplay capture, despite the title's “by Nebula Studio” attribution; no official game-channel capture was found in the search.
- A second search result, [Mahjong Wonders™ - Gameplay (by Nebula Studio)](https://www.youtube.com/watch?v=LH7oW6i3_fE), is attributed to Xylen Prime, so it is also third party and was used only as a cross-reference, not sampled frame by frame.
- Main video's listed stream: 884×1920 at 60 fps, 785.5 seconds. The temporary review copy used the available 294×640, 30 fps rendition (format 134). Video SHA-256: `0212d5cfaaafe89f006b44d838dc27c31c5485aba95d450a680fab102435235a`.
- A first pass extracted one frame per second from 0–90 seconds. Exact-decoded review windows were also sampled at 0.1-second intervals from 14–30 seconds and 39–46 seconds. Source-time scale of the downloaded video: 29,939.
- Observations from the capture:
  - 0–13s: blue-sky/castle home and level button, then consent/settings overlays.
  - 14s: Level 1 board. Top HUD shows Level, Score, Matches; a gear button sits at upper right.
  - 15s: tutorial says “Tap two identical tiles to match and remove them.” At about 18.4s, the selected pair flashes, lifts/vanishes, and score feedback appears.
  - About 19s: tutorial says to match top tiles to unlock those below. About 21s: match outer tiles to unlock inner ones. About 24s: remove all tiles to win.
  - 25–30s: the small layout clears; score rises in +30 steps, then a darkened celebration panel says “Unbelievable” and shows the level score and next-level button.
  - About 34s: Level 2 begins with a dense, raised, multi-layer tile layout. The blue background has a faint crest; tiles have cream faces and drop shadows.
  - About 43s: fast consecutive matches show `Combo 3`, a feedback label and confetti. Bottom tools show a circular-arrow icon with a 3 counter and a light-bulb hint icon with a 3 counter.
  - Settings show music, sound and vibration icon buttons, a free-tile highlight switch, language, restart and back controls.
- Selected exact frame PNG hashes (SHA-256 of saved PNG bytes):

| Requested source time | Actual decoded time | Observation | PNG SHA-256 |
|---:|---:|---|---|
| 14.0s | 13.9951s | Level 1 starting board | `09ee19153de677bb3e7229a5bba384d3a0b9656f28e2201ea781dd0d27537b9e` |
| 18.4s | 18.3707s | Pair-clear feedback / +30 | `59178277749eb3708c484127a22734fe31fd224faa8c55678d7914efe8ae4488` |
| 20.7s | 20.6754s | Next pair/tutorial step | `ce5cbf8595b556ea0120ca48a03e2a753fc1f094fcc6d7679a8da07cd261fc45` |
| 23.1s | 23.0803s | Outer-pair tutorial step | `b52d90a6f6c6c3bd6abeff8a8489099c0aa7ac9d21f3a24c21c226294f9e0e66` |
| 29.5s | 29.4933s | End-of-level score | `66b678d30c7d8c917de593b66d9c49256cf55a91a530eba1cb344accaac8f793` |
| 40.3s | 40.2819s | Level 2 board before combo | `bb7a0b4ba335e4209925dce1417e79d41cd845f35c3e1006c3f3522a76bb772f` |
| 42.9s | 42.8872s | Combo and particle feedback | `c51c13d5ec3535eaabd1b7044819077fda08b07b5e23cb6222062526525bed45` |

## Audio study

- Downloaded source audio stream: AAC, stereo, 44.1 kHz, about 785.6 seconds. Audio-file SHA-256: `5a92336633abcfcb9a6aaae9c61ea6fabc409c81c33f98fa2c555f9c25d1b303`.
- A 32-second PCM16 review crop covers source time 14–46 seconds. WAV SHA-256: `471c88488b654d3453f50d2c9e7cb9248ddef8d761103e1cd58e26e2bc2201d3`. At 50 ms windows, louder high-frequency bursts repeat near successful tile actions (for example around 18.35, 20.7, 23.1, 25.9, 27.0, 27.7, 28.45, 40.3, 41.4 and 42.95 seconds).
- The capture mixes music, UI sounds and possible narration/ad sound design; a transient near a match cannot alone identify an isolated source cue. Timing is consistent with sharp tile taps and a brighter match flourish, but the original cue and melody could not be separated confidently.
- The recreation therefore uses its own quiet pentatonic background loop, short bright tile ticks, a soft low blocked cue, an ascending match chord, and a longer victory flourish. Music and effects have separate toggles. These are approximations, not copied recordings.

## Implementation choices and unresolved fidelity

- Implemented rules: pair identical free tiles; “free” means no tile directly above and at least one horizontal side open. Clearing the upper layer and outer edges exposes lower/inner tiles. Clear every tile to win; no timer.
- Implemented progression: four board scales (small tutorial, medium layered boards, then larger 8-column boards) that repeat the largest layout with shuffled faces. Hint, shuffle, restart, daily board, combo score and local level persistence form a complete playable loop.
- The listing's full daily-challenge format, exact original board data, tile art, score thresholds, combo timing, daily reward schedule, multiplayer/progression screens and later modes remain unavailable from the public page/video sample. Our representative levels do not claim to recreate the original level library.
- All visuals are authored with CSS/HTML/SVG; no game sprites, screenshots, or audio recording were copied into the game.
