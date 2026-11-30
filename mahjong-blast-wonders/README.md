# Mahjong Blast — Wonders Solitaire

Mobile-first Mahjong solitaire for portrait Chrome.

## Run

From the repository root:

~~~sh
python3 -m http.server 4173
~~~

Open `http://localhost:4173/mahjong-blast-wonders/`. The app is touch-friendly and caches its files for offline play after the first successful load.

## Playable slice

- Match two identical free tiles. A tile is free when no tile covers it and at least one horizontal side is open.
- Clear the upper layer, then work from the outer edges inward. Clear the whole board to finish a level.
- The score counts each pair, with extra points for a quick combo. Levels grow from a small tutorial board into larger layered layouts.
- Hint, Shuffle, settings, restart, daily puzzle, sound and music toggles, vibration, score persistence, and level progression are included.
- The blue gameplay screen, pale raised Mahjong tiles, gold selection feedback, combo message, confetti, home castle, and result screen are original CSS/SVG/HTML recreations. Audio uses an original Web Audio loop and synthesized effects.

## Reference and limits

The project keeps the directory title `Mahjong Blast — Wonders Solitaire`. The current Google Play listing is `Mahjong Blast` by Nebula Studio (package `com.nebula.mahjongtile`); the iOS-era title and sampled gameplay video use `Mahjong Wonders`. The Hungry Studio collection name remains the user's catalogue label; these publisher names are not represented as the same studio.

See [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for official source links, sampled video timing, frame and audio hashes, observed rules, and fidelity gaps. The authored layouts are representative small boards, not the original level data. The video is a third-party 2025 capture and its audio mixes game cues with a soundtrack, so the original recording and full music track were not extracted or reused.
