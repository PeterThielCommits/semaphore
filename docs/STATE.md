# STATE
LAST_DONE: S6A — landing, real calibration, and tutorial
CURRENT_PHASE: S6A automated implementation complete; manual camera framing GATE remains pending
NEXT: Run S6A camera gate, then implement S6B mission HUD/layout
GATES: S0[x] S1[~] S2A[~] S2B[~] S3A[x] S3B[~] S4A[x] S4B[~] S5A[x] S5B[x] S5C[~] S5D[~] S6A[~] S6B[ ] S6C[ ] S7A[ ] S7B[ ] S7C[opt] S8A[ ] S8B[ ] S8C[ ] S9A[ ] S9B[ ] S10[ ]
STACK: react/ts/vite; browser getUserMedia + self-hosted @mediapipe/tasks-vision Pose Landmarker Lite; VIDEO mode; GPU with CPU fallback; local model/WASM assets
CONVENTION: preview is mirrored by CSS; toRecognitionSpace is the only x transform (x →1-x); recognition space =0°=UP, clockwise; semantic leftWrist is landmark15
WHAT_CHANGED: landing headline/CTA now opens camera calibration; CalibrationPanel shows seven real framing checks with concrete correction; stable ready state auto-opens a max-three-step tutorial; Start Mission unlocks/resumes AudioContext; mission remains blocked until calibration completes
TESTS: npm run typecheck ✓; npm test ✓ (134 tests); npm run build ✓; git diff --check reports pre-existing index.html trailing whitespace only
GATE_STATUS: S6A PARTIAL — landing/calibration/tutorial implementation and automated checks PASS; manual allow-camera/framing checks and prior S5D HTTPS deployment remain pending
ALPHABET: Directional Demo Alphabet (A–F), verified:false until camera measurements; ordered pairs: yes; perspective: signalperson anatomical left/right
GO/NO-GO: M1 <todo> M2 <pending> M3 <todo> M4 <todo> → level L<pending M2>
KEY FILES: src/app/App.tsx; src/components/CalibrationPanel.tsx; src/components/CameraStage.tsx; src/recognition/calibration.ts; tests/calibration.test.ts
KNOWN_LIMITATIONS: S5C camera gate and S5D real URL are unverified; S6A physical camera checks (close/far/sideways/occluded hands) require manual device test; service/letter thresholds remain §51 hypotheses pending M2/S8B camera QA; all six pairs remain verified:false pending M2/M4; result scoring/persistence belongs to S7A
USER_ACTIONS_PENDING: run `npx vercel login` and complete browser authorization, then run `npx vercel --prod`; manually test S6A allow-camera/framing matrix (close, far, sideways, hidden hands), S5C two-run flow, and Back/unmount cleanup
CUTS_SO_FAR: en hint locale omitted; no score/localStorage (S7A); no free-input mode (P3); sandbox remains debug-only
