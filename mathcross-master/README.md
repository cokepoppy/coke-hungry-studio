# MathCross Master!

Mobile-first cross-math recreation for portrait Chrome. The home screen, first Easy board, and first level reward composition are calibrated to sampled 294×640 footage and checked at a 390×844 mobile viewport.

## Run

From the repository root, run `python3 -m http.server 4173`, then open `http://localhost:4173/mathcross-master/`. The page is installable and caches its small local asset set for offline play after the first load.

## Play

- Choose a number and tap an empty square, or drag the number tile onto a square. Each blank appears in at least two crossing equations.
- Complete all equations to earn 25 coins and 35/60 flower progress. The first Easy level mirrors the observed 3 + 6 = 9 / 6 + 2 = 8 cross puzzle.
- Levels continue with generated arithmetic puzzles. Standard, Hard, and Expert introduce multiplication and division; later boards include multiple operations with normal order of operations.
- Daily and Endless modes, undo, candidate notes, coin hints, a count-up clock, pause/retry, tutorial, flower progress, and separate music/effects settings are included.
- Visuals use local CSS, HTML, SVG, and emoji. The original melody and sound effects are synthesized through Web Audio; source audio was not reused.

See [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for source links, frame sampling, observed interactions, audio measurements, and fidelity gaps. The latest mobile touch replay, screenshots, and source-to-build gap notes are in [research/mobile-review-2026-12-02/pass-02/REVIEW.md](research/mobile-review-2026-12-02/pass-02/REVIEW.md). The home and win garden now share a generated transparent 3D rose-pot illustration guided by the source reward frame. MathCross remains below the 80–90% target: original game art, some home/quest assets, complete level data, and clean source music/effects are unavailable; later boards and audio are approximations.
