# STATE
LAST_DONE: Final full-system code audit — fixed ordered-pair wrong-hand diagnosis, added explicit no-camera recovery, isolated root tests, and repeated automated production gates
CURRENT_PHASE: Final QA code gate complete — physical camera/device regression, deployed gesture flow, console inspection, and official submission checklist remain user actions
NEXT: User: run production full mission plus Error Mode in desktop and mobile portrait/landscape, inspect console/network, then complete the official submission checklist
GATES: S0[x] S1[~] S2A[~] S2B[~] S3A[x] S3B[~] S4A[x] S4B[~] S5A[x] S5B[x] S5C[~] S5D[~] S6A[~] S6B[~] S6C[~] S7A[~] S7B[~] S7C[~] S8A[x] S8B[~] S8C[~] S9A[x] S9B[x] S10[~]
STACK: react/ts/vite; browser getUserMedia + self-hosted @mediapipe/tasks-vision Pose Landmarker Lite; VIDEO mode; GPU with CPU fallback; local model/WASM assets
CONVENTION: preview is mirrored by CSS; toRecognitionSpace is the only x transform (x →1-x); recognition space =0°=UP, clockwise; semantic leftWrist is landmark15
WHAT_CHANGED: Final audit corrected HAND_SIDE validation to compare the opposite arm against its own paired target angle, mapped missing-camera errors to dedicated Russian recovery copy, and restricted Vitest discovery to root tests so managed worktree copies no longer inflate results; no recognition thresholds changed
TESTS: npm run typecheck ✓; npm test ✓ (80 tests / 13 root files); npm run build ✓; production HTTPS reachability ✓; physical camera, mobile viewport, deployed console/network, and second-device gesture checks remain manual.
GATE_STATUS: PARTIAL — automated code/build gate PASS and production page reachable; camera actions, three gestures, live Error Mode correction, complete mission/restart, mobile usability, and deployed runtime console still require physical verification
ALPHABET: Directional Demo Alphabet (A–F), verified:false until camera measurements; ordered pairs: yes; perspective: signalperson anatomical left/right
GO/NO-GO: M1 <todo> M2 <pending> M3 <todo> M4 <todo> → level L<pending M2>
KEY FILES: src/app/App.tsx; src/components/CameraStage.tsx; src/components/MissionHUD.tsx; src/components/StatusPill.tsx; src/styles.css; docs/DEMO_SCRIPT.md
KNOWN_LIMITATIONS: S8B/S8C cannot reach physical gates without a full real camera run and stranger test; all VISION_CONFIG thresholds remain §51 hypotheses; S7A browser refresh persistence, S7B audio/mute/browser event timing and S7C three-angle practice require manual checks; S5C camera gate remains unverified; all six pairs remain verified:false pending M2/M4; deployed camera/model/gesture/console regression was not executable in this environment
USER_ACTIONS_PENDING: manually test S6B 10-second comprehension/contrast at 1366x768 and 1920x1080; run S6A allow-camera/framing matrix (close, far, sideways, hidden hands), S5C two-run flow, S8B 15-case matrix including portrait/landscape mobile and stranger test, S10 two demo rehearsals, official submission form, and Back/unmount cleanup
CUTS_SO_FAR: en hint locale omitted; no free-input mode (P3); sandbox remains debug-only
