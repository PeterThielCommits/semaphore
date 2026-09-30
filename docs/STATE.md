# STATE
LAST_DONE: Mobile camera UX hardening — large responsive camera frame, safe-area spacing, touch targets, portrait/landscape layout; automated gates pass
CURRENT_PHASE: Mobile camera UX hardening complete in code — physical camera matrix and official submission checklist remain user actions
NEXT: User: run the camera/demo rehearsal, reread official submission rules, complete the form, then optionally tag submission
GATES: S0[x] S1[~] S2A[~] S2B[~] S3A[x] S3B[~] S4A[x] S4B[~] S5A[x] S5B[x] S5C[~] S5D[~] S6A[~] S6B[~] S6C[~] S7A[~] S7B[~] S7C[~] S8A[x] S8B[~] S8C[~] S9A[x] S9B[x] S10[~]
STACK: react/ts/vite; browser getUserMedia + self-hosted @mediapipe/tasks-vision Pose Landmarker Lite; VIDEO mode; GPU with CPU fallback; local model/WASM assets
CONVENTION: preview is mirrored by CSS; toRecognitionSpace is the only x transform (x →1-x); recognition space =0°=UP, clockwise; semantic leftWrist is landmark15
WHAT_CHANGED: S10 removed unconditional pose delegate console logs, added docs/DEMO_SCRIPT.md with 60-second and 3-minute rehearsals, hardened calibration with measured low-light guidance, wrap-safe jitter tolerance, stable hold refs across brightness updates, explicit elbow/error debug metrics, and clearer start instructions; localization translated all visible UI copy to Russian without recognition changes; Error Mode now separates short reason/action/retry copy and shows a measured direction marker
TESTS: npm run typecheck ✓; npm test ✓ (156 tests / 26 files); npm run build ✓; mobile CSS diff check ✓; physical camera, mobile viewport, and second-device checks remain manual.
GATE_STATUS: Mobile camera UX code gate PASS — responsive frame, overlay sizing, touch/safe-area CSS, and automated build gates pass; camera actions, live Error Mode correction, full mission, mobile viewport, second-device checks, and official submission form remain manual
ALPHABET: Directional Demo Alphabet (A–F), verified:false until camera measurements; ordered pairs: yes; perspective: signalperson anatomical left/right
GO/NO-GO: M1 <todo> M2 <pending> M3 <todo> M4 <todo> → level L<pending M2>
KEY FILES: src/app/App.tsx; src/components/CameraStage.tsx; src/components/MissionHUD.tsx; src/components/StatusPill.tsx; src/styles.css; docs/DEMO_SCRIPT.md
KNOWN_LIMITATIONS: S8B/S8C cannot reach physical gates without a full real camera run and stranger test; all VISION_CONFIG thresholds remain §51 hypotheses; S7A browser refresh persistence, S7B audio/mute/browser event timing and S7C three-angle practice require manual checks; S5C camera gate remains unverified; all six pairs remain verified:false pending M2/M4; S6C/S7B FPS/reduced-motion visual measurements require manual browser test
USER_ACTIONS_PENDING: manually test S6B 10-second comprehension/contrast at 1366x768 and 1920x1080; run S6A allow-camera/framing matrix (close, far, sideways, hidden hands), S5C two-run flow, S8B 15-case matrix including portrait/landscape mobile and stranger test, S10 two demo rehearsals, official submission form, and Back/unmount cleanup
CUTS_SO_FAR: en hint locale omitted; no free-input mode (P3); sandbox remains debug-only
