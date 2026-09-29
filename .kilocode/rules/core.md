# SEMAPHORE — CORE RULES (always-on; держать ≤ 5 KB)

Проект: SEMAPHORE ("Your body is the keyboard") для ADMIT HACKATHON 2026 «Motion. Камера вместо джойстика». Дедлайн 30.09.2026 15:00 Astana. Концепция выбрана — не менять, не предлагать другую.
Суть для жюри: landmarks → НАША нормализация → НАШИ углы/сектора → НАША state machine → НАШ Error Analyzer → ОДНА конкретная коррекция → результат.

## Режим работы (сессии)
Одна сессия = одна карточка фазы из docs/MASTER_PROMPT.md PART II (§54–§59). Карточки и разделы ищи по docs/MASTER_INDEX.md и читай ТОЛЬКО нужные строки.
Старт: docs/STATE.md → git status/log → карточка → её READ-list. НЕ читай весь мастер-промпт, весь репозиторий, package-lock, node_modules.
Конец: GATE → typecheck + test + build → commit → обновить STATE.md → ≤ 15 строк DONE / BLOCKER / NEXT → остановиться. Следующую фазу не начинай.
Если фаза не указана — выполни карточку из NEXT в STATE.md.

## Жёсткие правила
1. P0 не режется: webcam, pose landmarks, skeleton, нормализованная геометрия, ≥ 3 distinct actions (letter pose / delete wave / send hold; rest = служебный re-arm), Error Mode, mission loop, result, HTTPS deploy, README. Режь P3 → P2 → P1.
2. NO FAKE: не имитировать распознавание, не хардкодить "recognized", не выбирать hint случайно, не выдумывать accuracy, не заявлять телефон и историческую semaphore-таблицу без проверки.
3. MediaPipe даёт ТОЛЬКО landmarks; GestureRecognizer не использовать. Логика — чистые функции в src/recognition, src/vision, src/utils без React/DOM.
4. Все пороги только в src/recognition/thresholds.ts (VISION_CONFIG). Стартовые значения — гипотезы (PART II §51); финальные берутся из docs/MEASUREMENTS.md и docs/QA_MATRIX.md; каждое изменение — строка в docs/DECISIONS.md.
5. Одна конвенция координат: 0° = UP, по часовой, recognition space после ЕДИНСТВЕННОГО mirror-transform (src/vision/normalization.ts). Больше нигде x не флипать.
6. Error Mode: одна лучшая подсказка; приоритет visibility → orientation → hand side → elbow → angle → stability → re-arm (TorsoTilt после orientation, SectorAmbiguity после angle); текст содержит измеренное значение/дельту и направление; показ после errorPersistMs, удержание ≥ hintMinVisibleMs.
7. Низкая уверенность → PAUSED + инструкция кадрирования, не догадки.
8. Циклические углы: только signed shortest difference; не медианить наивно через 359°→0°.
9. Производительность: tracking-цикл вне React state; UI-state ≤ ~10 Гц; одна модель; dispose при unmount.
10. Приватность: видео не покидает устройство и не сохраняется.
11. Git honesty: осмысленные коммиты после старта хакатона (28.09.2026 07:00 Astana), без rewrite/amend опубликованного и правки дат; шаблонные/готовые части раскрывать в README.
12. Не добавлять: backend, auth, DB, router, UI-kit, state-библиотеки, новые зависимости без явной выгоды. Без длинных эссе; не рефакторить чужое; не переписывать файл целиком ради правки.
13. Баг: воспроизвести → реальная ошибка → корневая причина → фикс → перезапуск релевантного теста. Максимум 3 попытки, затем BLOCKER в STATE.md. Не замазывать cast'ами, пустыми catch, фейковым success.
14. Логи с обрезкой (| tail -40). Вопросы человеку — только при реальном блокере (замер на камере, аккаунт хостинга, реальное устройство).
15. Язык: идентификаторы — English; все UI-строки в src/i18n/strings.ts (ru для подсказок по умолчанию, en для лендинга), если DECISIONS.md не говорит иное.
