# Mobile fidelity review — Pass 08

**Result: NOT PASSED for whole-game 80–90% fidelity.** This pass improves the stock tray and three-card waste fan against the current Apple App Store gallery, and aligns the draw pile with the store's description of the game loop. It does not verify the exact deal, level data, animation timing, or audio.

## References

- [Apple App Store listing](https://apps.apple.com/us/app/word-solitaire-go/id6758197491), version 1.3.1 at retrieval on 2026-12-07.
- [Developer website](https://www.hurelax.com/), which provides a general Word Solitaire Go description but no attributable playable capture.
- The first Apple gallery still was retrieved at 221×480 and is recorded with its URL and SHA-256 in [`official-gallery-sources.json`](official-gallery-sources.json). Its visible state has 15 moves, stock count 3, foundations Sea life 4/5, Numbers 1/3, Flowers 0/5, and three waste faces.
- YouTube query: `"Word Solitaire Go" "Nebula Studio" gameplay`. No official or same-package gameplay capture was identified; unrelated similarly named titles were excluded. No attributable clean soundtrack or isolated effects were available.

## Changes in this pass

- Calibrated the rounded stock tray to 264×123 CSS px at 390×844. The estimated source rim is `[36,313,185,385]` in the 221×480 still; the local tray scales to `[35.7,314.5,185.3,384.45]`.
- Rendered the newest three waste cards as a layered fan, with only the latest card interactive.
- Kept all group cards in the tableau and replaced a displaced tableau word with that group card in the stock. This follows the store listing sequence: establish a group foundation, then draw matching word cards. The exact original deal remains unknown, so this is a rule interpretation, not proof of source equivalence.
- Tuned the blue backdrop and pink card back against the Apple still. On the documented side-background mask, RGB MAE fell from 5.7372 to 2.6463/255. This is a restricted region measurement, not a whole-screen similarity score.
- Bumped the service worker cache to `word-solitaire-go-shell-v10`.

## Mobile interaction evidence

Chrome DevTools Protocol touch replays were captured at 390×844 and 360×640 CSS px, DPR 3. The full actions and screenshots are in [`after/touch-replay-390x844-dpr3.json`](after/touch-replay-390x844-dpr3.json) and [`after-360/touch-replay-360x640-dpr3.json`](after-360/touch-replay-360x640-dpr3.json).

- At both sizes, six stock draws were checked and all exposed stock/waste cards were word cards; the three-card waste fan rendered correctly.
- A mismatched category placement left the move count at 26 and did not open the foundation. A matching group placement changed moves 26→25; a matching word changed 25→24 and advanced Sea life to 1/5.
- Tapping through the remaining move budget reached the loss modal. Both replays report zero runtime errors.
- This is simulated mobile Chrome input, not a physical Android device. At 360×640 the compact tray is 245×60 CSS px; at 390×844 it leaves 12 CSS px between tray and toolbar.
- An offline reload was verified from shell cache `word-solitaire-go-shell-v10`; the script is [`offline-check.mjs`](offline-check.mjs).

## Measurements and gaps

| Area | Evidence / current status |
| --- | --- |
| Tray geometry | Estimated rim edge mean absolute error improved 21.213→0.662 px. It measures approximate bounds only. |
| Side backdrop | Masked RGB MAE improved 5.7372→2.6463/255; mask and counts are recorded in [`comparison.json`](comparison.json). |
| Core loop | Touch-checked category validation, word matching, stock draw, move decrement, and loss flow. Exact rule/deal equivalence remains unverified. |
| Screens / levels | Five official gallery stills were archived by URL/hash. Only one still provides a direct in-round geometry comparison. First-three-level capacities are visible, but exact deals and most word lists are unavailable. |
| Animation | No attributable source video was found, so source frame timing and transitions were not compared. |
| Music / effects | No attributable source audio was available; no sound-match claim is made. |
| Whole-game score | Not assigned. The regional measurements cannot establish 80–90% whole-game fidelity. |

## Reproduction

From this worktree, serve `word-solitaire-go/` as a static site. Run `mobile-replay.mjs` against the local Chrome DevTools endpoint to recapture the two mobile touch paths; `compare_reference.py` regenerates the still-image geometry and masked-background measurements when the official first still is available locally at `/tmp/wsg-pass08/official-1.jpg`.

