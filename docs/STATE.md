# STATE
LAST_DONE: S5D — early deployment configuration and local production smoke
CURRENT_PHASE: S5D automated implementation complete; real HTTPS deploy and camera GATE require user action
NEXT: Deploy with Vercel (or equivalent static host), record URL, then run S5D production smoke before S6A
GATES: S0[x] S1[~] S2A[~] S2B[~] S3A[x] S3B[~] S4A[x] S4B[~] S5A[x] S5B[x] S5C[~] S5D[~] S6A[ ] S6B[ ] S6C[ ] S7A[ ] S7B[ ] S7C[opt] S8A[ ] S8B[ ] S8C[ ] S9A[ ] S9B[ ] S10[ ]
STACK: react/ts/vite; browser getUserMedia + self-hosted @mediapipe/tasks-vision Pose Landmarker Lite; VIDEO mode; GPU with CPU fallback; local model/WASM assets
CONVENTION: preview is mirrored by CSS; toRecognitionSpace is the only x transform (x →1-x); recognition space =0°=UP, clockwise; semantic leftWrist is landmark15
WHAT_CHANGED: pure session engine applies ADD/DELETE/SEND and tracks target/message/actions/errors/corrections/time; useMission wires live features → sectors/service gestures → target analyzer → state machine → session at ≤10 Hz UI publication; raw mission selector/HUD/bilateral target/error hint/SEND prompt/result complete the UI path
TESTS: npm run typecheck ✓; npm test ✓ (132 tests); npm run build ✓; Vite production preview HTTP200 for index/model/WASM ✓; WASM MIME application/wasm ✓
GATE_STATUS: S5D PARTIAL — Vercel config and local production smoke PASS; no authenticated hosting CLI or real HTTPS URL available, so camera/refresh/full mission production smoke is not claimed
ALPHABET: Directional Demo Alphabet (A–F), verified:false until camera measurements; ordered pairs: yes; perspective: signalperson anatomical left/right
GO/NO-GO: M1 <todo> M2 <pending> M3 <todo> M4 <todo> → level L<pending M2>
KEY FILES: src/game/sessionEngine.ts; src/hooks/useMission.ts; src/components/CameraStage.tsx; tests/sessionEngine.test.ts
KNOWN_LIMITATIONS: S5C camera gate and S5D real URL are unverified; service/letter thresholds remain §51 hypotheses pending M2/S8B; all six pairs remain verified:false pending M2/M4; result scoring/persistence belongs to S7A
USER_ACTIONS_PENDING: authenticate Vercel (or equivalent), deploy, record HTTPS URL, test incognito/second browser and camera mission; also run S5C two-run flow and pending S1/S2A camera matrix, M1–M4, Back/unmount cleanup
CUTS_SO_FAR: en hint locale omitted; no score/localStorage (S7A); no free-input mode (P3); sandbox remains debug-only
