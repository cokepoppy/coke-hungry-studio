# MathCross Master Pass 07 — current-store asset access no-go

Date: 2026-12-06  
Branch: `codex/mathcross-master`  
Decision: **NO-GO for a current-version visual restyle; whole game remains NOT PASSED.**

## Scope

This pass rechecked the current official listings and searched for a newer same-version gameplay capture. The goal was to resolve the known split between the present store-gallery art and the older wood-grain video before changing the UI.

The current Google Play listing is the primary current-version reference. It identifies `MathCross Master!` by Nebula Studio / HURELAX PTE. LTD., last updated 2026-08-19, and describes crossing row/column equations, drag placement, order of operations, four difficulties, daily quests, flowers/trophies, hints/notes, Endless, and a no-pressure/no-timer experience. The page exposes five official gameplay screenshots at the image URLs recorded in [`source-gallery.json`](source-gallery.json).

Pass 05's browser inspection of that gallery recorded a pale-blue/white presentation, heart row, elapsed clock/pause control, green number tray, and three bottom tools. That visual description is useful, but the screenshot pixels and a same-state screenshot were not retained in the repository. The available 2025 YouTube capture remains a third-party wood-grain build and cannot establish the current UI.

## Source checks

| Source | Current observation | Use in this pass |
|---|---|---|
| [Official Google Play listing](https://play.google.com/store/apps/details?id=com.nebula.crossmath) | Official description and five screenshot links; current listing says updated 2026-08-19. | Primary current-version source, but the screenshot image bytes could not be fetched in this environment. |
| [Official Apple App Store listing](https://apps.apple.com/us/app/mathcross-master/id6752387377) | Same app and seller, with five screenshot placeholders exposed in the extracted page. Clicking its image link resolved to a 1×1 GIF, not a usable game screenshot. | Confirms listing/version lineage, no pixel sample. |
| [Official HURELAX site](https://www.hurelax.com/) | Lists MathCross Master in the studio portfolio; no game-specific page or playable build found. | Confirms title/publisher, no screen assets. |
| [IOSTouchplayHD gameplay video](https://www.youtube.com/watch?v=ytm2llCmpsk) | The same 2025 third-party wood-grain video already used by Pass 04–06. Current searches did not surface a newer attributable capture. | Older logic and Easy Level 5 board only; explicitly excluded from current-art comparison. |

## Asset retrieval failure and decision

The official Play page's five screenshot image URLs are present in `source-gallery.json`. Two direct `curl -fL --max-time 20` requests to the Google Play image CDN timed out after about 20 seconds with zero bytes. The web text extractor returns the image URLs but no pixel data. The App Store extractor's image link resolves to `https://apps.apple.com/assets/artwork/1x1.gif`, which is not one of the gameplay captures.

Without those pixels, there is no reliable board-box, panel, color, type, or button measurement for a source-matched current-version edit. Replacing the existing wood UI with a guessed pale-blue theme—or inventing the exact timer/life/tool behavior from a gallery description—would risk making the implementation less faithful. **No product code or visual style was changed in Pass 07.**

## Version and audio limits

The older video still documents the arithmetic loop and one exact Easy Level 5 opening, but it is not evidence for current-version visuals. The official listing text says there is no time pressure while Pass 05's gallery notes a visible clock; the clock's exact semantics cannot be established from the listing text alone. No direct current-version gameplay video or clean original music/effect stems surfaced, so audio remains an unverified local Web Audio approximation.

## Verdict

This is a source-boundary audit, not an implementation pass. MathCross remains below the requested 80–90% threshold: current art cannot be compared pixel-for-pixel from available local evidence, and the full level/data and clean audio are still unavailable. Do not mark this game release-ready from a localized old-version board comparison.

## Reproduction

From this directory, verify the report and source URL manifest with:

```sh
shasum -a 256 -c SHA256SUMS
```
