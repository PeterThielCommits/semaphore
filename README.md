# SEMAPHORE

> **Your body is the keyboard.**

SEMAPHORE is a browser-only webcam mini-game for sending a short silent message with arm poses. It explores hands-free input and explainable motion recognition: a person moves, the camera extracts body landmarks, and the app turns the measured pose into a mission action, a corrective hint, or a result.

The strongest demo moment is **wrong movement -> specific error -> correction -> success**, not the final score.

## Problem And Concept

Typing is not always convenient or possible. SEMAPHORE is an interaction experiment for silent, playful, camera-based communication without touching a keyboard. The camera is required: without a live webcam there is no input signal.

The main flow is landing -> camera permission -> calibration -> tutorial -> mission -> Error Mode correction -> message sent -> local result. Quick Practice is an optional angle check using the same recognition engine.

## Architecture

The application is a Vite + React + TypeScript browser app. React renders the UI; the tracking loop stays outside React state and publishes low-rate UI snapshots.

```text
Camera stream
  -> MediaPipe Pose Landmarker (landmarks only)
  -> visibility validation
  -> one mirror transform + pose normalization
  -> arm geometry features
  -> sector quantization / service gesture detection
  -> circular smoothing, hysteresis and hold timing
  -> state machine
  -> action or Error Analyzer
  -> UI feedback
  -> score/session
  -> localStorage result
```

Relevant modules are separated by responsibility:

- `src/vision`: camera frames, MediaPipe tracking, normalization and features.
- `src/recognition`: sectors, temporal validation, service gestures, state machine and Error Mode.
- `src/game`: mission data, session lifecycle, scoring and local persistence.
- `src/components` and `src/app`: camera stage, skeleton/target overlays, HUD, hints and result UI.
- `src/audio`: optional local WebAudio feedback.

## How Recognition Works

MediaPipe Pose Landmarker supplies landmarks only. Our code validates visibility, centers and scales the pose around the shoulders, removes shoulder roll, computes arm angles/elbow angles/torso orientation, and quantizes arm directions into eight sectors. Angles use the project convention **0 degrees = UP, clockwise**.

The preview is mirrored with CSS for natural interaction. Recognition applies exactly one explicit transform in `src/vision/normalization.ts`: `x -> 1 - x`. No other recognition module flips coordinates. Semantic `leftWrist` remains landmark 15, so ordered pairs use the signalperson's anatomical left and right sides.

Temporal logic uses a five-frame circular median, sector hysteresis and an injected-clock hold/cooldown. Service actions are separate from letters:

- REST re-arms the next repeated symbol.
- DELETE is a wave and has priority over SEND.
- SEND is a still hold.

Thresholds are centralized in `src/recognition/thresholds.ts`. They are starting hypotheses, not camera accuracy claims. Current values include a 500 ms pose hold, 8 degree sector hysteresis, 20 degree angle tolerance, 155 degree straight-elbow threshold, and 300 ms error persistence. See `docs/MEASUREMENTS.md` for the actual measurement status.

## Error Mode

The Error Analyzer returns one best actionable correction in a fixed priority order: visibility -> body orientation -> torso tilt -> hand side -> elbow -> arm angle -> sector ambiguity -> stability -> re-arm. A hint includes the measured value or delta, the expected condition, and a direction for correction. Hints persist long enough to read and are not replaced by lower-priority noise.

Low-confidence frames pause recognition and ask for better framing instead of guessing. The deterministic Error Mode coverage includes wrong angle, bent elbow, missing wrist, body orientation, instability, wrong side, sector boundary and repeated symbol; live camera correction still requires a physical run.

## Demo Alphabet

The current build uses a **Directional Demo Alphabet**, not a complete historical semaphore table. The six project-defined pairs in `src/recognition/letterMapper.ts` are `A-F` and remain `verified: false` until the M2/M4 camera measurements are completed. Pairs are ordered as `(left arm sector, right arm sector)` from the signalperson's perspective.

An open reference confirms the contemporary semaphore model uses two arms in eight directions, but it is not used to claim that our six demo pairs are historical mappings: [The Scout Association semaphore signals PDF](https://prod-cms.scouts.org.uk/media/5508/generic-resources/semaphore-signals.pdf). REST, DELETE WAVE and SEND HOLD are product service actions, not historical letters.

## Our Code And Third-Party Code

| Area | Ownership | Details |
|---|---|---|
| UI, mission flow and styling | Ours | React components, state transitions and visual feedback in `src/` |
| Normalization, geometry and recognition | Ours | Feature extraction, sectors, smoothing, state machine and Error Analyzer |
| Scoring and records | Ours | Deterministic local scoring and versioned localStorage persistence |
| Pose landmarks | Third-party | MediaPipe Tasks Vision Pose Landmarker Lite, Apache-2.0 distribution |
| UI/runtime foundation | Third-party | React and React DOM |
| Build tooling | Third-party | Vite, TypeScript and Vitest |
| Initial scaffold | Third-party boilerplate | The Vite/React template is disclosed as project boilerplate |

## Setup And Commands

Requirements: a current Node.js installation and a browser with webcam support. Install dependencies and run the local development server:

```bash
npm install
npm run dev
```

Available checks:

```bash
npm run typecheck
npm test
npm run build
npm run preview
```

The model asset is checked into `public/models/pose_landmarker_lite.task`; MediaPipe WASM assets are in `public/wasm`. No CDN is required at runtime. For local camera access, use the Vite URL shown by the dev server. Production camera access requires HTTPS.

## Deployment

The static production build is configured for Vercel in `vercel.json`: `npm run build`, output `dist`, SPA fallback, WASM MIME headers and immutable caching for model/WASM assets. The verified production URL is [semaphore-green.vercel.app](https://semaphore-green.vercel.app). S9A smoke evidence recorded HTTPS loading, favicon HTTP 200, camera permission, pose model loading, refresh, and access from a non-development device.

## Camera And Privacy

Use a laptop/desktop in landscape framing with the full upper body and both arms visible, stable lighting, and enough distance for the wrists to remain in frame. The app needs camera permission and a live stream; it does not claim phone support or a reliability percentage.

Video frames and pose processing stay on the device. Camera data is not uploaded, saved, sent to a backend, or used for an online account. There is no backend, authentication, database or leaderboard.

## Implemented Bonuses

- Own landmark-to-action recognition logic rather than a gesture-classifier shortcut.
- Deterministic score, streak and correction accounting.
- Best score, accuracy, streak and last-session summary in localStorage.
- Optional synthesized WebAudio tones with mute preference persistence.
- CSS visual feedback and reduced-motion handling.
- Quick Practice / Angle Lab using the same recognition engine.

Phone support is intentionally not claimed because it has not been tested on a phone.

## Tested Evidence And Limitations

Automated evidence currently passes: `npm run typecheck`, `npm test` (154 tests at S9A), and `npm run build`. Production smoke testing is recorded in `docs/STATE.md` and `docs/QA_MATRIX.md`.

The following remain pending and must not be inferred from automated tests: M1 visibility, M2 angle jitter, M3 FPS, physical M4 left/right verification, the 15-case S8B camera matrix, stranger usability testing, a full camera mission run, reduced-motion compositor measurements, and numeric accuracy/reliability. `docs/MEASUREMENTS.md` and `docs/QA_MATRIX.md` are the sources of truth for these limits.

## Project Records

- `docs/STATE.md` records phase gates, tested evidence and pending user actions.
- `docs/DECISIONS.md` records architectural decisions and their sources.
- `docs/MEASUREMENTS.md` records only real camera/browser measurements.
- `docs/QA_MATRIX.md` records automated and manual QA status.
