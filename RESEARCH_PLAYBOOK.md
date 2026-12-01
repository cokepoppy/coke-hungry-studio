# Game research playbook

Use this workflow for each game, keeping the investigation and implementation inside that game's directory. Keep the work within two days.

## 1. Establish the reference

1. Find the title on Hungry Studio's official site and the first-party App Store or Google Play listing.
2. Record the exact listing title, package or app URL, version/date, listed modes, and the claims the source makes about rules.
3. Find the official game channel on YouTube. Prefer a real play capture for rules and timing; use a promotional edit only for the visuals it actually shows.
4. Write down which findings are directly visible, which are stated in the listing, and which are still guesses.

## 2. Watch a video frame by frame

For a YouTube source, capture metadata (video ID, title, uploader, upload date, duration, resolution, frame rate, source hash) and download a temporary local review copy. Keep the source video outside Git; commit source URLs, timestamps, hashes, and observations instead.

The Solitaire Master reference project contains a reproducible AVFoundation extractor at tools/extract_video_window.swift. On macOS it extracts frames at exact requested media times, records the actual decoded time and PNG hash, and writes a manifest. For a first pass, request one frame every 0.5–1 second and make a contact sheet. Then choose action windows and extract at the source frame interval (for example, 1/30 second) around a placement, line clear, level transition, or game-over transition.

If FFmpeg is available, tools/video_frame_audit.py from that reference project can instead preserve source PTS for every decoded frame and produce a ledger and contact sheets. The audit command is documented in that project's docs/video-frame-audit.md. Do not infer motion timing from a sparse contact sheet: inspect every frame in the chosen action window and note the first changed frame, animation start, settling frame, score change, overlay entrance, and exit.

## 3. Reconstruct the rules and progression

Make an action table with before-state, input, after-state, score/progress change, and evidence timestamp. Check the same action at least twice if footage allows. Separate game rules from tutorial overlays, advertisements, promotional challenges, and limited-time events.

For a puzzle game, write the board dimensions, legal moves, piece or tile generation, line/board clear rules, scoring, undo/retry behavior, win/loss conditions, and persistence. For level-based games, record the goal and completion condition for each observed level type. Implement the smallest set of real rules that produces a complete playable loop before adding modes.

## 4. Study music and sound effects

Keep video and audio on the same media timeline. Decode audio to PCM, record sample rate, channels, hashes, and the exact extraction window. Measure short-window RMS/peak and a spectrogram around visually confirmed actions, then listen to those windows if possible.

A promotional video's track may mix music, narration, sound design, and game effects. A waveform peak near an action does not by itself prove which cue caused it. Use repeated captures, neighboring frames, and source matching before assigning a sound to an action. Record uncertainty. If there is no clean source cue, compose an original Web Audio cue with similar duration, pitch movement, envelope, and brightness; do not label it as a copied original recording.

Implement separate controls for effects and music. Resume AudioContext only after a user gesture, handle page visibility, and check that audio output is audible rather than relying only on a running context state.

## 5. Build and close the two-day slice

- Day 1: source audit, reference notes, board/state model, touch input, scoring, win/loss or level progression.
- Day 2: visual polish, animation timing, audio, persistence, responsive layout, mobile Chrome preview, and cleanup.

Prefer CSS/SVG/Canvas assets made for the project over copied promotional images. Keep a short README.md in the game directory with its run path, source links, implemented modes, and unresolved fidelity gaps.


## 6. Fidelity acceptance gate

Do not call a game an 80–90% recreation based on one attractive screenshot or a playable prototype. Keep a scorecard for the screens and states shown in source material, grouped into visual UI, core rules/scoring, interaction and progression, animation timing, and music/effects. Each entry must cite a first-party source or a timestamped gameplay reference and say whether it was reproduced, inferred, or left open.

- **Visual UI:** capture at the reference viewport and compare without resizing. For each representative screen and major region, at least 80% of pixels must have a maximum RGB-channel difference of 16 or less. Exclude only identified recorder/OS overlays, and report both the whole-screen and per-region measurements so blank backgrounds cannot hide a mismatch.
- **Rules and interaction:** replay every observed rule case and compare the board/state, score, available pieces, and result. A title cannot pass while its main mode, win/loss loop, or required touch gesture is still a placeholder.
- **Animation:** inspect a dense source-frame window at the source frame rate. Record the start, peak, settle, and exit frame for each important effect; verify the same order and timing locally.
- **Audio:** compare music and action cues separately when the source allows it. If a recording mixes music, effects, and edits so a cue cannot be identified, mark audio as unverified and keep the title below the overall gate.
- **Progression:** verify observed level goals, success/failure, retry/next-level behavior, and persistence. Do not present inferred goals or artwork as source-accurate.

The 80% per-region rule is a minimum visual benchmark, not an overall pass. Every major dimension must have source-backed evidence; any unverified major mode or audio layer keeps the game marked **Not passed**. Respect the two-day cap and report the remaining gaps at the cap rather than hiding them behind an overall percentage.
