# MEASUREMENTS (только реальные замеры; ничего не выдумывать)
Оборудование: PENDING — ручной camera test не выполнен.
## M1 Видимость (S2B)   дистанция 1.5 м / 2.0 м; позы: руки горизонтально / обе подняты
Инструмент: `?debug=1` → `Record visibility 10s`; результаты recorder выводятся в DevTools.
Результат: PENDING — требуется ручной camera test; оборудование, высота камеры, освещение и дистанция не зафиксированы.
## M2 Дрожание углов (S3B)   4 позы × 10 с
Инструмент: `?debug=1` → `Record jitter 10s`; результаты raw/smoothed min/max/range/std выводятся в DevTools как `[jitter-recorder]`.
Результат: PENDING — требуется ручной camera test в позах: руки горизонтально; одна вверх/одна вниз; диагонали; обе подняты. Порог `smoothingWindow=5` и критерий ±8° не подтверждены камерой.
## M3 FPS (S2B)
Инструмент: `?debug=1` → поле `fps`, delegate и model status.
Результат: PENDING — требуется ручной camera test; FPS/delegate не измерены на целевом ноутбуке.
## M4 Зеркало и left/right (S2B)
Процедура: поднять физически левую руку и сверить landmark 15 (`leftWrist`) в recognition space; UI mirror не меняет semantic left/right.
Результат: кодовая конвенция проверена unit-тестом; физическая проверка landmark требует ручного camera test. M4 не считается полностью закрытым без этой проверки.
## FPS до/после анимаций (S6C)
Инструмент: открыть mission/result в DevTools, сравнить DebugOverlay FPS с motion и при `prefers-reduced-motion: reduce`; записать baseline/result и viewport.
Результат: PENDING — требуется ручной browser/camera test; автоматический build не измеряет compositor FPS.
