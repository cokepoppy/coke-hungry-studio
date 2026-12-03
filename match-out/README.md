# Match Out! — Triple 3D Puzzle

Mobile-first triple match puzzle for portrait Chrome.

## Run

From the repository root:

~~~sh
python3 -m http.server 4173
~~~

Open `http://localhost:4173/match-out/`. The page adapts to phone-sized screens and caches its files for offline play after first load.

## Playable slice

- The opening is a portrait title splash with the Match Out logo and a mound of food/toy objects; tap anywhere to start. This follows the recording's 3–6s title splash and removes the invented lives, coin shop, social tabs, and level hub that were not shown in the sampled source flow.
- Tap exposed objects to move them into the seven-slot collection bar. Three identical objects clear together.
- Level 1 opens with a non-blocking on-board hint, then changes to the goal reminder after the first triple, matching the tutorial sequence sampled from gameplay footage.
- Complete each level's object goals before the five-minute timer ends. A full bar ends the run; the glove, hint, shuffle, and time boosters unlock across later levels.
- The first level teaches matching. Later levels add layered piles, mixed objects, multiple goal types, faster combos, and three-star results.
- Level progress, booster counts, settings, timer, collection bar, win/loss, and retry flows work locally. Music and sound effects are separate controls.
- Completing a level still opens the recorded Level 2 booster dialog. Returning from a failure/settings view returns to the title splash.
- The Level 1 opening HUD, wide tutorial strip, item spacing, dim layer, and booster labels were compared with the sampled source frame at a 390×844 mobile viewport. Completing Level 1 opens the sampled “Well Done!” result card, then the Level 2 booster-selection dialog. Level 2 uses the observed rabbit goal (18 pieces), a five-minute timer, a seven-slot bar, and a compact produce-and-toy item pool. Strawberry, avocado, robot, bear, bunny, corn, carrot, egg, donut, pineapple, and apple use original glossy SVG illustrations; remaining types still use platform emoji. Pieces have lift, clear, and sparkle feedback. Audio is synthesized with Web Audio.

A 2026-12-03 targeted mobile touch recheck confirms the title splash starts Level 1 and the first triple updates its goal and tutorial; the screenshots and trace are in [pass-02](research/mobile-review-2026-12-03/pass-02/README.md). See [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for official references, sampled video frames, local mobile screenshots, touch results, and remaining gaps. The vector object illustrations approximate the source 3D models, and later level layouts are not original level data. Match Out remains below the 80–90% audit threshold: the art still lacks the source's 3D geometry and textures, most later campaign layouts are representative, and the original music/effect stems cannot be isolated from the mixed third-party recording.

The Dec 3 [pass-03 review](research/mobile-review-2026-12-03/pass-03/README.md) tunes the Level 1 tutorial dim layer against a previously recorded empty-field source color, then replays the first triple with 390×844 mobile touch input. It is a single-color calibration because the source PNG and exact source sample coordinates are unavailable; it does not establish full-screen similarity.

The Dec 3 [pass-04 review](research/mobile-review-2026-12-03/pass-04/README.md) adds original orange/pear vector art for Level 2 and verifies a Level 2 Bunny triple by mobile touch, plus a fresh offline navigation with Chrome's HTTP cache disabled. The worker cache and offline asset check pass. Source image bytes were unavailable for a new frame diff, and the local board's regular layered layout and vector art still differ substantially from the source's dense 3D mound. **Match Out remains not passed at the 80–90% target.**
