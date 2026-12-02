# Match Out! — Triple 3D Puzzle

Mobile-first triple match puzzle for portrait Chrome.

## Run

From the repository root:

~~~sh
python3 -m http.server 4173
~~~

Open `http://localhost:4173/match-out/`. The page adapts to phone-sized screens and caches its files for offline play after first load.

## Playable slice

- Tap exposed objects to move them into the seven-slot collection bar. Three identical objects clear together.
- Level 1 opens with a non-blocking on-board hint, then changes to the goal reminder after the first triple, matching the tutorial sequence sampled from gameplay footage.
- Complete each level's object goals before the five-minute timer ends. A full bar ends the run; the glove, hint, shuffle, and time boosters unlock across later levels.
- The first level teaches matching. Later levels add layered piles, mixed objects, multiple goal types, faster combos, and three-star results.
- Level progress, booster counts, settings, timer, collection bar, win/loss, and retry flows work locally. Music and sound effects are separate controls.
- The Level 1 opening layout is calibrated against a sampled 390×844 source frame, including item spacing, tutorial position, and booster unlock labels. The win card also follows the sampled “Well Done!” ribbon, stars, time, and green Continue layout. Strawberry, avocado, robot, bear, donut, pineapple, and apple use original glossy SVG illustrations with a consistent painted toy finish; other item types still use platform emoji. Pieces have highlight, lift/clear animation, and spark feedback. Audio is synthesized with Web Audio.

See [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for official references, sampled video frames, rule observations, and fidelity gaps. The vector object illustrations are controlled approximations, not the source 3D models, and later level layouts are not original level data. Match Out remains below the 80–90% audit threshold until full-screen captures, the remaining 3D art, more level screens, and identifiable original audio are addressed.
