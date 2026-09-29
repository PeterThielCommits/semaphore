# STATE
LAST_DONE: S3B — directional sectors, circular smoothing, hysteresis, hold, and debug jitter recorder implemented
CURRENT_PHASE: S3B complete in code; automated gate PASS, live-camera/M2 gate PARTIAL
NEXT: S4A after manual M2 and prior S2A/S2B camera checks
GATES: S0[x] S1[~] S2A[~] S2B[~] S3A[x] S3B[~] S4A[ ] S4B[ ] S5A[ ] S5B[ ] S5C[ ] S5D[ ] S6A[ ] S6B[ ] S6C[ ] S7A[ ] S7B[ ] S7C[opt] S8A[ ] S8B[ ] S8C[ ] S9A[ ] S9B[ ] S10[ ]
STACK: react/ts/vite; browser getUserMedia + self-hosted @mediapipe/tasks-vision Pose Landmarker Lite; VIDEO mode; GPU with CPU fallback; local model/WASM assets
CONVENTION: preview is mirrored by CSS; toRecognitionSpace is the only x transform (x → 1-x); recognition space = 0°=UP, clockwise; semantic leftWrist is landmark 15
WHAT_CHANGED: S2A tracking plus canvas skeleton; single recognition transform; S3A normalized geometry/features; S3B 8-sector quantizer, circular median smoothing, hysteresis, monotonic hold tracker, live feature pipeline, debug angle/sector/hold display, and 10-second jitter recorder
TESTS: npm run typecheck ✓; npm test ✓ (23 tests); npm run build ✓; Vite dev server HTTP 200 on http://127.0.0.1:5173/
GATE_STATUS: S3B automated PASS; live sector stability and M2 remain PARTIAL pending manual camera test; S2A/S2B M1/M3/M4 and cleanup remain manual
ALPHABET: <verified: источник | DEMO alphabet>; ordered pairs: <yes|no|unknown>
GO/NO-GO: M1 <todo> M2 <pending> M3 <todo> M4 <todo> → level L<pending M2>
KEY FILES: src/hooks/useCamera.ts; src/hooks/usePoseTracking.ts; src/hooks/useSectorRecognition.ts; src/vision/poseLandmarker.ts; src/vision/features.ts; src/recognition/sectorQuantizer.ts; src/components/CameraStage.tsx; src/components/DebugOverlay.tsx
KNOWN_LIMITATIONS: MediaStream, WASM/model fetch, GPU/CPU selection, continuous landmarks, live sector stability, M1/M2/M3 and physical left/right/cleanup are not verified on a real camera in this session; S3B thresholds are starter hypotheses until measurement
USER_ACTIONS_PENDING: manually verify S1 camera matrix plus S2A model ready, continuous landmarks/FPS, delegate log, M1 recorder, M2 jitter recorder in four poses, M3 median FPS, M4 physical leftWrist semantics, and Back/unmount cleanup
CUTS_SO_FAR: geometry, recognition, and visual polish reserved for later phases; no M1/M3/M4 values fabricated
