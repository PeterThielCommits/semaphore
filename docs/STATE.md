# STATE
LAST_DONE: S1 — camera foundation implemented; automated checks passed; manual camera GATE pending
CURRENT_PHASE: S1 complete in code, GATE PARTIAL
NEXT: S2A only after manual S1 camera checks (docs/MASTER_PROMPT.md PART II §54)
GATES: S0[x] S1[~] S2A[ ] S2B[ ] S3A[ ] S3B[ ] S4A[ ] S4B[ ] S5A[ ] S5B[ ] S5C[ ] S5D[ ] S6A[ ] S6B[ ] S6C[ ] S7A[ ] S7B[ ] S7C[opt] S8A[ ] S8B[ ] S8C[ ] S9A[ ] S9B[ ] S10[ ]
STACK: react/ts/vite; browser getUserMedia foundation ready; @mediapipe/tasks-vision declared, not initialized; delegate/model/host todo
CONVENTION: preview mirrored by CSS only; recognition space = 0°=UP, clockwise; coordinate transform and left/right rule deferred to S2B/M4
WHAT_CHANGED: useCamera statuses/retry/cleanup; CameraStage video and recovery states; local-only privacy copy; camera mount/unmount shell
TESTS: npm run typecheck ✓; npm test ✓ (no test files in S1); npm run build ✓; Vite HTTP smoke ✓
GATE_STATUS: PARTIAL — build/runtime shell pass; allow/deny/busy and physical camera indicator cleanup require manual device test
ALPHABET: <verified: источник | DEMO alphabet>; ordered pairs: <yes|no|unknown>
GO/NO-GO: M1 <todo> M2 <todo> M3 <todo> M4 <todo> → level L<после S3B>
KEY FILES: src/hooks/useCamera.ts; src/components/CameraStage.tsx; src/i18n/strings.ts; src/app/App.tsx; src/styles.css
KNOWN_LIMITATIONS: MediaStream behavior not verified on a physical camera in this session
USER_ACTIONS_PENDING: manually test camera allow, deny→permission change→Retry, busy device, Back/unmount indicator off, and browser console
CUTS_SO_FAR: no pose, canvas, or visual polish in S1 as required
