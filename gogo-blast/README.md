# GOGO! Blast — Arrow Puzzle

Mobile-first arrow escape puzzle for portrait Chrome.

## Run

From the repository root:

~~~sh
python3 -m http.server 4173
~~~

Open http://localhost:4173/gogo-blast/ in mobile Chrome. The page is designed to work offline after its first successful load.

## Gameplay slice

- Tap an arrow. Its whole path slides in the direction of its arrowhead and clears if no other path occupies the cells it must cross.
- Blocked arrows shake and explain that another arrow must be cleared first. Find a safe removal sequence until every path exits.
- Three hand-authored early layouts use multi-segment arrows; later levels rotate those patterns. Hint highlights an arrow with a clear exit, Reset restarts the current level, and Color cycles the palette.
- Board progress, level, coins, hint count, palette, and audio settings persist locally. The screen uses a light dotted grid, colored path strokes, exit motion, combos, vibration, and original synthesized audio.

The official Google Play listing calls GOGO! Blast an arrow puzzle and describes directional movement and blocked paths. The listing attributes the game to Nebula Studio, with HURELAX support, rather than HungryStudio. It is included under the user's repository game list; this branch does not assert a HungryStudio publisher relationship.

The line-slide collision rule follows the listing and the third-party gameplay demonstration. Exact original puzzle data and progression logic are not published; the included levels are representative approximations, not a recreation of thousands of levels.

## Research

See [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for the listing, video review, frame hashes, audio limits, and implementation gaps.
