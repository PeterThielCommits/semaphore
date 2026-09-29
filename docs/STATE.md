# STATE
LAST_DONE: S4B — live analyzer-to-hint pipeline, target ghost overlay, hint card, debug sandbox
CURRENT_PHASE: S4B complete; automated gate PASS, camera gate pending
NEXT: S5A (alphabet decision + mission data)
GATES: S0[x] S1[~] S2A[~] S2B[~] S3A[x] S3B[~] S4A[x] S4B[~] S5A[ ] S5B[ ] S5C[ ] S5D[ ] S6A[ ] S6B[ ] S6C[ ] S7A[ ] S7B[ ] S7C[opt] S8A[ ] S8B[ ] S8C[ ] S9A[ ] S9B[ ] S10[ ]
STACK: react/ts/vite; browser getUserMedia + self-hosted @mediapipe/tasks-vision Pose Landmarker Lite; VIDEO mode; GPU with CPU fallback; local model/WASM assets
CONVENTION: preview is mirrored by CSS; toRecognitionSpace is the only x transform (x →1-x); recognition space =0°=UP, clockwise; semantic leftWrist is landmark15
WHAT_CHANGED: S4A error analyzer remains pure; S4B adds LiveAttemptTracker over real normalized frames, robust landmark confidence, z-depth body orientation score, corrected torso tilt, measured target ghost, one-card ErrorHint, and ?debug=1&sandbox=1 selector
TESTS: npm run typecheck ✓; npm test ✓ (90 tests, 8 new camera/regression); npm run build ✓; dev server HTTP200 on http://127.0.0.1:5173/
GATE_STATUS: S4B automated PASS — real frame path is wired camera→landmarks→features→analyzer→HintController→feedback; frontal synthetic frame no longer fails orientation, low hip confidence does not invent orientation error, elbow error reaches analyzer; manual camera TEST A-G and latency remain pending
ALPHABET: <verified: источник | DEMO alphabet>; ordered pairs: unknown (S5A decides; HandSide validator enabled via orderedPairs=true)
GO/NO-GO: M1 <todo> M2 <pending> M3 <todo> M4 <todo> → level L<pending M2>
KEY FILES: src/recognition/liveAttempt.ts; src/components/TargetPoseOverlay.tsx; src/components/ErrorHint.tsx; src/hooks/useSectorRecognition.ts; src/recognition/errorAnalyzer.ts; src/recognition/hintController.ts; tests/liveAttempt.test.ts
KNOWN_LIMITATIONS: minBodyOrientationScore/angleToleranceDeg/maxTorsoTiltDeg/stabilityMaxDegPerSec are starter hypotheses until M2/QA measurements; z-depth score depends on MediaPipe depth quality; target list is a S4B diagnostic selector, not the final alphabet; camera-dependent TEST A-G and latency remain unverified on a real device
USER_ACTIONS_PENDING: manually verify S1 camera matrix, S2A model ready/FPS/delegate, M1 recorder, M2 jitter recorder in four poses, M3 median FPS, M4 physical leftWrist semantics, Back/unmount cleanup
CUTS_SO_FAR: en hint locale omitted (cheap to add later); no analytics/session-result wiring; no free-input mode (P3); sandbox is debug-only
