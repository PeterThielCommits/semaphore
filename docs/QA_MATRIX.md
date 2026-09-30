# QA_MATRIX

## Acceptance tests Error Mode (S4B, S8C)

A — угол; B — локоть; C — кисть вне кадра; D — корпус повёрнут; E — нестабильность; F — не та рука; G — граница сектора; H — повтор буквы.

Automated S4B coverage: A/B/C/D/E/F/G/H remain PASS in `tests/errorAnalyzer.test.ts`; live temporal wiring and correction-to-lock are PASS in `tests/liveAttempt.test.ts`.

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

Not part of this phase; retain pending until S8C.
