# DECISIONS (append-only; одна строка на решение)
Формат: [дата/время Astana] [сессия] решение — причина — источник/замер
- Vite/React template = third-party boilerplate (раскрыть в README).
- 2026-09-29 S0 — минимальный Vite/React/TypeScript scaffold без camera/recognition logic — нужен проверяемый foundation до S1 — S0 plan.
- 2026-09-29 S1 — camera stream живёт только в mounted CameraStage, preview зеркалится только CSS, frames не сохраняются и не отправляются — гарантирует cleanup и не смешивает UI mirror с будущим recognition transform — MASTER §23/§24/§26.
- 2026-09-29 S2A — self-host MediaPipe Pose Landmarker Lite из официального Google Storage URL, локальные Tasks Vision WASM, VIDEO/numPoses=1, GPU с явным CPU fallback — browser-only обработка без CDN-зависимости и один лёгкий pose model для realtime demo — https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task (HTTP 200); MediaPipe Tasks Vision распространяется по Apache-2.0.
- 2026-09-29 S2B — preview mirror остаётся CSS-only, единственный transform `toRecognitionSpace` применяется перед recognition/debug drawing, landmark 15 сохраняет semantic leftWrist — исключает scattered x-flips и делает M4 проверяемым — MASTER §26; unit test `tests/mirror.test.ts`.
