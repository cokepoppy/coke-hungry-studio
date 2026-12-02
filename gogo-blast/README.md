# GOGO! Blast — Arrow Puzzle

Mobile-first arrow escape puzzle for portrait Chrome.

## Run

From the repository root:

~~~sh
python3 -m http.server 4173
~~~

Open http://localhost:4173/gogo-blast/ in mobile Chrome. The page is designed to work offline after its first successful load.

## Gameplay slice

- Tap an arrow. The arrowhead's outgoing ray must be clear; then its full polyline slides offscreen. A blocked ray shakes the path and reports the blocker.
- Blocked arrows shake and explain that another arrow must be cleared first. Find a safe removal sequence until every path exits.
- Level 1 recreates the three-arrow tutorial. Level 2 recreates the five-arrow outline puzzle. Level 3 keeps the source's compact monochrome presentation; later layouts are representative hand-authored patterns, not original level data. Hint highlights a clear exit, Reset restarts the current level, and Color cycles the palette.
- Board progress, level, coins, hint count, palette, and audio settings persist locally. The screen uses a light dotted grid, colored path strokes, exit motion, combos, vibration, and original synthesized audio.

The official Google Play listing calls GOGO! Blast an arrow puzzle and describes directional movement and blocked paths. The listing attributes the game to Nebula Studio, with HURELAX support, rather than HungryStudio. It is included under the user's repository game list; this branch does not assert a HungryStudio publisher relationship.

The available first-party listing and third-party gameplay demonstration informed the movement rule. Exact original puzzle data and progression logic are not published; most included layouts are representative approximations.

## Fidelity status

Level 1, the 33% / 67% / 100% progress sequence, Combo 2 / Combo 3 feedback, the first victory screen, and Level 2's five-arrow board have been compared manually with the sampled video. A new Level 3 pass uses the 14-second source frame to restore the monochrome paths and compact board scale. The observed large Level 4 path set is still absent. This branch does **not** claim 80–90% fidelity across the whole game: the Level 4 campaign, home screen, hint and collision behavior, dense animation timing, and identifiable source music/effects have not been verified to that standard. Music and effects remain procedural approximations.

## Research

See [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for the listing, video review, frame hashes, and audio limits; see the [fidelity scorecard](research/FIDELITY_SCORECARD.md) for the evidence-gated pass status.
