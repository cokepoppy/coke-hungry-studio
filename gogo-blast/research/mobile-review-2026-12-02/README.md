# Level 3 mobile review — 2026-12-02

Source: the third-party YouTube gameplay recording linked from `../REFERENCE_NOTES.md`, compared against source frame 16 (board start) and the sampled frames 18–25 (clear sequence). The video is 290×640 at about 30 fps. Frame 16 SHA-256: `7d6fd79f7a9295c8d878437d66dc494e47d8ff234994cf71cd24b3fed625377d`.

## What the source shows

The Level 3 board is a compact, monochrome navy 11×10 route layout with nine arrowheads. It combines two upward routes on the left, a long top/outer loop, nested center bends, a right-side zigzag, and two lower routes. The first stable frame sampled at 16 s reads 0%. The next sampled states show 11%, 22%, 33%, and 44%, then jump to 67%, 78%, 89%, and 100%. With nine arrows, the 44-to-67 gap implies one intervening 56% state that the 1 fps sample did not capture.

The local board now draws nine routes from those visible line shapes. The local 290×640 screenshots show the [initial board](level3-initial-290x640.png), the [100% cleared board](level3-complete-290x640.png), and the [Level 4 victory card](level3-victory-290x640.png). After the final arrow, the local `Well done!` screen advances to Level 4 as in the sampled source interstitial at 27 s. The original source frame and video remain outside the repository.

## Touch replay

Chrome 158 mobile emulation used a 290×640 viewport, device scale factor 1, and CDP `Input.dispatchTouchEvent` start/end events at the rendered arrow paths. Nine taps reached the following states:

| Tap | Arrow | Progress | Combo |
|---:|---|---:|---:|
| 1 | a | 11% | — |
| 2 | b | 22% | 2 |
| 3 | c | 33% | 3 |
| 4 | f | 44% | 4 |
| 5 | h | 56% | 5 |
| 6 | i | 67% | 6 |
| 7 | e | 78% | 7 |
| 8 | d | 89% | 8 |
| 9 | g | 100% | 9 |

The exact tap coordinates, remaining arrow counts, and runtime browser version are in [touch-trace.json](touch-trace.json). This was simulated Chrome touch input, not a physical Android device.

## Path comparison

The source frame and local capture were compared without registration in a `(72,265)–(220,400)` pixel crop. Both images are 290×640. A navy mask uses Rec. 709 sRGB luminance `<105`. Exact IoU is 51.49%; symmetric F1 with a 1-pixel square-neighborhood tolerance is 89.23%, and with a 2-pixel tolerance it is 92.15%. Pixel counts and method inputs are in [level3-path-mask.json](level3-path-mask.json).

These measurements cover the path mask only. The HUD, typography, audio, source animation timing, and subsequent level layouts were not scored in this pass; this evidence does not support an 80–90% whole-game claim.
