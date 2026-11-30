# MathCross Master!

Mobile-first cross-math puzzle slice for portrait Chrome. The look follows the warm wood board, green number tray, flower collection, and simple level screen shown in the reference capture.

## Run

From the repository root, run `python3 -m http.server 4173`, then open `http://localhost:4173/mathcross-master/`. The page is installable and caches its small local asset set for offline play after the first load.

## Play

- Choose a number and tap an empty square, or drag the number tile onto a square. Each blank appears in at least two crossing equations.
- Complete all equations to earn 25 coins and a flower. The first Easy level mirrors the observed 3 + 6 = 9 / 6 + 2 = 8 cross puzzle.
- Levels continue with generated arithmetic puzzles. Standard, Hard, and Expert introduce multiplication and division; later boards include multiple operations with normal order of operations.
- Daily and Endless modes, undo, candidate notes, coin hints, a count-up clock, pause/retry, tutorial, flower progress, and separate music/effects settings are included.
- Visuals use local CSS, HTML, SVG, and emoji. The original melody and sound effects are synthesized through Web Audio; source audio was not reused.

See [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for source links, frame sampling, observed interactions, audio measurements, and fidelity gaps.
