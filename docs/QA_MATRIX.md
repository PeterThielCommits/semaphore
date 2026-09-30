# QA_MATRIX

## Acceptance tests Error Mode (S4B, S8C)

## Full Russian localization

Automated source audit found no remaining user-facing English phrases in `src/app`, `src/components`, `src/i18n`, camera states, mission/result screens, Error Mode, accessibility labels, or debug controls. Technical identifiers, enum values, library names, and landmark diagnostics remain English only where they are not user copy or are required for internal behavior.

Build gate: `npm run typecheck`, `npm test` (80/80 root tests), and `npm run build` PASS. Test discovery is limited to `tests/**/*.test.ts`, so managed worktree copies are not counted. Physical camera, three-gesture, mobile viewport, and console checks remain manual and are not inferred from automated gates.

A — угол; B — локоть; C — кисть вне кадра; D — корпус повёрнут; E — нестабильность; F — не та рука; G — граница сектора; H — повтор буквы.

Automated S4B coverage: A/B/C/D/E/F/G/H remain PASS in `tests/errorAnalyzer.test.ts`; live temporal wiring and correction-to-lock are PASS in `tests/liveAttempt.test.ts`. Error Mode copy now presents one short measured reason, one concrete action, and a visible retry cue; angle/sector corrections show a small direction marker without covering the camera preview.

Diagnostic follow-up: `?debug=1` now shows left/right arm angle, elbow angle, visibility, active error code, and the configured elbow threshold. Calibration reports a concrete low-light instruction when sampled brightness is below 42/255; this requires a physical camera run for PASS evidence.

Manual camera run: **PENDING — requires a real camera/device.** Do not infer hint latency from unit tests.

## Ручная матрица камеры (S8B), 15 пунктов §25

Run on the same device/browser used for the demo. Record the timestamp, viewport, distance and observed correction. `PASS` requires the intended recognition or concrete Error Mode correction; `FAIL` requires a reproducible symptom and mitigation or a known limitation.

| # | Scenario | Status | Evidence / mitigation |
|---:|---|---|---|
| 1 | Ideal lighting | PENDING | |
| 2 | Lower light | PENDING | |
| 3 | User 0.5 m closer | PENDING | |
| 4 | User 0.5 m farther | PENDING | |
| 5 | One wrist near edge | PENDING | |
| 6 | Both arms visible | PENDING | |
| 7 | Left/right mirrored camera preview | PENDING | |
| 8 | Left/right actual handedness | PENDING | |
| 9 | Bent elbow | PENDING | |
| 10 | Sector boundary | PENDING | |
| 11 | Moving during hold | PENDING | |
| 12 | Repeated same symbol | PENDING | |
| 13 | Background motion | PENDING | |
| 14 | No camera permission | PENDING | |
| 15 | Low-performance laptop | PENDING | |

Critical tests: angle noise ±8°, operating distance 1.5–2 m, mirror/left-right semantics, cross-body occlusion, and accidental trigger probability are also **PENDING** until exercised on camera.

## Тест незнакомца (S8B)

**PENDING — requires a person who has not seen the application before.** Record time to first successful symbol, first successful mission, and the exact point where the person hesitated. No usability conclusion is drawn before this run.

## Red-team §40 and jury audit §39 (S8C)

### Automated / code-audited evidence

| Area | Status | Evidence |
|---|---|---|
| A — Workability | PARTIAL | `npm run typecheck`, `npm test`, and `npm run build` pass; camera permission, HTTPS URL, model load, and end-to-end camera mission require a physical run. |
| B — Error Mode | PARTIAL | Acceptance tests A–H pass in `tests/errorAnalyzer.test.ts`; live camera correction-to-lock wiring passes in `tests/liveAttempt.test.ts`; physical demonstrations remain pending. |
| C — Technical | PASS | Landmark-only MediaPipe source, explicit `toRecognitionSpace`, own feature/sector/hysteresis/state/error logic, debug overlay behind `?debug=1`, and local tests are present in source. |
| D — UX | PARTIAL | Target, skeleton, progress, one corrective hint, result, mute, reduced-motion styles, and camera recovery copy are implemented; readability and unfamiliar-user flow require manual run. |
| E — Originality | PARTIAL | Body-as-keyboard, camera-dependent recognition, and measured corrective hints are implemented; live jury presentation is not executed by this session. |
| F — Bonuses | PARTIAL | Scoring/persistence/audio/FX are implemented; no reliability percentage or untested phone support is claimed. |

### Red-team scenarios

The executable checks cover the deterministic equivalents of wrong angle, bent elbow, missing wrist, body orientation, instability, wrong side, sector boundary, repeated symbol, mirror semantics, low confidence pause, service gesture priority, and model/camera retry paths. The §40 physical scenarios (distance, lighting, occlusion, background motion, device performance, permission denial, production refresh) remain **PENDING** because this session has no camera, second device, or production URL access. No camera PASS or numeric reliability claim is inferred.

### Error Mode UX hardening (current session)

| Check | Status | Evidence |
|---|---|---|
| One correction, no message list | PASS | `ErrorHint` renders one active `HintController` error only. |
| Reason → action → retry hierarchy | PASS | `src/components/ErrorHint.tsx`; Russian labels in `src/i18n/strings.ts`. |
| Existing thresholds remain source of measured values | PASS | Analyzer still reads `VISION_CONFIG`; no new recognition thresholds added. |
| Success clears correction | PASS | Existing `LiveAttemptTracker` and HintController tests pass; physical confirmation remains pending. |
| Mobile readability / preview remains usable | CODE PASS | Compact responsive card and unchanged camera overlay; viewport/camera confirmation remains manual. |
| Physical gesture matrix | PENDING | Requires real camera run for correct, wrong, incomplete, landmark loss, and recovery cases. |

## Mobile camera UX hardening

| Check | Status | Evidence |
|---|---|---|
| Large portrait camera frame | CODE PASS | `.camera-frame` uses a constrained 3:4 portrait frame sized from `66svh` instead of the former 13rem cap, preserving geometry on narrow phones. |
| Landscape / tablet / desktop frame | CODE PASS | Responsive 16:9 frame, viewport max-height caps, and no horizontal overflow rules are defined in `src/styles.css`. |
| Preview and overlays preserve geometry | CODE PASS | Preview uses `object-fit: contain`; skeleton and target overlays size from the same video bounding rect. |
| Touch and safe-area handling | CODE PASS | Buttons have a 44px-equivalent minimum height, touch-action optimization, and safe-area padding. |
| Physical mobile camera matrix | PENDING | Requires real portrait/landscape phone browser checks; no device or browser claim is inferred from CSS-only validation. |

## Post-calibration action UX

| Check | Status | Evidence |
|---|---|---|
| Calibration leads to a clear first action | CODE PASS | Existing calibration transition enters tutorial, then mission/practice; mission HUD now labels current action and how to perform it. |
| Game instruction and visible action result | CODE PASS | `TargetHUD` derives current/next symbols from `MissionSession`; `ErrorHint` confirms the accepted symbol only when the real recognition phase is `SUCCESS`. |
| Movement/practice instruction and success | CODE PASS | Quick Practice uses existing `LiveAttemptState`; its instruction and green confirmation are driven by `locked`, with no invented counter. |
| Correct This remains distinct | CODE PASS | Existing `HintController`/`ErrorHint` reason → action → retry hierarchy remains active and is not rendered as success. |
| Success transition animation | CODE PASS | `.error-hint--locked` uses a one-shot enter animation on the mounted success block; reduced-motion global rule remains active. |
| Physical game, movement, mobile and console regression | PENDING | Requires real camera/device run; automated gates cannot infer webcam behavior. |

## Final full-system regression audit

| Check | Status | Evidence |
|---|---|---|
| Ordered-pair wrong-hand diagnosis | PASS | Reproduced a false `ARM_ANGLE` when one arm occupied the paired arm's distinct target; analyzer now receives the paired target angle. Regression test passes in `tests/errorAnalyzer.test.ts`. |
| No-camera recovery copy | CODE PASS | `NotFoundError`/`DevicesNotFoundError` now map to a dedicated retryable `missing` state with concrete Russian guidance. Browser/device reproduction remains manual. |
| Test isolation | PASS | Vitest includes only root `tests/**/*.test.ts`; `npm test` reports 80 tests in 13 files instead of counting `.kilo/worktrees` duplicates. |
| Production HTTPS reachability | PASS | `https://semaphore-green.vercel.app` returned the production page title during this audit. Camera, model, gestures and console on the deployed build were not reverified from this environment. |
| Threshold changes | PASS | No `VISION_CONFIG` threshold was changed; `MEASUREMENTS.md` remains unchanged because no physical measurement was performed. |
