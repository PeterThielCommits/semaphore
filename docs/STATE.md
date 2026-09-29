# STATE
LAST_DONE: S5C — session engine and end-to-end raw mission loop
CURRENT_PHASE: S5C automated implementation complete; live-camera GATE requires user action
NEXT: Manual S5C camera GATE, then S5D (early deploy + smoke test) in a new session
GATES: S0[x] S1[~] S2A[~] S2B[~] S3A[x] S3B[~] S4A[x] S4B[~] S5A[x] S5B[x] S5C[~] S5D[ ] S6A[ ] S6B[ ] S6C[ ] S7A[ ] S7B[ ] S7C[opt] S8A[ ] S8B[ ] S8C[ ] S9A[ ] S9B[ ] S10[ ]
STACK: react/ts/vite; browser getUserMedia + self-hosted @mediapipe/tasks-vision Pose Landmarker Lite; VIDEO mode; GPU with CPU fallback; local model/WASM assets
CONVENTION: preview is mirrored by CSS; toRecognitionSpace is the only x transform (x →1-x); recognition space =0°=UP, clockwise; semantic leftWrist is landmark15
WHAT_CHANGED: pure session engine applies ADD/DELETE/SEND and tracks target/message/actions/errors/corrections/time; useMission wires live features → sectors/service gestures → target analyzer → state machine → session at ≤10 Hz UI publication; raw mission selector/HUD/bilateral target/error hint/SEND prompt/result complete the UI path
TESTS: npm run typecheck ✓; npm test ✓ (107 tests, 3 new session-engine tests; suite also discovers passing tests under untracked .kilo worktree); npm run build ✓; Vite dev server HTTP200 on http://127.0.0.1:5173/ ✓
GATE_STATUS: S5C PARTIAL — automated gate PASS; physical requirement (two complete live-camera runs without reload, console clean, intentional error + delete + send) not claimed
ALPHABET: Directional Demo Alphabet (A–F), verified:false until camera measurements; ordered pairs: yes; perspective: signalperson anatomical left/right
GO/NO-GO: M1 <todo> M2 <pending> M3 <todo> M4 <todo> → level L<pending M2>
KEY FILES: src/game/sessionEngine.ts; src/hooks/useMission.ts; src/components/CameraStage.tsx; tests/sessionEngine.test.ts
KNOWN_LIMITATIONS: S5C camera gate is unverified; service/letter thresholds remain §51 hypotheses pending M2/S8B; all six pairs remain verified:false pending M2/M4; result scoring/persistence belongs to S7A
USER_ACTIONS_PENDING: run one mission twice without reload; intentionally trigger one correction, DELETE, then SEND; confirm console clean; also pending S1/S2A camera matrix, M1–M4, Back/unmount cleanup
CUTS_SO_FAR: en hint locale omitted; no score/localStorage (S7A); no free-input mode (P3); sandbox remains debug-only
