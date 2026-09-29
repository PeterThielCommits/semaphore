# STATE
LAST_DONE: S3A — pure normalized geometry, pose features, and 17 unit tests implemented
CURRENT_PHASE: S3A complete in code, GATE PASS (automated); prior camera gates remain partial
NEXT: S3B after manual S2A/S2B camera checks
GATES: S0[x] S1[~] S2A[~] S2B[~] S3A[x] S3B[ ] S4A[ ] S4B[ ] S5A[ ] S5B[ ] S5C[ ] S5D[ ] S6A[ ] S6B[ ] S6C[ ] S7A[ ] S7B[ ] S7C[opt] S8A[ ] S8B[ ] S8C[ ] S9A[ ] S9B[ ] S10[ ]
STACK: react/ts/vite; browser getUserMedia + self-hosted @mediapipe/tasks-vision Pose Landmarker Lite; VIDEO mode; GPU with CPU fallback; local model/WASM assets
CONVENTION: preview is mirrored by CSS; toRecognitionSpace is the only x transform (x → 1-x); recognition space = 0°=UP, clockwise; semantic leftWrist is landmark 15
WHAT_CHANGED: S2A tracking plus canvas skeleton for shoulders/elbows/wrists/torso; single recognition transform; S3A math/geometry primitives, roll-compensated normalization, arm/body features, and circular-angle tests
TESTS: npm run typecheck ✓; npm test ✓ (17 tests); npm run build ✓; Vite dev server previously ready on http://127.0.0.1:5173/
GATE_STATUS: S3A PASS — 17 geometry/normalization/feature tests, typecheck, and build pass; S2A/S2B M1/M3/M4 and physical camera cleanup remain manual
ALPHABET: <verified: источник | DEMO alphabet>; ordered pairs: <yes|no|unknown>
GO/NO-GO: M1 <todo> M2 <todo> M3 <todo> M4 <todo> → level L<после S3B>
KEY FILES: src/hooks/useCamera.ts; src/hooks/usePoseTracking.ts; src/vision/poseLandmarker.ts; src/vision/landmarkTypes.ts; src/components/CameraStage.tsx
KNOWN_LIMITATIONS: MediaStream, WASM/model fetch, GPU/CPU selection, continuous landmarks, M1/M3 and physical left/right/cleanup are not verified on a real camera in this session; S3A shoulder/torso features require sufficient landmarks
USER_ACTIONS_PENDING: manually verify S1 camera matrix plus S2A model ready, continuous landmarks/FPS, delegate log, M1 recorder, M3 median FPS, M4 physical leftWrist semantics, and Back/unmount cleanup
CUTS_SO_FAR: geometry, recognition, and visual polish reserved for later phases; no M1/M3/M4 values fabricated
