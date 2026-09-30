# STATE
LAST_DONE: S8A — Automated QA and missing coverage
CURRENT_PHASE: S8A automated gate complete; manual browser/camera checks remain pending
NEXT: S8B manual camera matrix and threshold tuning
GATES: S0[x] S1[~] S2A[~] S2B[~] S3A[x] S3B[~] S4A[x] S4B[~] S5A[x] S5B[x] S5C[~] S5D[~] S6A[~] S6B[~] S6C[~] S7A[~] S7B[~] S7C[~] S8A[x] S8B[ ] S8C[ ] S9A[ ] S9B[ ] S10[ ]
STACK: react/ts/vite; browser getUserMedia + self-hosted @mediapipe/tasks-vision Pose Landmarker Lite; VIDEO mode; GPU with CPU fallback; local model/WASM assets
CONVENTION: preview is mirrored by CSS; toRecognitionSpace is the only x transform (x →1-x); recognition space =0°=UP, clockwise; semantic leftWrist is landmark15
WHAT_CHANGED: S8A adds explicit ±8° sector-noise stability coverage and incompatible/malformed localStorage schema coverage; existing angle, normalized coordinate, quantization, hysteresis, elbow, delta direction, error priority, hold, rearm, wave, send, scoring and persistence tests were audited and retained
TESTS: npm run typecheck ✓; npm test ✓ (152 tests; external .kilo worktree duplicates are also discovered); npm run build ✓; Vite smoke GET / ✓; git diff --check only reports pre-existing index.html trailing whitespace
GATE_STATUS: S8A PASS — every §25 deterministic test item has coverage; strict typecheck, full test suite, production build and local smoke GET pass; camera matrix remains S8B manual work
ALPHABET: Directional Demo Alphabet (A–F), verified:false until camera measurements; ordered pairs: yes; perspective: signalperson anatomical left/right
GO/NO-GO: M1 <todo> M2 <pending> M3 <todo> M4 <todo> → level L<pending M2>
KEY FILES: src/app/App.tsx; src/components/CameraStage.tsx; src/components/MissionHUD.tsx; src/components/StatusPill.tsx; src/styles.css
KNOWN_LIMITATIONS: S7A browser refresh persistence, S7B audio/mute/browser event timing and S7C three-angle practice require manual completed-session/camera checks; S5C camera gate and S5D real URL are unverified; S6A physical camera checks (close/far/sideways/occluded hands) require manual device test; service/letter/practice thresholds remain §51 hypotheses pending M2/S8B camera QA; all six pairs remain verified:false pending M2/M4; S6C/S7B FPS/reduced-motion visual measurements require manual browser test
USER_ACTIONS_PENDING: manually test S6B 10-second comprehension/contrast at 1366x768 and 1920x1080; run S6A allow-camera/framing matrix (close, far, sideways, hidden hands), S5C two-run flow, and Back/unmount cleanup; run `npx vercel login` then `npx vercel --prod`
CUTS_SO_FAR: en hint locale omitted; no free-input mode (P3); sandbox remains debug-only
