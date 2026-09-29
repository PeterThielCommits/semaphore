# STATE
LAST_DONE: S5B — deterministic recognition state machine and service gestures
CURRENT_PHASE: S5B complete; automated gate PASS, camera tuning pending S8B
NEXT: S5C (session engine + end-to-end raw mission loop)
GATES: S0[x] S1[~] S2A[~] S2B[~] S3A[x] S3B[~] S4A[x] S4B[~] S5A[x] S5B[x] S5C[ ] S5D[ ] S6A[ ] S6B[ ] S6C[ ] S7A[ ] S7B[ ] S7C[opt] S8A[ ] S8B[ ] S8C[ ] S9A[ ] S9B[ ] S10[ ]
STACK: react/ts/vite; browser getUserMedia + self-hosted @mediapipe/tasks-vision Pose Landmarker Lite; VIDEO mode; GPU with CPU fallback; local model/WASM assets
CONVENTION: preview is mirrored by CSS; toRecognitionSpace is the only x transform (x →1-x); recognition space =0°=UP, clockwise; semantic leftWrist is landmark15
WHAT_CHANGED: S5B adds pure REST/DELETE-wave/SEND-hold detection with injected time, mutual exclusion and cooldown; deterministic 11-state reducer with FRAME/TICK effects, repeat-letter re-arm, confidence PAUSED framing, and empty-message SEND guard
TESTS: npm run typecheck ✓; npm test ✓ (104 tests, including 10 new S5B tests + seeded fuzz); npm run build ✓; Vite dev server HTTP200 on http://127.0.0.1:5173/ ✓
GATE_STATUS: S5B PASS — service gesture boundary/false-positive tests, reducer hold/re-arm/effects/confidence tests, seeded fuzz, typecheck and build all pass
ALPHABET: Directional Demo Alphabet (A–F), verified:false until camera measurements; ordered pairs: yes; perspective: signalperson anatomical left/right
GO/NO-GO: M1 <todo> M2 <pending> M3 <todo> M4 <todo> → level L<pending M2>
KEY FILES: src/recognition/serviceGestures.ts; src/recognition/stateMachine.ts; src/recognition/thresholds.ts; tests/serviceGestures.test.ts; tests/stateMachine.test.ts
KNOWN_LIMITATIONS: service gesture thresholds are §51 hypotheses pending physical S8B camera QA; six letter pairs remain unverified pending M2/M4; state machine is pure and will be wired to live mission/session UI in S5C
USER_ACTIONS_PENDING: manually verify S1 camera matrix, S2A model ready/FPS/delegate, M1 recorder, M2 jitter recorder in four poses, M3 median FPS, M4 physical leftWrist semantics, Back/unmount cleanup
CUTS_SO_FAR: en hint locale omitted; no analytics/session-result wiring; no free-input mode (P3); sandbox is debug-only; live mission execution waits for S5C
