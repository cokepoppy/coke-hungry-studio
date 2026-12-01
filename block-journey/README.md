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

**Overall status: Not passed for the requested 80–90% target.** The new 384×854 static Classic benchmark records 97.4% of the whole screen and 81.7%–97.1% of its measured regions within a maximum per-channel RGB difference of 16. That is one visual checkpoint, with the score set manually and no gameplay move replayed. It does not establish fidelity for the full game. The custom start screen, settings, gameplay state transitions, exact piece sequence, and Journey objectives/art/progression still need source comparison. Journey remains an explicit inference. The recording mixes music and effects, so the procedural Web Audio is still a placeholder rather than a verified sound match.

- Reproduction screenshot and region measurements: [research/classic-visual-audit/](research/classic-visual-audit/)
- The shared minimum acceptance gate: [../RESEARCH_PLAYBOOK.md](../RESEARCH_PLAYBOOK.md#6-fidelity-acceptance-gate)
