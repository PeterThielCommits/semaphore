# STATE
LAST_DONE: S6B — mission HUD and responsive layout
CURRENT_PHASE: S6B automated implementation complete; manual 10-second visual gate remains pending
NEXT: Run S6B visual gate, then implement S6C result screen and motion
GATES: S0[x] S1[~] S2A[~] S2B[~] S3A[x] S3B[~] S4A[x] S4B[~] S5A[x] S5B[x] S5C[~] S5D[~] S6A[~] S6B[~] S6C[ ] S7A[ ] S7B[ ] S7C[opt] S8A[ ] S8B[ ] S8C[ ] S9A[ ] S9B[ ] S10[ ]
STACK: react/ts/vite; browser getUserMedia + self-hosted @mediapipe/tasks-vision Pose Landmarker Lite; VIDEO mode; GPU with CPU fallback; local model/WASM assets
CONVENTION: preview is mirrored by CSS; toRecognitionSpace is the only x transform (x →1-x); recognition space =0°=UP, clockwise; semantic leftWrist is landmark15
WHAT_CHANGED: S6B adds an explicit mission command-center HUD: top mission/progress/live counters, large target letter and transmission panel, one ErrorHint card, hold progress, and text+icon status pill; layout is responsive for desktop/mobile and keeps scoring counters sourced from sessionEngine
TESTS: npm run typecheck ✓; npm test ✓ (136 tests); npm run build ✓; git diff --check only reports pre-existing index.html trailing whitespace
GATE_STATUS: S6B PARTIAL — automated layout/type/build checks PASS; manual 10-second comprehension and contrast checks at 1366x768 and 1920x1080 remain pending; S6A framing and S5D HTTPS deployment remain pending
ALPHABET: Directional Demo Alphabet (A–F), verified:false until camera measurements; ordered pairs: yes; perspective: signalperson anatomical left/right
GO/NO-GO: M1 <todo> M2 <pending> M3 <todo> M4 <todo> → level L<pending M2>
KEY FILES: src/app/App.tsx; src/components/CameraStage.tsx; src/components/MissionHUD.tsx; src/components/StatusPill.tsx; src/styles.css
KNOWN_LIMITATIONS: S5C camera gate and S5D real URL are unverified; S6A physical camera checks (close/far/sideways/occluded hands) require manual device test; service/letter thresholds remain §51 hypotheses pending M2/S8B camera QA; all six pairs remain verified:false pending M2/M4; result scoring/persistence belongs to S7A
USER_ACTIONS_PENDING: manually test S6B 10-second comprehension/contrast at 1366x768 and 1920x1080; run S6A allow-camera/framing matrix (close, far, sideways, hidden hands), S5C two-run flow, and Back/unmount cleanup; run `npx vercel login` then `npx vercel --prod`
CUTS_SO_FAR: en hint locale omitted; no score/localStorage (S7A); no free-input mode (P3); sandbox remains debug-only
