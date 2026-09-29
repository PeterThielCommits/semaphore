# STATE
LAST_DONE: S2A — self-hosted Pose Landmarker + tracking loop implemented; automated checks passed; manual model/camera GATE pending
CURRENT_PHASE: S2A complete in code, GATE PARTIAL
NEXT: S2B after manual S2A model-ready/continuous-landmarks check
GATES: S0[x] S1[~] S2A[~] S2B[ ] S3A[ ] S3B[ ] S4A[ ] S4B[ ] S5A[ ] S5B[ ] S5C[ ] S5D[ ] S6A[ ] S6B[ ] S6C[ ] S7A[ ] S7B[ ] S7C[opt] S8A[ ] S8B[ ] S8C[ ] S9A[ ] S9B[ ] S10[ ]
STACK: react/ts/vite; browser getUserMedia + self-hosted @mediapipe/tasks-vision Pose Landmarker Lite; VIDEO mode; GPU with CPU fallback; local model/WASM assets
CONVENTION: preview mirrored by CSS only; recognition space = 0°=UP, clockwise; coordinate transform and left/right rule deferred to S2B/M4
WHAT_CHANGED: useCamera foundation; self-hosted Pose Landmarker Lite with local WASM; GPU→CPU fallback; rAF tracking only on new video frames; mutable landmarks ref; throttled FPS/delegate status; model retry and cleanup
TESTS: npm run typecheck ✓; npm test ✓ (no test files yet); npm run build ✓; official model URL HEAD 200 ✓
GATE_STATUS: PARTIAL — code/build pass; model-ready, continuous landmarks, delegate log, and cleanup require manual browser camera test
ALPHABET: <verified: источник | DEMO alphabet>; ordered pairs: <yes|no|unknown>
GO/NO-GO: M1 <todo> M2 <todo> M3 <todo> M4 <todo> → level L<после S3B>
KEY FILES: src/hooks/useCamera.ts; src/hooks/usePoseTracking.ts; src/vision/poseLandmarker.ts; src/vision/landmarkTypes.ts; src/components/CameraStage.tsx
KNOWN_LIMITATIONS: MediaStream, WASM/model fetch, GPU/CPU selection, continuous landmarks, and physical cleanup not verified on a real camera in this session
USER_ACTIONS_PENDING: manually verify S1 camera matrix plus S2A model ready, continuous landmarks/FPS, delegate log, and Back/unmount cleanup
CUTS_SO_FAR: no skeleton, geometry, recognition, or visual polish; reserved for later phases
