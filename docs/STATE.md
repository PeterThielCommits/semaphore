# STATE
LAST_DONE: S4A — Error Analyzer pure logic:9 validators with strict priority, HintController, ru hint builders, acceptance tests A-H
CURRENT_PHASE: S4A complete; automated gate PASS
NEXT: S4B (ghost overlay + hint UI + error sandbox)
GATES: S0[x] S1[~] S2A[~] S2B[~] S3A[x] S3B[~] S4A[x] S4B[ ] S5A[ ] S5B[ ] S5C[ ] S5D[ ] S6A[ ] S6B[ ] S6C[ ] S7A[ ] S7B[ ] S7C[opt] S8A[ ] S8B[ ] S8C[ ] S9A[ ] S9B[ ] S10[ ]
STACK: react/ts/vite; browser getUserMedia + self-hosted @mediapipe/tasks-vision Pose Landmarker Lite; VIDEO mode; GPU with CPU fallback; local model/WASM assets
CONVENTION: preview is mirrored by CSS; toRecognitionSpace is the only x transform (x →1-x); recognition space =0°=UP, clockwise; semantic leftWrist is landmark15
WHAT_CHANGED: S4A added errorTypes (9 ErrorCode + priority chain), analyzeAttempt validators Visibility/Orientation/TorsoTilt/HandSide(gated by orderedPairs)/Elbow/Angle/SectorAmbiguity/Stability/Rearm, HintController (persist onset, min visible, priority-only immediate swap, clear grace), ru hint builders in strings.ts, new thresholds in thresholds.ts
TESTS: npm run typecheck ✓; npm test ✓ (41 tests,18 new S4A); npm run build ✓; dev server HTTP200 on http://127.0.0.1:5173/
GATE_STATUS: S4A automated PASS — scenarios A-H as unit tests, messages contain measured values, priority visibility>angle and orientation>elbow verified, no hint flicker verified; live-camera gates of earlier phases remain manual
ALPHABET: <verified: источник | DEMO alphabet>; ordered pairs: unknown (S5A decides; HandSide validator enabled via orderedPairs=true)
GO/NO-GO: M1 <todo> M2 <pending> M3 <todo> M4 <todo> → level L<pending M2>
KEY FILES: src/recognition/errorAnalyzer.ts; src/recognition/errorTypes.ts; src/recognition/hintController.ts; src/recognition/thresholds.ts; src/i18n/strings.ts; tests/errorAnalyzer.test.ts; plus prior hooks/vision/sector files
KNOWN_LIMITATIONS: angleToleranceDeg/maxTorsoTiltDeg/stabilityMaxDegPerSec are starter hypotheses until M2/QA measurements; Error Analyzer not yet wired into the live tracking pipeline (integration is S4B/S5C); camera-dependent behaviors still unverified on a real device
USER_ACTIONS_PENDING: manually verify S1 camera matrix, S2A model ready/FPS/delegate, M1 recorder, M2 jitter recorder in four poses, M3 median FPS, M4 physical leftWrist semantics, Back/unmount cleanup
CUTS_SO_FAR: no hint UI yet (S4B); en hint locale omitted (cheap to add later); no analytics/session-result wiring; no free-input mode (P3)