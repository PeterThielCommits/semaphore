# QA_MATRIX
## Acceptance tests Error Mode (S4B, S8C): A угол / B локоть / C кисть вне кадра / D корпус повёрнут / E нестабильность / F не та рука / G граница сектора / H повтор буквы
Automated S4B coverage: A/B/C/D/E/F/G/H remain PASS in `tests/errorAnalyzer.test.ts`; live temporal wiring and correction-to-lock are PASS in `tests/liveAttempt.test.ts`.
Manual camera run required before final PASS:
<тест: pass|fail, латентность подсказки, заметки>
S4B status: PARTIAL pending real-device camera run. Orientation false-positive fix is covered by automated tests; no latency value is claimed without measurement.
## Ручная матрица камеры (S8B), 15 пунктов §25
1 идеальный свет / 2 слабый свет / 3 ближе на 0.5 м / 4 дальше на 0.5 м / 5 кисть у края / 6 обе руки видны / 7 зеркало preview / 8 фактическая рука / 9 согнутый локоть / 10 граница сектора / 11 движение при hold / 12 повтор символа / 13 движение на фоне / 14 нет разрешения камеры / 15 слабый ноутбук
<пункт: pass|fail|митигация>
## Тест незнакомца (S8B)
<время до первого успеха, где засомневался>
## Red-team §40 и jury audit §39 (S8C)
<пункт: pass|fail + доказательство>
