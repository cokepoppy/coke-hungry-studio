# Nut Sort GO! — Pass 31

Pass 31 applies one further Level 3 correction: hide the flying green reward nut. The source's +400 ms Level 3 frame shows the green stack and the start of the clear ribbon, with no separate reward nut crossing the board. Level 3 has no pending screw reward in this route, so displaying that nut was inconsistent with both the source and game state.

[`pass31-level3-392x854-online.json`](pass31-level3-392x854-online.json) replays the ten-transfer mobile touch route after this change. The board finishes `4/0/4/4/0`, the result shows x12 with wallet 0, there is no viewport overflow, and no app runtime errors occur. The capture report's reward-nut bounds are zero after the Level 3 clear.

The requested +400 ms screenshot in this run completed 1271.5 ms late and is discarded for visual comparison. The settled +1300 ms visual comparison remains the 392×854 Pass 28 capture, whose screenshot was 111.3 ms late. Pass 31 does not claim a new timed-frame similarity result.

**Decision: still not release-ready.** The full level/room catalogs, physical Android Chrome, original audio stems, and broader source-matched UI/gameplay coverage remain open. Do not deploy or start Rotate Rings yet.
