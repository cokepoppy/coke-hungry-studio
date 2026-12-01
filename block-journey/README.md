# Block Journey

Mobile-first recreation slice for Block Journey. Classic visuals and clear feedback were revised against a third-party gameplay recording; Journey mode remains an explicitly inferred approximation.

## Run

From the repository root:

~~~sh
python3 -m http.server 4173
~~~

Open http://localhost:4173/block-journey/ in mobile Chrome. The page is designed to work offline after its first successful load.

## Reference and scope

- First-party sources, video timestamps, extracted-frame hashes, rule notes, and audio limits: [research/REFERENCE_NOTES.md](research/REFERENCE_NOTES.md)
- Frame-time and SHA-256 ledgers for the reviewed video ranges: [research/classic-video-audit/](research/classic-video-audit/)
- Classic: drag one of three pieces onto an 8×8 board, clear full rows and columns, and continue until no current piece fits.
- Journey: four replayable seeded levels ask the player to clear lines through glowing marked blocks. The listing confirms a Journey mode built around illustrated jigsaw scenes, but does not document its puzzle rules; the collect-the-marked-blocks loop is an explicit playable inference, not a verified copy of the original level system.
- Best score, Journey progress, and audio preferences persist locally.
- The mobile version uses original Canvas drawing and procedural Web Audio cues. Video and captured game audio are not bundled.

## Current fidelity gaps

**Status: Not passed for the requested 80–90% target.** The 390×844 Classic board now aligns closely with the sampled 384×854 recording, including its flat 8×8 grid, three observed block colors, score placement, clear points, and row-aligned combo/blue clear feedback. The custom start screen, settings, exact piece queue, and Journey objectives/art/progression have not been verified against the original app. Journey is still a compact playable inference. The original music and isolated sound cues are also unavailable, so the current Web Audio cues do not count as a sound match.
