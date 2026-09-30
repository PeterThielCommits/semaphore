# STATE
LAST_DONE: S9B — README completed with traceable implementation and limitation notes
CURRENT_PHASE: S9B complete — README documents architecture, recognition, Error Mode, setup, deployment and evidence
NEXT: S10 — final lock and demo rehearsal
GATES: S0[x] S1[~] S2A[~] S2B[~] S3A[x] S3B[~] S4A[x] S4B[~] S5A[x] S5B[x] S5C[~] S5D[~] S6A[~] S6B[~] S6C[~] S7A[~] S7B[~] S7C[~] S8A[x] S8B[~] S8C[~] S9A[x] S9B[x] S10[ ]
STACK: react/ts/vite; browser getUserMedia + self-hosted @mediapipe/tasks-vision Pose Landmarker Lite; VIDEO mode; GPU with CPU fallback; local model/WASM assets
CONVENTION: preview is mirrored by CSS; toRecognitionSpace is the only x transform (x →1-x); recognition space =0°=UP, clockwise; semantic leftWrist is landmark15
WHAT_CHANGED: S9B README added with data flow, ownership table, setup/build/deploy commands, recognition/Error Mode explanation, demo alphabet disclaimer, privacy, bonuses, tested evidence, and honest limitations
TESTS: README traceability audit ✓; inherited S9A checks remain ✓: npm run typecheck, npm test (154 tests), npm run build, production smoke at https://semaphore-green.vercel.app
GATE_STATUS: S9B PASS — README claims are traceable to STATE/DECISIONS/MEASUREMENTS/QA; pending camera, phone, accuracy, and reliability claims are explicitly not asserted
ALPHABET: Directional Demo Alphabet (A–F), verified:false until camera measurements; ordered pairs: yes; perspective: signalperson anatomical left/right
GO/NO-GO: M1 <todo> M2 <pending> M3 <todo> M4 <todo> → level L<pending M2>
KEY FILES: src/app/App.tsx; src/components/CameraStage.tsx; src/components/MissionHUD.tsx; src/components/StatusPill.tsx; src/styles.css
KNOWN_LIMITATIONS: S8B/S8C cannot reach physical gates without a full real camera run and stranger test; all VISION_CONFIG thresholds remain §51 hypotheses; S7A browser refresh persistence, S7B audio/mute/browser event timing and S7C three-angle practice require manual checks; S5C camera gate remains unverified; all six pairs remain verified:false pending M2/M4; S6C/S7B FPS/reduced-motion visual measurements require manual browser test
USER_ACTIONS_PENDING: manually test S6B 10-second comprehension/contrast at 1366x768 and 1920x1080; run S6A allow-camera/framing matrix (close, far, sideways, hidden hands), S5C two-run flow, and Back/unmount cleanup
CUTS_SO_FAR: en hint locale omitted; no free-input mode (P3); sandbox remains debug-only
