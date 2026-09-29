# DECISIONS (append-only; одна строка на решение)
Формат: [дата/время Astana] [сессия] решение — причина — источник/замер
- Vite/React template = third-party boilerplate (раскрыть в README).
- 2026-09-29 S0 — минимальный Vite/React/TypeScript scaffold без camera/recognition logic — нужен проверяемый foundation до S1 — S0 plan.
- 2026-09-29 S1 — camera stream живёт только в mounted CameraStage, preview зеркалится только CSS, frames не сохраняются и не отправляются — гарантирует cleanup и не смешивает UI mirror с будущим recognition transform — MASTER §23/§24/§26.
