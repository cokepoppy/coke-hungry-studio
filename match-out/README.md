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
- The Level 1 opening HUD, wide tutorial strip, item spacing, dim layer, and booster labels were compared with the sampled source frame at a 390×844 mobile viewport. Completing Level 1 opens the sampled “Well Done!” result card, then the Level 2 booster-selection dialog. Level 2 uses the observed bunny goal (18 pieces), a five-minute timer, a seven-slot bar, and the five source-visible object families: bunny, carrot, corn, broccoli, and egg-like toy. The Level 2 mix is deterministic; filler counts remain an implementation estimate because the source does not publish them. Strawberry, avocado, robot, bear, bunny, corn, carrot, broccoli, egg, donut, pineapple, apple, orange, and pear use original glossy SVG approximations; remaining types still use platform emoji. Pieces have lift, clear, and sparkle feedback. Audio is synthesized with Web Audio.

A 2026-12-03 targeted mobile touch recheck confirms the title splash starts Level 1 and the first triple updates its goal and tutorial; the screenshots and trace are in [pass-02](research/mobile-review-2026-12-03/pass-02/README.md). See [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md) for official references, sampled video frames, local mobile screenshots, touch results, and remaining gaps. The vector object illustrations approximate the source 3D models, and later level layouts are not original level data. Match Out remains below the 80–90% audit threshold: the art still lacks the source's 3D geometry and textures, most later campaign layouts are representative, and the original music/effect stems cannot be isolated from the mixed third-party recording.

The Dec 3 [pass-03 review](research/mobile-review-2026-12-03/pass-03/README.md) tunes the Level 1 tutorial dim layer against a previously recorded empty-field source color, then replays the first triple with 390×844 mobile touch input. It is a single-color calibration because the source PNG and exact source sample coordinates are unavailable; it does not establish full-screen similarity.

The Dec 3 [pass-04 review](research/mobile-review-2026-12-03/pass-04/README.md) recovers the 25.9853s Level 2 source frame, aligns the HUD/pile silhouette, and adds item art. [Pass 05](research/mobile-review-2026-12-03/pass-05/README.md) narrows the pool to the visible source families, stabilizes the seeded board, and adds broccoli / source-style egg SVGs. [Pass 06](research/mobile-review-2026-12-03/pass-06/README.md) scales and positions the locked booster row against that frame; full-frame RGB MAE falls from 38.88 to 38.35/255 while board/collection MAE remains 51.76/255. These are pixel-error diagnostics, not similarity percentages. The board art and object positions still differ materially from the original 3D pile, so **Match Out is still not passed at the 80–90% target.**

The Dec 4 [pass-08 review](research/mobile-review-2026-12-04/pass-08/README.md) adds seeded scatter and per-piece scale variation to the Level 2 board. The same source/local opening-frame comparison changes full-frame RGB MAE from 38.3528 to 38.3340/255 and board/collection MAE from 51.7621 to 51.7230/255; this small delta is not evidence of high whole-screen similarity. The pass also replays a Bunny triple via mobile touch and verifies v21 offline launch. Match Out remains **not passed** at the 80–90% target.

The Dec 4 [pass-09 review](research/mobile-review-2026-12-04/pass-09/README.md) tightens Level 2 pile height and anchor against the retained 25.9853s source frame. The HSV-mask vertical bounds are within two pixels; full-frame RGB MAE changes 38.3340→37.9368/255 and board/collection MAE 51.7230→51.1032/255. A mobile touch replay still clears Bunny `18→15`, and a fresh v23 service worker opens all 63 objects offline. These are image-error and behavior diagnostics, not a whole-game similarity score. Match Out remains **not passed** at the 80–90% target.

The Dec 6 [pass-10 review](research/mobile-review-2026-12-04/pass-10/README.md) retunes the deterministic Level 2 pile against the retained 25.9853s frame: the saturated pile bounds now differ from the source by at most one pixel per edge, and the mean uniquely paired same-family center distance falls 55.60→33.25px across manually marked anchors. The board-region RGB MAE falls 51.1032→49.4088/255; these are one-frame diagnostics, not a similarity score. Fresh 390×844 and 360×640 Chrome touch replays each clear Bunny `18→15`, and v25 launches the 63-object board offline. The vector pile still differs visibly from the original thick, lit 3D models; full campaign, exact win/failure behavior and original audio are not validated.

The Dec 6 [pass-11 review](research/mobile-review-2026-12-06/pass-11/README.md) replaces the Level 2 rectangular scatter with 42 manually source-anchored foreground centers and 21 clearly marked inferred rear pieces. Against the same 25.9853s still, board/collection RGB MAE improves `49.4088→44.5317/255`; the front-object centers follow annotations with `0.01px` mean residual by construction (annotations are uncertain by about ±4 px). Fresh 390×844 and 360×640 Chrome touch replays still clear Bunny `18→15`, and v27 opens the 63-object board offline. The source models remain visibly more volumetric than the local SVGs; only one Level 2 opening is source-mapped, and audio/campaign evidence remains incomplete. Match Out remains **not passed** at the 80–90% target.

The Dec 7 [pass-12 review](research/mobile-review-2026-12-07/pass-12/README.md) brightens the Level 2 board's radial highlight against the same 25.9853s third-party still: board/collection RGB MAE falls `44.5317→43.7130/255` and the full-frame MAE `33.7890→33.2865/255`. Chrome touch replays at 390×844 and 360×640 still clear Bunny `18→15` with no overflow or exceptions. This is a localized background change; original 3D object art, most level data and source audio remain open. Match Out remains **not passed** at the 80–90% target.

The Dec 8 [pass-13 review](research/mobile-review-2026-12-08/pass-13/README.md) stacks and enlarges the Level 2 rabbit goal chip to match the source frame's icon-above-count arrangement. Against the same 25.9853s source still, goal-area MAE falls `28.6726→18.2660/255`, header/goal MAE `9.4860→8.4918/255`, and full-frame MAE `33.2865→33.0675/255`; the board-region error is effectively unchanged. These are single-frame pixel diagnostics, not a whole-game similarity score. Chrome touch replays at 390×844 and 360×640 still clear Bunny `18→15`, and v29 launches the 63-piece level offline. Source 3D art, inferred rear-piece order and level data, original audio, full campaign behavior, and physical Android validation remain unverified. Match Out remains **not passed** at the 80–90% target and was not deployed.
