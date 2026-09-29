# STATE
LAST_DONE: S5A — Directional Demo Alphabet decision and data-driven mission catalog
CURRENT_PHASE: S5A complete; automated gate PASS, camera measurements pending
NEXT: S5B (state machine + service gestures)
GATES: S0[x] S1[~] S2A[~] S2B[~] S3A[x] S3B[~] S4A[x] S4B[~] S5A[x] S5B[ ] S5C[ ] S5D[ ] S6A[ ] S6B[ ] S6C[ ] S7A[ ] S7B[ ] S7C[opt] S8A[ ] S8B[ ] S8C[ ] S9A[ ] S9B[ ] S10[ ]
STACK: react/ts/vite; browser getUserMedia + self-hosted @mediapipe/tasks-vision Pose Landmarker Lite; VIDEO mode; GPU with CPU fallback; local model/WASM assets
CONVENTION: preview is mirrored by CSS; toRecognitionSpace is the only x transform (x →1-x); recognition space =0°=UP, clockwise; semantic leftWrist is landmark15
WHAT_CHANGED: S5A adds six-symbol Directional Demo Alphabet mappings, ordered-pair config, four 3-symbol missions, lookup/coverage tests, DEMO UI notice, and README disclosure
TESTS: npm run typecheck ✓; npm test ✓ (94 tests); npm run build ✓; Vite dev server HTTP200 on http://127.0.0.1:5173/ ✓
GATE_STATUS: S5A automated PASS — source URL, DEMO caveat, six mapped symbols, ordered=yes, unique pairs, and all missions covered; physical M2/M4 camera validation remains pending
ALPHABET: Directional Demo Alphabet (A–F), verified:false until camera measurements; ordered pairs: yes; perspective: signalperson anatomical left/right
GO/NO-GO: M1 <todo> M2 <pending> M3 <todo> M4 <todo> → level L<pending M2>
KEY FILES: src/recognition/letterMapper.ts; src/game/missionData.ts; tests/letterMapper.test.ts; src/recognition/errorAnalyzer.ts; docs/DECISIONS.md
KNOWN_LIMITATIONS: six pairs are demo mappings, not a complete historical alphabet; M2/M4 physical camera validation and threshold tuning remain pending; mission symbol order will be refined in S8B; service gestures are not implemented until S5B
USER_ACTIONS_PENDING: manually verify S1 camera matrix, S2A model ready/FPS/delegate, M1 recorder, M2 jitter recorder in four poses, M3 median FPS, M4 physical leftWrist semantics, Back/unmount cleanup
CUTS_SO_FAR: en hint locale omitted; no analytics/session-result wiring; no free-input mode (P3); sandbox is debug-only; mission execution waits for S5B/S5C
