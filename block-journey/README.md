# Block Journey

Mobile-first web recreation of Block Journey's classic block puzzle and an original, inferred Journey mode.

## Run

From the repository root:

~~~sh
python3 -m http.server 4173
~~~

Open http://localhost:4173/block-journey/ in mobile Chrome. The page is designed to work offline after its first successful load.

## Reference and scope

- First-party sources, video timestamps, extracted-frame hashes, rule notes, and audio limits: [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md)
- Classic: drag one of three pieces onto an 8×8 board, clear full rows and columns, and continue until no current piece fits.
- Journey: four replayable seeded levels ask the player to clear lines through glowing marked blocks. The listing confirms a Journey mode built around illustrated jigsaw scenes, but does not document its puzzle rules; the collect-the-marked-blocks loop is an explicit playable inference, not a verified copy of the original level system.
- Best score, Journey progress, and audio preferences persist locally.
- The mobile version uses original Canvas drawing and procedural Web Audio cues. Video and captured game audio are not bundled.

## Current fidelity gaps

Available footage reviewed for this slice shows Classic play, not Journey. The Journey illustrations, exact board seeds, objective logic, level map, scoring, and original music have not been verified from first-party footage. The current four-level set is a compact original approximation and can be replaced after better references are available.
