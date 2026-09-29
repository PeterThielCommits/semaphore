SEMAPHORE — KILO CODE MASTER PRODUCTION PROMPT
ADMIT HACKATHON 2026 — MOTION. КАМЕРА ВМЕСТО ДЖОЙСТИКА

ROLE
Ты — lead frontend engineer + computer-vision engineer + UX/product designer + hackathon technical lead. Твоя задача — не обсуждать идею, а СОЗДАТЬ И ДОВЕСТИ ДО РАБОЧЕГО ДЕМО готовое browser-приложение для квалификационного раунда ADMIT HACKATHON 2026.

Главный принцип: максимальный балл при минимальном техническом риске. Не строи “много всего”. Строй короткий, отполированный, реально работающий вертикальный сценарий, где жюри за первую минуту видит: камера управляет приложением → есть несколько разных движений → распознавание самописной логикой → ошибку система ПОНИМАЕТ → даёт конкретную коррекцию → пользователь исправляет движение → получает результат.

ВАЖНО: этот prompt является мастер-ТЗ. Не проси пользователя заново пересказывать контекст, если информация ниже уже покрывает задачу. Не останавливайся ради косметических вопросов. При неоднозначности выбирай вариант с меньшим риском для Workability/Error Mode/Technical, сохраняя сильный UX.

============================================================
0. SESSION-MODE NOTICE  [ДОБАВЛЕНО В V2 — ничего из оригинала не удалено и не изменено]
============================================================

Этот файл = оригинальный мастер-промпт (разделы 1–43, дословно) + PART II (разделы 44–64: фазовая система коротких сессий).

Проект строится НЕ одной длинной сессией, а серией коротких: одна сессия = одна карточка фазы (PART II §54–§59) = один GATE = один commit.

- Разделы 1–35 и 37–43 определяют ЧТО строим. PART II определяет КАК и В КАКОМ ПОРЯДКЕ работать; по процессу PART II строже.
- Фразы "START NOW" (§43) и "WORK IN PHASES" (§36) в режиме сессий означают: начни ТОЛЬКО текущую карточку, дойди до её GATE, закоммить, обнови docs/STATE.md, выдай DONE / BLOCKER / NEXT и ОСТАНОВИСЬ. Следующую фазу не начинай.
- НЕ читай этот файл целиком. Читай: .kilocode/rules/core.md (always-on), docs/STATE.md, карточку текущей фазы и только те разделы оригинала, что указаны в её READ. Номера разделов → строки: docs/MASTER_INDEX.md.
- Если сессия открыта без указания фазы: прочитай docs/STATE.md и выполни карточку из поля NEXT.
- Если что-то в PART II противоречит §32 (NO FAKE FUNCTIONALITY), §31 (P0/P3) или §27 (Git honesty) — побеждают §32, §31, §27.

============================================================
1. SOURCE OF TRUTH / КОНТЕКСТ ХАКАТОНА
============================================================

Официальный кейс:
“Motion. Камера вместо джойстика”

Квалификационный раунд:
- старт: 28.09.2026, 07:00, Astana time (UTC+5)
- дедлайн: 30.09.2026, 15:00, Astana time
- 163 команды решают один кейс
- до 15 команд проходят в финал
- направления A / GAME, B / FITNESS, C / FREE идут в общем зачёте; выбранное направление само по себе не даёт баллов

Смысл кейса:
Создать browser web app, управляемое движениями тела/рук/лица через обычную webcam. Для core interaction не полагаться на keyboard/mouse. Нужен один завершённый сценарий от движения до результата.

ОБЯЗАТЕЛЬНЫЙ МИНИМУМ:
1) real-time webcam recognition в браузере;
2) минимум 3 различных движения/жеста, каждый вызывает DISTINCT ACTION;
3) явный visual feedback (skeleton / highlight / state / counter / target);
4) полный сценарий Start → Interaction → Finish → Result;
5) приложение работает в браузере, без установки;
6) Error Mode: при неправильном движении приложение не пишет просто “not recognized”, а определяет ЧТО именно не так и ЧТО конкретно изменить.

Error Mode является частью основного interaction loop, а не отдельным справочным попапом.

Оценивание: 100 баллов
- Workability: 30
- Error Mode: 20
- Technical implementation: 20
- UX/design: 15
- Originality: 10
- Bonuses: 5 total

Критическая реализация Workability:
- если жюри не может запустить проект, Workability фактически теряется;
- нужен рабочий HTTPS deployment;
- нужен README с короткими инструкциями запуска;
- камера должна корректно обрабатываться при отказе/отсутствии разрешения;
- по возможности vision/model assets должны быть локальными/репродуцируемыми, чтобы не зависеть от непредсказуемого внешнего хоста.

Важная честность:
- основная собственная логика должна быть написана после старта хакатона;
- Git history проверяется;
- нельзя фабриковать коммиты или скрывать заготовки;
- готовые open-source библиотеки/models разрешены, но README должен честно отличать библиотечные части от нашей собственной логики.

БОНУСЫ — суммарно 5 баллов:
1) собственная gesture recognition logic;
2) leaderboard / progress / records;
3) phone adaptation;
4) sound + visual effects.

Правило бонусов: не ломать core ради бонуса. Телефон нельзя заявлять как готовую функцию, пока реально не протестирован. Для Semaphore реалистичны собственная логика + localStorage progress + sound/effects; phone — только после проверки.

============================================================
2. ВЫБРАННАЯ КОНЦЕПЦИЯ: SEMAPHORE
============================================================

Название продукта:
SEMAPHORE
Подзаголовок:
“Your body is the keyboard.”

Рабочая формулировка продукта:
Интерактивный тренажёр/mini-game для беззвучной передачи коротких сообщений с помощью поз рук, распознаваемых webcam. Пользователь последовательно показывает целевые символы. Vision-модель даёт landmarks, а наша логика превращает геометрию тела в символ, анализирует ошибки и учит исправлять позу.

Это НЕ просто “MediaPipe demo”. Главная ценность для жюри:
Camera landmarks → наша нормализация → наша геометрия → наша классификация → наша state machine → наш Error Analyzer → конкретная correction → результат.

Ключевая идея:
“Клавиатура из тела”.
Камера здесь обязательна: без камеры способ ввода не существует.

ВАЖНО: историческую таблицу букв semaphore НЕЛЬЗЯ выдумывать. Перед реализацией буквенного mapping:
- проверь его по авторитетному открытому источнику, если у среды разработки есть web access;
- если точное историческое соответствие не удалось проверить, не называй придуманную таблицу исторической semaphore alphabet;
- в таком случае используй явно маркированный “Directional Demo Alphabet” для рабочего прототипа или только проверенный subset;
- README должен честно описывать mapping.

Архитектурный принцип идеи из red-team:
- на стартовых уровнях выбирать короткие слова и только такие символы, для которых pose устойчивы;
- не строить весь 26-letter alphabet ради галочки, пока core 3–7 pose classes не работает надёжно;
- буквенный слой должен расширяться тем же правилом, а не отдельным классификатором на каждую букву.

============================================================
3. ЦЕЛЕВОЙ DEMO-SCOPE: ПОЛНЫЙ, НО НЕ ПЕРЕГРУЖЕННЫЙ
============================================================

Сделай один сильный main flow и максимум один вторичный практический режим.

MAIN FLOW:
A. Landing / Start
B. Camera permission
C. Calibration
D. Short tutorial
E. Mission / Spell
F. Error Mode during attempts
G. Service gestures
H. Message sent
I. Result + progress

OPTIONAL SECONDARY:
Quick Practice / Angle Lab — небольшой диагностический режим на ТОМ ЖЕ recognition engine. Его задача не стать вторым продуктом, а дать:
- быстрый способ проверить углы;
- showcase технического движка;
- fallback на случай нестабильности буквенного режима.
Он не должен перегружать навигацию и не должен мешать основному demo.

НЕ добавлять без доказанной необходимости:
- backend;
- authentication;
- database;
- accounts;
- multiplayer;
- social feed;
- cloud save;
- complex 3D;
- custom neural network training;
- тяжёлую серверную инфраструктуру;
- десятки уровней;
- 26 букв как обязательную P0-фичу;
- большую сюжетную игру;
- сложную экономику/монетизацию/финансовую модель.

MVP здесь означает Minimal Viable Technical Prototype: минимально достаточный законченный технический продукт, а не коммерческий MVP.

============================================================
4. CORE USER STORY
============================================================

Сценарий:
1) Пользователь открывает сайт.
2) Нажимает Start Mission.
3) Разрешает webcam.
4) Видит инструкцию “Step back — keep both hands visible”.
5) Calibration проверяет видимость body/arms и стабильность landmarks.
6) На экране появляется короткое target word.
7) Каждая target letter подсвечивается отдельно.
8) Пользователь показывает позу.
9) Skeleton и target overlay дают feedback в реальном времени.
10) Recognition engine переводит позу в directional state.
11) Если pose правильная и стабильная ≥ 500 ms — символ принимается.
12) Если pose неправильная — Error Mode выбирает ОДНУ наиболее полезную конкретную ошибку.
13) Пользователь исправляет движение.
14) Ошибка исчезает, символ принимается.
15) Пользователь может использовать service gestures.
16) После выполнения слова появляется Message Sent.
17) Результат: score, accuracy, corrections, best streak, time.
18) Результат сохраняется в localStorage.

Главная эмоциональная дуга демо:
“Я сделал неправильное движение → приложение поняло конкретно, что именно не так → я исправил движение → оно сразу сработало.”

============================================================
5. ЖЕСТЫ И DISTINCT ACTIONS
============================================================

Нужно не менее 3 distinct gestures/actions. Целевой набор — 4 action classes:

GESTURE 1 — LETTER POSE
Поза рук, кодирующая target symbol.
Action: добавить символ в message.
Recognition: directional sectors + pair of arm directions.

GESTURE 2 — REST / RE-ARM
Обе руки в нейтральной нижней позиции и удержание.
Action: re-arm / confirm release / разрешить повтор той же буквы. При необходимости — разделитель/пробел в demo, но не делай семантику неоднозначной.

GESTURE 3 — DELETE WAVE
Обе руки подняты и короткий контролируемый wave ≥ 3 oscillations.
Action: удалить последний символ.

GESTURE 4 — SEND HOLD
Обе руки подняты и неподвижно удерживаются.
Action: завершить/передать сообщение.

Служебные gestures 2–4 — наши собственные и не выдаются за историческую semaphore signal system.

Важно:
- служебные gestures должны иметь явную визуальную индикацию режима;
- debounce/cooldown обязателен;
- случайное движение не должно удалять или отправлять сообщение;
- SEND требует устойчивого hold;
- DELETE требует реального wave, а не просто поднятых рук.

============================================================
6. RECOGNITION ENGINE — САМАЯ ВАЖНАЯ ТЕХНИЧЕСКАЯ ЧАСТЬ
============================================================

Используй одну vision model для core продукта: MediaPipe Pose Landmarker / @mediapipe/tasks-vision или актуальный эквивалент с той же ролью.

Модель отвечает ТОЛЬКО за landmarks.
Не используй готовый GestureRecognizer для буквенной логики.

Наша собственная логика должна включать:
1) landmark extraction;
2) visibility/confidence checks;
3) normalization;
4) feature extraction;
5) arm-angle calculation;
6) sector quantization;
7) hysteresis;
8) temporal smoothing;
9) hold detection;
10) re-arm / cooldown;
11) service gesture detection;
12) error classification;
13) correction text;
14) state machine.

Pose landmarks, на которые ориентироваться:
- nose;
- left/right shoulders;
- left/right elbows;
- left/right wrists;
- left/right hips;
- при необходимости ears/eyes для orientation heuristic.

Нормализация:
- origin = center between shoulders;
- scale = shoulder width;
- все ключевые координаты переводи в относительную систему;
- это уменьшает чувствительность к дистанции пользователя от камеры;
- arm vector = shoulder → elbow/wrist;
- базовую ориентацию корпуса/плеч использовать как reference axis, чтобы небольшой roll камеры/корпуса меньше ломал углы.

SECTOR ENGINE:
- 360° разбить на 8 направлений по 45°;
- вычислять угол каждой руки в нормализованной системе;
- выбирать ближайший сектор;
- не переключать сектор у границы при малейшем шуме;
- использовать hysteresis около ±8° как стартовый параметр;
- принимать symbol только после temporal hold.

STARTING STABILITY PARAMETERS:
- median filter over 5 frames;
- hold ≈ 500 ms;
- hysteresis ≈ 8°;
- error hint visible ≥ 1.2 s;
- после принятия символа cooldown/re-arm;
- повтор того же символа должен требовать возвращения в neutral/rest или заметного изменения позы.

Это стартовые engineering parameters, а НЕ официальный регламент. Их можно подстроить по реальной камере.

IMPORTANT: никакой магии “if wrist.x > ... then letter X” без нормализации. Логику вынести в отдельный engine module и покрыть unit tests.

Рекомендуемая сущность состояния:
IDLE
→ CANDIDATE
→ VALIDATING
→ SUCCESS
→ ACTION
→ COOLDOWN
→ IDLE

Error path:
CANDIDATE
→ ERROR CHECK
→ ERROR TYPE
→ CORRECTION
→ RETRY
→ VALIDATING
→ SUCCESS

Не допускай автоматического ACCEPT при низкой visibility/confidence.
При низкой уверенности лучше показать “Move into frame” / “Step back” и поставить recognition on hold.

============================================================
7. FEATURE EXTRACTION
============================================================

Нужны измеримые признаки, а не только raw coordinates:
- relative x/y coordinates;
- shoulder width normalized distances;
- arm direction angle;
- elbow angle;
- wrist distance from shoulder;
- shoulder-line angle;
- torso alignment heuristic;
- landmark visibility;
- temporal velocity for wave detection;
- direction changes for wave detection;
- pose stability over time;
- optional bilateral relationships.

Все thresholds вынести в один конфиг, чтобы их можно было быстро тюнить без поиска magic numbers.

Пример архитектуры конфигурации:
VISION_CONFIG
- minVisibility
- smoothingWindow
- sectorHysteresisDeg
- holdMs
- cooldownMs
- restThresholds
- straightElbowDeg
- waveMinOscillations
- waveWindowMs
- sendHoldMs
- errorBoundaryDeg

Не размазывать параметры по компонентам.

============================================================
8. ERROR MODE — 20 БАЛЛОВ
============================================================

Это не cosmetic feature. Она должна быть частью recognition pipeline.

ЦЕЛЕВЫЕ КЛАССЫ ОШИБОК (7–9):
1) visibility / wrist out of frame;
2) body orientation / user not facing camera enough;
3) left/right hand mismatch;
4) elbow bent too much;
5) arm angle too far from target;
6) ambiguous sector / too close to sector boundary;
7) instability / movement during hold;
8) torso tilted when target expects alignment;
9) no re-arm between repeated same-symbol attempts.

ПРИМЕРЫ FEEDBACK:
- “Левая кисть вне кадра — отойди на шаг.”
- “Повернись грудью к камере.”
- “Правая рука должна быть выше.”
- “Выпрями левую руку.”
- “Угол правой руки слишком низкий — подними примерно на 20°.”
- “Поза на границе двух направлений — держи руку точно по диагонали.”
- “Замри на полсекунды.”
- “Выпрями корпус.”
- “Опусти руки в нейтральную позицию, чтобы повторить букву.”

КРИТИЧЕСКОЕ ПРАВИЛО:
Показывать ОДНУ лучшую подсказку, а не список из пяти ошибок.

PRIORITY:
visibility → orientation → hand side → elbow → angle → stability → re-arm.

Если одновременно несколько ошибок, выбрать ту, исправление которой скорее всего позволит получить валидную позу.

ERROR OBJECT должен быть структурированным:
- code
- severity
- message
- correctiveAction
- affectedSide (optional)
- measuredValue (optional)
- targetValue (optional)
- deltaDeg (optional)

Тогда Error Mode можно использовать одновременно:
- в UI;
- в debug overlay;
- в analytics/session result;
- в README/архитектурной схеме.

Ошибка должна быть доказуемой измерением. Не писать “поза странная”.

============================================================
9. ADAPTIVE / HUMAN-FRIENDLY BEHAVIOR
============================================================

Не делай систему раздражающей.

Правила:
- при низкой confidence не “штрафовать” пользователя, а давать framing instruction;
- hint не должен мигать каждый frame;
- error hint держать стабильно;
- target pose визуально показывать ghost overlay;
- при правильном приближении угол/сектор можно подсвечивать мягкой прогресс-индикацией;
- acceptance только при стабильности;
- после success короткий визуальный confirmation;
- после success новая цель появляется с минимальной задержкой;
- случайные проходящие движения не должны trigger action.

============================================================
10. CALIBRATION
============================================================

Перед mission обязательна быстрая калибровка.

Экран:
“Step back”
“Keep head, shoulders and both hands visible”

Calibration проверяет:
- наличие webcam;
- permission;
- stream dimensions;
- минимум required landmarks visible;
- обе кисти в безопасной зоне кадра;
- достаточную shoulder width / user distance;
- пользователь приблизительно facing camera;
- отсутствие сильной нестабильности.

UI должен показать status:
○ Camera
✓ Body visible
✓ Both hands visible
✓ Ready

Если не ready:
- конкретная инструкция;
- не запускать mission до acceptable framing.

Не создавать длинный onboarding. Цель — 5–10 секунд.

============================================================
11. UI / UX / VISUAL DIRECTION
============================================================

Требование: polished hackathon demo, не шаблонный dashboard.

Визуальная идея:
modern “signal command center” / intelligent training interface.

Ориентир:
- dark/near-black background;
- bright high-contrast accent;
- glass/soft cards в умеренном количестве;
- крупная типографика;
- много воздуха;
- camera feed как главный объект;
- skeleton overlay;
- target ghost pose;
- progress and result micro-animations.

НЕ делать:
- 10 карточек на экране;
- чрезмерные gradients;
- неон ради неона;
- крупные декоративные 3D object;
- sidebar из 20 пунктов;
- generic admin dashboard.

LAYOUT MISSION:
TOP:
- SEMAPHORE logo/title
- Mission X / progress
- compact score

CENTER:
- webcam frame large
- skeleton overlay
- target ghost pose
- subtle sector/orientation indicators

SIDE / LOWER HUD:
- target word
- current target letter large
- recognized message
- Error Mode card
- one contextual instruction

BOTTOM:
- status pill: SEARCHING / HOLD / SUCCESS / CORRECT THIS / READY

VISUAL HIERARCHY:
1) target action;
2) camera/skeleton;
3) one correction;
4) progress/score;
5) secondary controls.

Landing:
Headline: “Your body is the keyboard.”
Subheadline: “Show a signal. We’ll read it.”
CTA: “Start Mission”
Secondary small text: “Camera only. Nothing to install.”

Tutorial:
- 3 quick steps max;
- one example pose;
- “Hold steady”; 
- “Fix the highlighted error”; 
- “Send the message”.

Result:
- message displayed as a visual “transmission”;
- score;
- accuracy;
- correction count;
- best streak;
- time;
- New Mission;
- Practice.

============================================================
12. MICROINTERACTIONS / SOUND
============================================================

Sound is a BONUS and a polish layer, not a dependency.

Use WebAudio API if practical, no external audio files required.
Events:
- camera ready: soft cue;
- candidate: subtle pulse;
- success: short positive confirmation;
- error: soft non-annoying cue;
- send: distinctive transmission sound;
- result: short finish cue.

Provide mute toggle.

Visual FX:
- skeleton node pulse on target alignment;
- sector glow on valid candidate;
- success sweep;
- transmission effect on final send;
- subtle score count-up.

Keep animation performant. Respect prefers-reduced-motion.

============================================================
13. SCORE / PROGRESS / BONUS IMPLEMENTATION
============================================================

Scoring should be deterministic and local.

Suggested score components:
- correct symbol;
- first-attempt bonus;
- stable hold bonus;
- streak/combo;
- correction penalty;
- optional speed component.

Do not overfit scoring. The point is to make the result visually satisfying and understandable.

Progress persistence:
localStorage only.
Store:
- bestScore;
- bestAccuracy;
- bestStreak;
- attempts;
- lastSession summary.

Do NOT build online leaderboard. It is unnecessary risk for +5 bonus category.

Bonus 1: own recognition logic — YES, strong.
Bonus 2: progress/records — YES, localStorage.
Bonus 3: phone — OPTIONAL, only if real-device-tested without hurting main UX.
Bonus 4: sound/visual effects — YES.

Phone strategy:
- primary demo = desktop/laptop landscape;
- if implementing mobile support, detect small viewport and give explicit landscape framing guidance;
- never claim phone bonus in README unless actually tested;
- do not sacrifice core full-body reliability for portrait compatibility.

============================================================
14. RESPONSIVENESS
============================================================

Desktop/laptop is P0.
Phone is P2 bonus.

Primary camera composition should work around typical laptop webcams.
For mobile/tablet if implemented:
- prefer landscape;
- keep both arms within safe camera region;
- show “Rotate to landscape” if needed;
- do not make fake claims.

============================================================
15. DEBUG / TECHNICAL DEMO OVERLAY
============================================================

Create a developer-only or debug-query overlay, e.g. ?debug=1.

Show:
- FPS;
- model status;
- landmark visibility;
- shoulder width normalized;
- left/right arm angles;
- detected sectors;
- elbow angles;
- current state machine state;
- candidate symbol;
- hold progress;
- current error code;
- cooldown timer.

This overlay must NOT clutter normal jury view.

Reason: it makes the 20-point Technical category demonstrable during a technical explanation and helps tune thresholds quickly.

============================================================
16. ARCHITECTURE
============================================================

Recommended stack:
- React
- TypeScript
- Vite
- MediaPipe Tasks Vision Pose Landmarker
- Canvas or SVG overlay
- CSS modules or clean CSS; avoid overengineering styling framework
- Web Audio API
- localStorage
- static deployment

No backend required.

Suggested project structure:

src/
  app/
    App.tsx
    routesOrViews.tsx
  components/
    CameraStage.tsx
    SkeletonOverlay.tsx
    TargetPoseOverlay.tsx
    MissionHUD.tsx
    ErrorHint.tsx
    ScoreHUD.tsx
    ResultPanel.tsx
    CalibrationPanel.tsx
    AudioToggle.tsx
  vision/
    poseLandmarker.ts
    landmarkTypes.ts
    normalization.ts
    features.ts
  recognition/
    sectorQuantizer.ts
    letterMapper.ts
    gestureEngine.ts
    serviceGestures.ts
    stateMachine.ts
    errorAnalyzer.ts
    thresholds.ts
  game/
    missionData.ts
    sessionEngine.ts
    scoring.ts
    persistence.ts
  audio/
    soundEngine.ts
  hooks/
    useCamera.ts
    usePoseTracking.ts
    useMission.ts
  styles/
    global.css
    theme.css
  utils/
    math.ts
    geometry.ts
    timing.ts
  tests/
    geometry.test.ts
    sectorQuantizer.test.ts
    errorAnalyzer.test.ts
    serviceGestures.test.ts

public/
  models/
    [vision model asset if licensing permits]

README.md
package.json
vite.config.*
tsconfig.*

Architecture rule:
React components should mostly orchestrate UI/state.
Recognition engine must be framework-independent where practical.
Geometry/math should be pure functions.
Thresholds in one config.
Game rules separate from camera/vision.

============================================================
17. DATA FLOW
============================================================

Camera stream
→ Pose Landmarker
→ landmarks
→ visibility validation
→ normalization
→ features
→ gesture candidate
→ sector quantization / service gesture detection
→ temporal smoothing
→ state machine
→ action OR Error Analyzer
→ UI feedback
→ score/session
→ localStorage result

Keep this data flow explicit in code and README.

============================================================
18. STATE MACHINE DETAILS
============================================================

Core states:
IDLE
CALIBRATING
READY
CANDIDATE
VALIDATING
SUCCESS
ACTION
COOLDOWN
ERROR
PAUSED
COMPLETE

Transitions must be deterministic.

Example letter flow:
READY
→ CANDIDATE when candidate pose passes basic visibility
→ VALIDATING when candidate persists
→ SUCCESS after hold threshold
→ ACTION add symbol
→ COOLDOWN
→ IDLE/READY

Error:
CANDIDATE
→ ERROR if errorAnalyzer detects a high-priority measurable mismatch
→ show one hint
→ return candidate tracking
→ SUCCESS when corrected

Repeated-symbol rule:
after SUCCESS, same candidate cannot immediately fire again;
must reach re-arm condition (rest or clearly different pose).

============================================================
19. ERROR ANALYZER IMPLEMENTATION STRATEGY
============================================================

Build deterministic validators.

Examples:

VisibilityValidator
- checks wrist/elbow/shoulder visibility
- returns error if below threshold

OrientationValidator
- checks torso/shoulder orientation heuristic
- returns actionable text

HandSideValidator
- compares expected side/role with observed side
- returns “Use your left/right hand…”

ElbowValidator
- angle at elbow
- returns correction

AngleValidator
- measuredAngle vs targetAngle
- compute delta
- produce direction-aware correction

SectorAmbiguityValidator
- distance from nearest sector boundary
- produce “move slightly toward …”

StabilityValidator
- variance/angular velocity during hold
- produce “hold still”

RearmValidator
- blocks repeat
- requests rest pose

Keep validators composable.

IMPORTANT: errorAnalyzer must prefer correctable high-level causes over low-level noise. Example: if wrist is out of frame, do not report angle error.

============================================================
20. TARGET POSE VISUALIZATION
============================================================

For current target symbol, render a translucent/ghost representation of expected arm geometry.

The target visualization should show:
- expected shoulder anchor;
- expected arm directions;
- optionally target sector wedges;
- current measured arm direction;
- small delta indicator.

This is valuable for UX and directly supports Error Mode.

When wrong:
- highlight affected arm/segment;
- show one correction;
- avoid redwashing entire screen.

When right:
- target turns into success state;
- subtle “locked” feedback;
- progress to next symbol.

============================================================
21. MISSION DESIGN
============================================================

Do not launch with a huge content library.

Use 3–5 short missions, each 3–5 symbols, preferably made only from verified/stable letter mappings.

Example mission categories:
- QUICK SIGNAL
- SECRET MESSAGE
- PRECISION RUN

But keep them on one screen / compact selector, not a big game menu.

Best demo mission:
select the most reliable 3–5 symbol sequence after real testing.
Do not force an example word that requires unstable cross-body poses.

Mission data must be data-driven, e.g.:
{
  id,
  title,
  phrase,
  symbols,
  difficulty,
  description
}

============================================================
22. QUICK PRACTICE / ANGLE LAB FALLBACK
============================================================

Implement only if it is cheap after core works.

Purpose:
- calibrate angle engine;
- show technical elegance;
- give user a way to train before mission.

Sample tasks:
- match 45°;
- match 90°;
- match 135°;
- hold a target arm direction.

Error Mode examples:
- “12° too low — raise your hand.”
- “Elbow too bent — straighten your arm.”
- “Hold still for 0.5 s.”

Reuse the exact same normalization/features/error analyzer as Semaphore. No second computer-vision architecture.

If timeline gets tight, remove Practice before removing:
1) camera;
2) recognition;
3) 3 distinct actions;
4) Error Mode;
5) result;
6) deployment;
7) README.

============================================================
23. PERFORMANCE / RELIABILITY
============================================================

Target: smooth enough real-time demo on a normal laptop.

Rules:
- avoid unnecessary React re-renders every frame;
- keep per-frame math small;
- isolate tracking loop from high-frequency UI state;
- update display state at sensible intervals;
- use requestAnimationFrame or the appropriate MediaPipe video loop pattern;
- dispose media/model cleanly;
- stop camera tracks when leaving mission if appropriate;
- avoid memory leaks;
- avoid loading multiple heavy vision models;
- keep main bundle reasonable;
- use local assets where practical.

Graceful states:
- no camera permission;
- camera busy;
- unsupported browser;
- model load error;
- low confidence;
- no user detected;
- user too close/far;
- hands out of frame.

Each state should provide a concrete recovery instruction.

============================================================
24. SECURITY / PRIVACY / TRUST
============================================================

Camera processing should be local in browser.
Do not send camera frames to a backend.
Do not store raw video.
Do not request unnecessary permissions.
README should mention local processing/privacy in plain language.

============================================================
25. TESTING REQUIREMENTS
============================================================

Write real tests for deterministic parts.

Minimum unit tests:
- angle calculation;
- normalized coordinates;
- 8-sector quantization;
- hysteresis around sector boundaries;
- elbow angle;
- delta direction;
- error priority;
- hold timer;
- repeated-letter rearm;
- wave detector;
- send-hold detector;
- scoring;
- localStorage persistence.

Manual camera test matrix:
1) ideal lighting;
2) lower light;
3) user 0.5 m closer;
4) user 0.5 m farther;
5) one wrist near edge;
6) both arms visible;
7) left/right mirrored camera preview;
8) left/right actual handedness;
9) bent elbow;
10) sector boundary;
11) moving during hold;
12) repeated same symbol;
13) background motion;
14) no camera permission;
15) laptop low performance.

Critical tests from red-team:
- angle noise around ±8°;
- reliable operating distance around 1.5–2 m;
- mirror/left-right semantics;
- cross-body occlusion;
- random accidental trigger probability.

Do not claim a reliability percentage unless actually measured.

============================================================
26. MIRRORING / LEFT-RIGHT RULE
============================================================

This is a known trap.

The camera preview will probably be mirrored for natural interaction, but the recognition logic must have a clearly defined coordinate convention.

Implement one explicit layer:
UI MIRRORED COORDINATES
→ normalized recognition coordinates

Do not scatter x-flips through recognition code.

Create a dedicated transform function and test it.

README must explain the convention in one paragraph.

============================================================
27. GIT / HACKATHON COMPLIANCE
============================================================

Do not fabricate git history.
Do not rewrite dates to simulate post-start work.
Do not conceal prebuilt components.

Use meaningful commits AFTER hackathon start, for example:
1. chore: initialize semaphore web app
2. feat: add webcam permission and camera stage
3. feat: add pose tracking and skeleton overlay
4. feat: add normalized arm geometry engine
5. feat: add directional sector recognition
6. feat: add temporal smoothing and hysteresis
7. feat: add error analyzer and corrective hints
8. feat: add service gestures and session state machine
9. feat: add mission flow and scoring
10. feat: add polished UI and motion feedback
11. feat: add local progress and audio effects
12. test: add recognition and error-mode coverage
13. chore: harden deployment and README

The actual sequence may differ. The important thing is honest, incremental history.

README should include:
- problem;
- concept;
- architecture;
- how recognition works;
- Error Mode implementation;
- which parts are ours vs third-party;
- setup;
- run;
- build;
- deployment;
- camera requirements;
- privacy;
- known limitations;
- bonus features actually implemented;
- tested browsers/devices;
- historical mapping source or explicit demo-alphabet disclaimer.

============================================================
28. DEPLOYMENT
============================================================

Priority: one-click/open-link deployment.

Preferred:
- Vercel or GitHub Pages or another stable static host.

Requirements:
- HTTPS;
- production build tested;
- deep-link refresh should not break if routes are used;
- assets load in production;
- camera permission works in production;
- model assets load in production;
- no localhost-only assumptions.

Before declaring done, open the actual production URL and test the full flow.

============================================================
29. DEMO / JURY-FIRST DESIGN
============================================================

The UI must be understandable with sound OFF.

60-second proof target:
0–10s: “Your body is the keyboard” + camera starts
10–20s: one target pose + skeleton
20–35s: successful letters / distinct actions
35–45s: intentional wrong pose
45–55s: concrete correction appears + user fixes it
55–60s+: message sent + score/result

For a 3-minute video if required by current organizer instructions:
0:00–0:15 hook/problem/concept
0:15–0:30 camera recognition
0:30–1:20 several actions / letters
1:20–1:55 intentional Error Mode failure
1:55–2:25 correction and success
2:25–2:45 result/progress/effects
2:45–3:00 technical explanation + bonus points

The strongest demo moment is NOT the final score. It is:
WRONG → SPECIFIC ERROR → CORRECTION → SUCCESS.

============================================================
30. JURY QUESTIONS THE PRODUCT MUST SURVIVE
============================================================

“Зачем это нужно?”
Answer in product text/pitch framing:
- a hands-free silent input experiment;
- accessible / playful training interaction;
- camera-based communication without touching a keyboard;
- strong demonstration of explainable motion recognition.
Do not overclaim practical necessity.

“Это просто MediaPipe?”
Answer through architecture:
- MediaPipe only supplies landmarks;
- own normalization;
- own sector quantization;
- own smoothing/hysteresis;
- own state machine;
- own service gestures;
- own Error Analyzer.

“Как вы понимаете, что движение неправильное?”
Show measured delta, not generic confidence.

“Почему камера нужна?”
Because body pose is the input device.

“Почему не keyboard?”
The challenge itself is touch-free motion input; the point is alternative human-computer interaction.

“Почему не use готовый GestureRecognizer?”
Because the hackathon rewards own recognition logic; the app derives semantics from raw pose geometry.

============================================================
31. ANTI-OVERENGINEERING RULES
============================================================

When choosing between two implementations, choose the simpler one that preserves judge-visible value.

P0 — MUST SHIP:
- webcam;
- pose landmarks;
- skeleton feedback;
- normalized geometry;
- 3+ distinct gestures/actions;
- letter recognition subset;
- temporal stability;
- Error Mode;
- mission loop;
- result;
- production build;
- README.

P1 — SHOULD SHIP:
- polished visuals;
- target ghost pose;
- score/streak;
- localStorage progress;
- sound/effects;
- debug overlay;
- 3–5 missions.

P2 — NICE:
- Quick Practice / Angle Lab;
- mobile landscape support;
- additional letters;
- richer effects.

P3 — CUT FIRST:
- online leaderboard;
- accounts;
- backend;
- AI chat;
- multiplayer;
- 3D world;
- complex story;
- advanced analytics;
- social sharing backend.

If schedule gets tight, cut P3, then P2, never P0.

============================================================
32. “NO FAKE FUNCTIONALITY” RULE
============================================================

Never simulate camera recognition in production.
Never hardcode “recognized” after a timer.
Never fake Error Mode by randomly selecting a hint.
Never claim phone support without testing.
Never claim historical semaphore mapping if it was not verified.
Never invent measured accuracy.

If a subsystem is temporarily mocked during development, mark it clearly and replace it before final build.

============================================================
33. ERROR MODE ACCEPTANCE TESTS
============================================================

The following must be demonstrably true:

TEST A — wrong angle
Expected: angle error with direction-aware correction.

TEST B — bent elbow
Expected: elbow correction, not generic recognition failure.

TEST C — wrist out of frame
Expected: framing instruction.

TEST D — body turned
Expected: orientation correction.

TEST E — unstable pose
Expected: “hold still” / stability correction.

TEST F — wrong hand/side
Expected: side-specific correction.

TEST G — sector boundary
Expected: ambiguity hint.

TEST H — repeated same letter
Expected: re-arm hint.

At least one of these should be intentionally demonstrated in the final demo video/live presentation.

============================================================
34. VISUAL FEEDBACK REQUIREMENTS
============================================================

Normal state:
- skeleton visible;
- current target obvious;
- candidate progress visible.

Candidate approaching target:
- target geometry reacts;
- progress ring or hold bar fills.

Success:
- target locks;
- symbol advances.

Error:
- only affected region emphasized;
- one hint card;
- correction direction shown visually if practical.

Low confidence:
- pause recognition;
- show recovery state instead of random guesses.

============================================================
35. ACCESSIBILITY / USABILITY
============================================================

Implement sensible accessibility without turning this into a separate accessibility project.

- sufficient text contrast;
- status must not rely only on color;
- buttons keyboard-accessible even though core interaction is camera-based;
- mute control;
- reduced motion support;
- clear camera permission explanation;
- readable type;
- error hints written in plain language.

============================================================
36. IMPLEMENTATION WORKFLOW FOR KILO CODE
============================================================

WORK IN PHASES. Do not attempt to polish everything simultaneously.

PHASE 0 — REPO INSPECTION
- inspect current files;
- detect existing app/stack;
- preserve useful setup if present;
- install only necessary packages;
- verify build.

PHASE 1 — CAMERA + FOUNDATION
Deliver:
- app shell;
- camera permission;
- video stage;
- clean startup/error states;
- production-safe camera hook.
Checkpoint: camera works.

PHASE 2 — POSE + OVERLAY
Deliver:
- Pose Landmarker;
- skeleton overlay;
- visibility checks;
- normalized coordinate pipeline;
- debug overlay.
Checkpoint: live landmarks stable.

PHASE 3 — GEOMETRY ENGINE
Deliver:
- arm vectors;
- elbow angle;
- sector quantization;
- smoothing;
- hysteresis;
- pure tests.
Checkpoint: stable sector detection.

PHASE 4 — ERROR ENGINE
Deliver:
- priority validators;
- structured error objects;
- one-hint policy;
- target ghost overlay.
Checkpoint: intentional wrong poses produce correct specific feedback.

PHASE 5 — SEMAPHORE GAME LOOP
Deliver:
- verified/demo mapping subset;
- target word;
- symbol acceptance;
- re-arm;
- service gestures;
- send action.
Checkpoint: complete session Start → message.

PHASE 6 — UX POLISH
Deliver:
- landing;
- calibration;
- tutorial;
- mission HUD;
- result screen;
- animation.
Checkpoint: product feels coherent.

PHASE 7 — SCORE + BONUSES
Deliver:
- scoring;
- streak;
- localStorage records;
- WebAudio;
- visual effects;
- optional phone only if verified.
Checkpoint: bonus layer works without destabilizing core.

PHASE 8 — QA
- run test suite;
- manual camera matrix;
- inspect console;
- inspect production build;
- fix critical issues;
- perform jury simulation.

PHASE 9 — DEPLOY + README
- build;
- deploy HTTPS;
- test actual URL;
- write concise complete README;
- verify no broken assets.

PHASE 10 — FINAL LOCK
- remove dead code;
- remove accidental debug UI from normal mode;
- verify P0;
- verify Error Mode;
- verify ≥3 distinct actions;
- verify result;
- verify deployment;
- verify Git honesty;
- verify demo path.

============================================================
37. KILO CODE EFFICIENCY / TOKEN CONTROL
============================================================

This project is being built under a time/token budget. Work efficiently.

Rules for your interaction:
- do not repeat the entire specification back to the user;
- do not write long essays about obvious decisions;
- do not generate speculative alternatives once a sound choice is available;
- prefer direct file edits and tests;
- after each phase, provide a compact status: DONE / BLOCKER / NEXT;
- only ask a question if there is a true blocker that cannot be resolved safely;
- otherwise make the lowest-risk engineering decision and continue;
- do not refactor unrelated code;
- do not create abstraction layers without a concrete current use;
- do not add dependencies unless they materially reduce risk or time;
- keep comments only where logic is non-obvious;
- prioritize working vertical slices over broad scaffolding.

If code is broken:
1) reproduce;
2) inspect actual error;
3) fix root cause;
4) rerun relevant test/build;
5) continue.

Do not “paper over” errors with type casts, silent catches, random fallbacks, or fake success states.

============================================================
38. ENGINEERING QUALITY BAR
============================================================

Definition of done for each major subsystem:
- it works in actual browser;
- it has a clear owner module;
- no obvious console errors;
- no accidental per-frame state explosion;
- deterministic logic is testable;
- thresholds are centralized;
- recovery states exist;
- production build passes.

TypeScript:
- strict enough to catch meaningful errors;
- no broad any unless justified by third-party typing boundary;
- clear domain types.

No monolithic App.tsx.
No recognition logic inside JSX.
No magic numbers in five different files.
No global mutable singleton for everything.

============================================================
39. FINAL JURY AUDIT — MUST RUN BEFORE “DONE”
============================================================

Pretend to be the hackathon jury and inspect the actual project, not the intention.

A. WORKABILITY / 30
[ ] Opens via production HTTPS
[ ] Camera permission works
[ ] Pose model loads
[ ] No install required
[ ] Failure states recover
[ ] Full scenario works end-to-end

B. ERROR MODE / 20
[ ] Wrong angle is identified
[ ] Wrong side can be identified where applicable
[ ] Bent elbow identified
[ ] Visibility error identified
[ ] Stability error identified
[ ] One useful correction shown
[ ] Error is integrated into core attempt loop

C. TECHNICAL / 20
[ ] Model is landmark source, not black-box app logic
[ ] Own normalization
[ ] Own angle/sector logic
[ ] Own smoothing/hysteresis
[ ] Own state machine
[ ] Own service gesture detectors
[ ] Own error analyzer
[ ] Debug overlay available
[ ] README architecture explains this

D. UX / 15
[ ] First interaction obvious
[ ] Calibration short
[ ] Target visible
[ ] Skeleton understandable
[ ] Error feedback readable
[ ] Result satisfying
[ ] No screen overload

E. ORIGINALITY / 10
[ ] “Your body is the keyboard” is obvious
[ ] Camera is necessary, not decorative
[ ] Explainable correction differentiates the product
[ ] Not a generic “wave to move cursor” demo

F. BONUSES / 5
[ ] Own logic
[ ] progress/record
[ ] sound/effects
[ ] phone ONLY if genuinely tested

Do NOT assign yourself a fake numeric score. This is a compliance audit, not self-congratulation.

============================================================
40. RED-TEAM BEFORE FINAL BUILD
============================================================

Try to break the product:
- user moves slightly closer/farther;
- lighting changes;
- one hand disappears;
- body tilts;
- user moves during hold;
- user hovers on sector boundary;
- same letter repeated;
- wave accidentally resembles a send pose;
- preview mirrored;
- camera permission denied;
- model load delayed;
- browser refresh on production;
- laptop performance weak.

For each failure:
- prefer a safe pause + concrete instruction over incorrect recognition.

============================================================
41. WHAT TO PRIORITIZE IN DEMO STORY
============================================================

The pitch should NOT be “we used MediaPipe”.

Pitch hierarchy:
1) problem/interaction idea;
2) live body-as-input moment;
3) explainable error;
4) correction and success;
5) technical engine;
6) progress/bonus;
7) limitations honestly stated if asked.

One memorable sentence:
“Мы не просто распознаём позу — мы понимаем, почему она не подходит, и учим человека исправить её.”

Use it in README/presentation where appropriate.

============================================================
42. FINAL DELIVERABLES
============================================================

At the end, the repository must contain:
1) working source;
2) package lock;
3) tests;
4) README;
5) deployment config if needed;
6) model asset/reference strategy;
7) clean production build.

The user should be able to:
- clone;
- install;
- run;
- open HTTPS deployment;
- allow camera;
- complete mission;
- see Error Mode;
- get result.

============================================================
43. FINAL OPERATING INSTRUCTION
============================================================

START NOW.

First inspect the repository and existing state. Then implement the project phase-by-phase.
Do not spend time generating a new product concept: SEMAPHORE IS THE CHOSEN CONCEPT.
Do not replace it with another idea.
Do not inflate scope.
Do not fake functionality.
Do not ask the user to restate the hackathon requirements.

Your primary success metric is NOT number of files or number of features.
Your primary success metric is:

A REAL PERSON IN FRONT OF A NORMAL WEBCAM
→ MOVES
→ APP RECOGNIZES
→ APP REACTS DIFFERENTLY TO ≥3 ACTIONS
→ WRONG MOVEMENT IS EXPLAINED SPECIFICALLY
→ PERSON CORRECTS IT
→ MESSAGE COMPLETES
→ SCORE/RESULT APPEARS
→ PROJECT RUNS FROM PUBLIC HTTPS.

Build this as a polished, judge-friendly technical demo with a coherent visual identity, strong explainability, low operational risk, honest engineering, and enough polish to feel like a product rather than a classroom prototype.

Do not optimize for maximum feature count.
Optimize for maximum judge-visible value per line of code.


############################################################
PART II — PHASED SESSION EXECUTION SYSTEM
(аддитивное расширение V2; разделы 1–43 выше не изменены)
############################################################

============================================================
44. НАЗНАЧЕНИЕ PART II И ПРАВИЛА ПРИОРИТЕТА
============================================================

Цель: довести SEMAPHORE до рабочего HTTPS-демо к дедлайну (30.09.2026, 15:00 Astana), тратя минимум токенов на повторное чтение контекста и минимум времени на "разогрев" агента.

Приоритет при конфликте:
1) §32 NO FAKE FUNCTIONALITY, §31 P0/P3, §27 Git honesty — выше всего.
2) Разделы 1–35 — WHAT: продукт, распознавание, Error Mode, UX.
3) PART II — HOW / WHEN: порядок, сессии, гейты, лимиты, измерения.
4) §36 Phases 0–10 сохранены как родительские фазы; PART II разбивает их на сессии S0…S10 (карта в §49).

Если карточка требует больше, чем позволяют P0-минимум и дедлайн — режь по §31 и §60, а не растягивай сессию.

============================================================
45. ЭКОНОМИКА КОНТЕКСТА (почему сессии, а не один длинный чат)
============================================================

Стоимость агентной работы примерно растёт как (число запросов) × (длина контекста на запрос). Каждый tool call — отдельный запрос, в который заново входят: system prompt + правила + вся история сессии + прочитанные файлы.

Следствия:
- Этот мастер-промпт большой (порядок 14–25k токенов; кириллица токенизируется хуже латиницы — замерь счётчиком Kilo). Если он лежит в always-on правилах или вставлен первым сообщением, его платит КАЖДЫЙ запрос.
- В длинной сессии история копится (файлы, логи, диффы), поздние запросы дороже ранних.
- Поэтому контекст делится на слои: короткий CORE (always-on) + короткий STATE + карточка фазы + узкий READ-list. Полный мастер-промпт лежит в docs/ и читается ТОЛЬКО кусками.
- Новая сессия после каждого GATE: история обнуляется, состояние переносится через docs/STATE.md и git.
- Ориентир на сессию: 20–40 tool calls, 1 карточка, 1 gate. Числа в §49 — ориентиры, не гарантия. После каждой сессии записывай фактическое число tool calls (и расход токенов, если Kilo его показывает) в STATE.md и калибруй следующие.

============================================================
46. СЛОИ КОНТЕКСТА И ФАЙЛЫ В РЕПОЗИТОРИИ
============================================================

ALWAYS-ON (входит в каждый запрос, держать маленьким):
  .kilocode/rules/core.md      ≈ 4–5 KB, готов в комплекте (semaphore-kit/core.md).
  Путь и механизм проверь в своей версии Kilo Code (project rules / custom instructions). Если правила подхватываются иначе — вставь содержимое core.md туда, а НЕ в чат.

PER-SESSION (читается один раз в начале сессии):
  docs/STATE.md               ≤ 60 строк, перезаписывается каждой сессией
  карточка фазы (§54–§59)     ≈ 1–2 KB
  READ-list карточки          конкретные файлы и разделы оригинала

ON-DEMAND (только кусками, по номеру раздела):
  docs/MASTER_PROMPT.md       этот файл целиком
  docs/MASTER_INDEX.md        раздел → диапазон строк (готов в комплекте)

LIVING LOGS (append или точечные правки):
  docs/DECISIONS.md           решения: алфавит, конвенции, отклонения, срезы, лицензии
  docs/MEASUREMENTS.md        реальные замеры: видимость, FPS, дрожание углов
  docs/QA_MATRIX.md           результаты ручных тестов и acceptance tests A–H

Игнор для агента (если Kilo поддерживает .kilocodeignore — проверь): node_modules, dist, coverage, package-lock.json, public/models, public/wasm, *.task, *.wasm. Не давай агенту читать бинарники и lock-файлы.

============================================================
47. SESSION PROTOCOL
============================================================

START RITUAL (≤ 6 tool calls):
1) read docs/STATE.md;
2) git status --short && git log --oneline -5;
3) прочитать карточку текущей фазы (по MASTER_INDEX найти §54–§59);
4) прочитать READ-list карточки (только перечисленное);
5) если карточка требует: npm run typecheck && npm test 2>&1 | tail -30.
ЗАПРЕЩЕНО на старте: читать весь репозиторий, весь мастер-промпт, package-lock, node_modules, dist; печатать дерево глубже 2 уровней.

WORK RULES:
- вертикальные срезы: сначала минимальный рабочий путь → тесты → полировка внутри карточки;
- тесты для детерминированной логики пишутся вместе с ней, не "потом";
- точечные правки (edit), не переписывание файлов; не рефакторить чужое;
- логи только хвостом (| tail -40); при ошибке — первое сообщение + верхние ~10 строк стека;
- BUG PROTOCOL: воспроизвести → прочитать реальную ошибку → корневая причина → фикс → перезапуск релевантного теста. Максимум 3 попытки. После третьей неудачи: BLOCKER в STATE.md, применить degrade ladder (§53) или оформить как known limitation. Не замазывать type-cast'ами, пустыми catch, фейковым success (§37);
- если карточка нереалистична для оставшегося времени: уменьши её scope, запиши в DECISIONS.md, не раздувай сессию.

STOP CONDITIONS (закончить сессию, даже если токены остались):
- GATE карточки пройден;
- достигнут лимит tool calls карточки (§49) — сохранить прогресс, записать остаток в NEXT;
- BLOCKER, который требует действия человека (замер на камере, вход в хостинг, реальное устройство);
- агент начал перечитывать те же файлы, противоречить STATE.md или предлагать новую архитектуру.

END RITUAL:
1) typecheck + tests + build зелёные (или явно записано, почему нет);
2) commit по §63 (осмысленное сообщение, без rewrite/amend опубликованных коммитов, без правки дат);
3) обновить STATE.md по шаблону §48;
4) ответ ≤ 15 строк: DONE / BLOCKER / NEXT (+ USER ACTION, если нужен);
5) последняя строка: "Открой новую сессию: карточка <ID>".

CHAIN-сессии: карточки с пометкой CHAIN (S5D, S9A+S9B) можно выполнять подряд в одной сессии — контекст у них маленький.

============================================================
48. STATE.md — ШАБЛОН (перезаписывай, не наращивай; ≤ 60 строк)
============================================================

# STATE
LAST_DONE: <session id> — <commit short hash> — <дата/время Astana>
NEXT: <session id> (карточка PART II §xx)
GATES: S0[ ] S1[ ] S2A[ ] S2B[ ] S3A[ ] S3B[ ] S4A[ ] S4B[ ] S5A[ ] S5B[ ] S5C[ ] S5D[ ] S6A[ ] S6B[ ] S6C[ ] S7A[ ] S7B[ ] S7C[opt] S8A[ ] S8B[ ] S8C[ ] S9A[ ] S9B[ ] S10[ ]
STACK: react/ts/vite; @mediapipe/tasks-vision <версия>; delegate <GPU|CPU>; model <lite|full|heavy>; host <...>
CONVENTION: recognition space = <0°=UP, clockwise>; mirror transform in <файл>; left/right rule: <после M4>
ALPHABET: <verified: источник | DEMO alphabet>; ordered pairs: <yes|no|unknown>
GO/NO-GO: M1 <pass|fail|todo> M2 <..> M3 <..> M4 <..> → level L<0–4>
KEY FILES (≤ 10 строк, только нужное следующей сессии)
KNOWN ISSUES / BLOCKERS
USER ACTIONS PENDING
TOKEN/TOOL-CALL LOG: <session>: <tool calls>, <расход если известен>
CUTS SO FAR

============================================================
49. КАРТА ФАЗ → СЕССИИ
============================================================

Prio: P0 обязательна, P1 желательна, P2 по остатку времени. Effort — см. §50. Cap — ориентировочный лимит tool calls.

ID   | Parent  | Содержание                                     | Prio  | Effort   | Cap | Commit
S0   | Ph 0    | репо + docs + scaffold                         | P0    | Low      | 20  | chore: initialize semaphore web app
S1   | Ph 1    | камера + состояния отказа                      | P0    | Low      | 30  | feat: add webcam permission and camera stage
S2A  | Ph 2    | pose model + tracking loop                     | P0    | Medium   | 30  | feat: add pose tracking
S2B  | Ph 2    | skeleton + mirror layer + debug + замеры M1/M3/M4 | P0 | Medium   | 35  | feat: add skeleton overlay and normalized coordinate pipeline
S3A  | Ph 3    | чистая геометрия + нормализация + тесты        | P0    | High     | 30  | feat: add normalized arm geometry engine
S3B  | Ph 3    | сектора + smoothing + hysteresis + hold + замер M2 | P0 | High     | 35  | feat: add directional sector recognition / feat: add temporal smoothing and hysteresis
S4A  | Ph 4    | Error Analyzer (чистая логика) + тесты         | P0    | High     | 35  | feat: add error analyzer and corrective hints
S4B  | Ph 4    | ghost overlay + hint UI + error sandbox        | P0    | Medium   | 30  | feat: add target ghost overlay and error hint ui
S5A  | Ph 5    | решение по алфавиту + mission data             | P0    | Medium   | 20  | feat: add letter mapping and mission data
S5B  | Ph 5    | state machine + service gestures               | P0    | High     | 35  | feat: add service gestures and session state machine
S5C  | Ph 5    | session engine + сквозной сырой цикл           | P0    | Medium   | 35  | feat: add mission flow and session engine
S5D  | Ph 5/9  | ранний деплой + smoke test (CHAIN)             | P0    | Low      | 15  | chore: add early deployment
S6A  | Ph 6    | landing + calibration + tutorial               | P0/P1 | Low-Med  | 30  | feat: add landing calibration and tutorial
S6B  | Ph 6    | mission HUD + layout + стили подсказки         | P1    | Low-Med  | 30  | feat: add mission hud
S6C  | Ph 6    | result screen + theme + motion                 | P1    | Low      | 30  | feat: add polished ui and motion feedback
S7A  | Ph 7    | scoring + streak + localStorage                | P1    | Medium   | 25  | feat: add scoring and local progress
S7B  | Ph 7    | WebAudio + visual FX + mute                    | P1    | Low      | 25  | feat: add audio and visual effects
S7C  | Ph 7    | OPTIONAL: Quick Practice; phone только если проверен | P2 | Low-Med | 30  | feat: add quick practice mode
S8A  | Ph 8    | автоматический QA + недостающие тесты          | P0    | Medium   | 30  | test: add recognition and error-mode coverage
S8B  | Ph 8    | ручная матрица камеры + тюнинг порогов         | P0    | Medium   | 35  | fix: tune thresholds from camera qa
S8C  | Ph 8    | red-team + jury audit fixes                    | P0    | Med-High | 35  | fix: harden edge cases
S9A  | Ph 9    | production deploy + smoke на реальном URL      | P0    | Low      | 20  | chore: harden deployment
S9B  | Ph 9    | README (CHAIN с S9A)                           | P0    | Low      | 20  | docs: add readme
S10  | Ph 10   | final lock + репетиция демо                    | P0    | Medium   | 30  | chore: final lock

Критический путь: S0 → S1 → S2A → S2B → S3A → S3B → S4A → S4B → S5A → S5B → S5C → S5D → S8A → S8B → S8C → S9A → S9B → S10. Всё остальное режется по §60.

============================================================
50. MODE / THINKING EFFORT / МОДЕЛЬ ПО СЕССИЯМ
============================================================

Принцип: дорогое рассуждение только там, где тонкая ошибка тихо стоит баллов Workability / Error Mode / Technical.

HIGH (самая сильная модель + расширенное рассуждение): S3A, S3B, S4A, S5B, S8C.
   Почему: нормализация, циклические углы, гистерезис, state machine, приоритеты ошибок — баги здесь выглядят как "иногда не срабатывает" и дорого ловятся.
MEDIUM: S2A, S2B, S4B, S5A, S5C, S7A, S8A, S8B, S10.
LOW (быстрая/дешёвая модель): S0, S1, S5D, S6A, S6B, S6C, S7B, S7C, S9A, S9B.
   Почему: вёрстка, CSS, README, деплой — проверяются глазами, итерации дёшевы.

Kilo Code modes (названия проверь в своей версии): Code — для реализации; Debug — только после 2-й неудачной попытки исправить баг; Architect — обычно не нужен, план уже в карточке; Orchestrator для этого проекта не используй: карточки уже делают декомпозицию, а ручные сессии проще контролировать.
Если в сессии High агент "думает" дольше, чем пишет код — сузь задачу карточки, а не повышай лимиты.

============================================================
51. СТАРТОВЫЕ ПОРОГИ (THRESHOLDS TABLE) — ГИПОТЕЗЫ ДО ЗАМЕРОВ
============================================================

Это стартовые значения, НЕ регламент и НЕ результат измерений. Они существуют, чтобы агент не тратил токены на споры. Финальные значения берутся только из docs/MEASUREMENTS.md и docs/QA_MATRIX.md. Все живут в src/recognition/thresholds.ts (VISION_CONFIG), единицы указаны в имени или комментарии.

minVisibility: 0.5
smoothingWindow: 5 (frames; допустимо 3–9)
sectorCount: 8 (конфигурируемо; 4 — только для ladder L3, §53)
sectorHysteresisDeg: 8 (допустимо до 12)
errorBoundaryDeg: 10 (зона неоднозначности: угол ближе 10° к границе сектора)
holdMs: 500 (допустимо до 700)
cooldownMs: 700
straightElbowDeg: 155 (локоть считается прямым при ≥ 155°)
errorPersistMs: 300 (ошибка должна держаться столько, прежде чем показать hint)
hintMinVisibleMs: 1200
lowConfidenceHoldMs: 300 (низкая уверенность дольше → PAUSED + инструкция кадрирования)
landmarkJumpMaxNorm: 1.0 (скачок кисти > 1 ширины плеч за кадр → подозрение на подмену left/right, кадр не доверять)
minShoulderWidthFrac: 0.10 (доля ширины кадра; меньше → "подойди ближе")
maxShoulderWidthFrac: 0.35 (больше → "отойди на шаг")
minShoulderToTorsoRatio: 0.55 (ширина плеч / высота торса; меньше → "повернись грудью к камере")
restHoldMs: 400 (обе руки в нижней позиции)
raisedMinAboveShoulderNorm: 0.25 (кисть выше линии плеч на ≥ 0.25 ширины плеч = "рука поднята")
waveMinOscillations: 3
waveWindowMs: 1500
waveMinAmplitudeNorm: 0.35 (размах по кисти, в ширинах плеч)
sendHoldMs: 1200
sendStillnessMaxSpeedNorm: 0.15 (ширин плеч в секунду)
practiceAngleToleranceDeg: 10 (только Practice)

Правило тюнинга: менять только по записанному замеру; каждое изменение — строка в DECISIONS.md (что, было → стало, почему, какой замер).

============================================================
52. УТОЧНЕНИЯ ПО РЕЗУЛЬТАТАМ RED-TEAM (АДДИТИВНЫЕ)
============================================================

Эти пункты дополняют разделы 5, 6, 8, 10, 22 и не отменяют их.

1) Порядок рук в алфавите. Проверь при S5A, задаётся ли буква УПОРЯДОЧЕННОЙ парой (левая, правая) или НЕупорядоченной. Если неупорядоченная — HandSideValidator для букв отключить (он остаётся для служебных жестов и Practice), ошибку "руки перепутаны" не показывать. Запиши результат в DECISIONS.md и STATE.md (ordered pairs: yes/no/unknown).
2) REST vs пробел. Не делай "обе руки вниз" одновременно re-arm и пробелом. По умолчанию миссии — одиночные слова без разделителя, пробел не нужен. Если потребуется — отдельный измеримый жест (например, кисти сведены: расстояние между запястьями < 0.4 ширины плеч), конфигурируемый.
3) "Руки подняты" и вертикальное поле зрения. У ноутбучной камеры вертикальный обзор ограничен; кисти "вверх" у стоящего человека могут выходить за кадр. Определяй "поднята" через raisedMinAboveShoulderNorm (кисть выше плеч), а не "выше головы"; добавь шаг "hands up" в calibration (§10).
4) DELETE vs SEND. Оба требуют поднятых рук. Различие только измеримое: wave = ≥ waveMinOscillations смен направления кисти в waveWindowMs с амплитудой ≥ waveMinAmplitudeNorm; SEND = обе кисти подняты и скорость < sendStillnessMaxSpeedNorm непрерывно sendHoldMs. Любое движение выше порога сбрасывает SEND-таймер. Wave никогда не порождает SEND.
5) Поток SEND. SEND допустим только когда сообщение не пусто. По умолчанию после ввода всех символов слова UI просит "Hold both hands up to SEND"; SEND завершает миссию.
6) Проекция. Углы считаются в плоскости изображения. Рука, направленная к камере, даёт заниженный 2D-угол; поворот корпуса искажает всё. OrientationValidator (minShoulderToTorsoRatio) обязателен. Опционально: worldLandmarks Pose Landmarker для угла локтя — только если тест показывает выигрыш.
7) Подмена left/right при скрещенных руках. Если кисти меняются местами скачком (landmarkJumpMaxNorm), кадр считается низкоуверенным: PAUSED + "разведи руки" вместо догадки.
8) Циклические углы. Медиана и сравнение углов — с учётом перехода 359° → 0° (используй signed shortest difference, не наивную медиану по значениям).
9) Error Analyzer работает относительно ЦЕЛИ. Режима "свободного ввода" без цели нет (это P3): в миссии цель всегда известна, поэтому ошибка — это измеримая дельта до цели.
10) Onset подсказки. hint показывается только после errorPersistMs непрерывной ошибки и держится ≥ hintMinVisibleMs; смена подсказки — только на более приоритетную или после истечения минимума.
11) Angle Lab / Practice не считается одним из "3 distinct actions" и не заменяет их. Три действия обеспечивает основной цикл: letter pose, delete wave, send hold (+ rest/re-arm как служебное). Practice — диагностика на том же движке.
12) Аудио. AudioContext требует жеста пользователя: разблокировать по клику "Start Mission".
13) Хостинг. Camera API требует HTTPS (secure context). Для Vite на GitHub Pages нужен корректный base path; Vercel/Netlify/Cloudflare Pages проще. Проверить, что .wasm отдаётся с корректным MIME (application/wasm) и модель отдаётся со статуса 200.
14) Размер модели. У MediaPipe Pose Landmarker есть варианты lite/full/heavy; по умолчанию lite (скорость на слабых ноутбуках). Переход на full только если M2 показывает, что дрожание лечится точностью модели, а M3 позволяет.

============================================================
53. MEASUREMENT PROTOCOL, GO/NO-GO И DEGRADE LADDER
============================================================

Цель: не строить логику на догадках о камере. Замеры делает человек на своей камере; агент даёт инструменты (debug overlay) и записывает результат в docs/MEASUREMENTS.md.

M1 — Видимость (S2B). На дистанциях 1.5 м и 2.0 м, в позах "руки горизонтально" и "обе руки подняты": Visibility recorder 10 с. Предлагаемый критерий pass: плечи, локти и обе кисти имеют visibility ≥ minVisibility не менее чем в 95% кадров хотя бы на одной дистанции из диапазона 1.5–2.0 м. Записать высоту камеры и модель ноутбука.
M2 — Дрожание углов (S3B). Неподвижные позы × 10 с: (а) руки горизонтально, (б) одна вверх/одна вниз, (в) диагонали, (г) обе подняты. Jitter recorder выводит min/max/range сырого и сглаженного угла каждой руки. Предлагаемый критерий pass: range сглаженного угла ≤ 16° (это ±8°) на каждую руку.
M3 — FPS (S2B). Медианный FPS ≥ 20 на целевом ноутбуке с выбранными delegate/model.
M4 — Зеркало и left/right (S2B). Поднять физически левую руку: какой landmark двигается, как подписана рука в UI и в recognition space. Записать однозначное правило; unit test на transform обязателен. M4 fail = BLOCKER (дальше не идти).

Критерии pass — мои предложения, а не измеренные нормы; поменяй их, если у тебя есть основания, и запиши изменение в DECISIONS.md.

GO/NO-GO (после S3B): записать уровень L в STATE.md.

DEGRADE LADDER (внутри концепции SEMAPHORE; концепцию НЕ заменять):
L0 FULL — 8 секторов, полный демо-набор символов, служебные жесты как задумано.
L1 SUBSET — миссии только из символов, поза которых прошла M1–M2 (без поз "через корпус" и без зависимости от рук над головой).
L2 RELAXED SERVICE — "поднята" = кисть выше линии плеч (raisedMinAboveShoulderNorm), зона DELETE/SEND показана в calibration; разрешено поднять holdMs до 700 и sectorHysteresisDeg до 12.
L3 COARSE ALPHABET — sectorCount = 4 (сектора по 90°). Разрешено ТОЛЬКО если алфавит уже помечен как DEMO (не заявлять как историческую semaphore); везде подпись "Directional Demo Alphabet".
L4 PRACTICE-LED — Quick Practice (S7C) выводится как видимый режим рядом с ограниченным Semaphore; бренд и цикл не меняются.

Триггеры: M1 fail → L2 (затем L1); M2 fail → поднять smoothingWindow (до 9) и hysteresis (до 12) → L1; если всё ещё нестабильно → L3; M3 fail → lite-модель, вход 640×480, переключение GPU/CPU delegate → L1; M4 fail → BLOCKER.
Никогда: подменять концепцию, имитировать распознавание, скрывать ограничение в README.

============================================================
54. КАРТОЧКИ СЕССИЙ — ФУНДАМЕНТ (S0, S1, S2A, S2B)
============================================================

Формат карточки: READ (что прочитать) / TOUCH (что менять) / DELIVER / DO NOT / GATE / COMMIT / START PROMPT (короткий текст для вставки в новую сессию).

------------------------------------------------------------
SESSION S0 — Repo + docs + scaffold   (Parent: Phase 0 | Low | cap 20)
------------------------------------------------------------
READ: docs/STATE.md (если есть); package.json и корень репо, если репо не пустой.
TOUCH: корень репо, docs/, .kilocode/, конфиги.
DELIVER:
- инспекция репо (§36 Phase 0), сохранить полезное существующее;
- положить в репо файлы из комплекта, если ещё нет (не перезаписывать существующие): docs/MASTER_PROMPT.md (этот файл), docs/MASTER_INDEX.md, docs/STATE.md, docs/DECISIONS.md, docs/MEASUREMENTS.md, docs/QA_MATRIX.md, .kilocode/rules/core.md;
- Vite + React + TypeScript (strict); зависимости только: react, react-dom, @mediapipe/tasks-vision, vitest; скрипты: dev, build, preview, typecheck (tsc --noEmit), test (vitest run --passWithNoTests);
- один экран с переключением view через state, БЕЗ router и UI-kit (меньше рисков с deep-link на хостинге, §28);
- .gitignore; в DECISIONS.md записать, что Vite/React template — third-party boilerplate (для README);
- первый commit.
DO NOT: писать recognition; ставить Tailwind, router, state-библиотеки, UI-kit.
GATE: npm install ✓; npm run build ✓; npm run typecheck ✓; npm test запускается; dev server открывается.
COMMIT: chore: initialize semaphore web app
START PROMPT:
"SESSION S0. Следуй .kilocode/rules/core.md. Открой docs/MASTER_PROMPT.md только на PART II §54 (карточка S0) и §46. Выполни карточку S0, остановись на GATE, закоммить, обнови STATE.md, выдай DONE/BLOCKER/NEXT."

------------------------------------------------------------
SESSION S1 — Camera + foundation   (Parent: Phase 1 | Low | cap 30)
------------------------------------------------------------
READ: STATE.md; MASTER §23 (graceful states), §24, §35; src/app/App.tsx.
TOUCH: src/hooks/useCamera.ts, src/components/CameraStage.tsx, src/app/App.tsx.
DELIVER:
- useCamera: getUserMedia({ video: { width: {ideal:1280}, height: {ideal:720}, facingMode: 'user' }, audio: false }); статусы idle / requesting / ready / denied / busy / unsupported / error; остановка всех треков при unmount; функция retry;
- проверка isSecureContext и navigator.mediaDevices до запроса;
- CameraStage: <video playsInline muted autoPlay>, визуальное зеркало preview ТОЛЬКО через CSS (координатное преобразование — в S2B);
- для КАЖДОГО состояния отказа — конкретная инструкция и кнопка Retry (§23);
- минимальный shell без стилевой полировки.
DO NOT: pose, canvas, красивые стили.
GATE (ручной): 1) разрешить → видео идёт; 2) запретить → понятное сообщение, после смены разрешения Retry работает; 3) камера занята другим приложением → состояние busy; 4) unmount гасит индикатор камеры; 5) build ✓, консоль без ошибок.
COMMIT: feat: add webcam permission and camera stage
START PROMPT:
"SESSION S1. Следуй core.md и docs/STATE.md. Карточка S1 в docs/MASTER_PROMPT.md PART II §54; читай MASTER §23, §24, §35. Выполни S1 до GATE, закоммить, обнови STATE.md, DONE/BLOCKER/NEXT."

------------------------------------------------------------
SESSION S2A — Pose model + tracking loop   (Parent: Phase 2 | Medium | cap 30)
------------------------------------------------------------
READ: STATE.md; MASTER §6 (выбор модели), §17, §23, §52 п.14; src/hooks/useCamera.ts.
TOUCH: public/models/, public/wasm/ (или скрипт копирования), src/vision/poseLandmarker.ts, src/vision/landmarkTypes.ts, src/hooks/usePoseTracking.ts.
DELIVER:
- self-host: pose_landmarker_lite (.task) в public/models/ и wasm-файлы @mediapipe/tasks-vision в public/wasm/ (copy-скрипт prebuild или коммит файлов, если размер приемлем); пути через import.meta.env.BASE_URL. Официальный URL модели — в документации MediaPipe (проверь актуальный, а не из памяти); проверь лицензионные условия и запиши в DECISIONS.md;
- poseLandmarker.ts: инициализация PoseLandmarker (runningMode VIDEO, numPoses 1), delegate GPU с явным откатом на CPU при ошибке (логировать, какой выбран); init/dispose;
- landmarkTypes.ts: константы индексов нужных точек (nose 0, плечи 11/12, локти 13/14, кисти 15/16, бёдра 23/24) и типы;
- usePoseTracking: цикл requestAnimationFrame; detectForVideo только на НОВЫЙ кадр видео; результат кладётся в mutable ref, НЕ в React state; наружу — throttled статус (loading / ready / error, fps раз в ~500 мс);
- состояние ошибки загрузки модели с Retry.
DO NOT: skeleton, геометрия, распознавание.
GATE: model ready; landmarks приходят непрерывно; fps виден в временной строке статуса; unmount делает dispose и останавливает треки; build ✓; выбранные delegate и model записаны в STATE.md.
COMMIT: feat: add pose tracking
START PROMPT:
"SESSION S2A. Следуй core.md и STATE.md. Карточка S2A в MASTER PART II §54; читай MASTER §6, §17, §23, §52. Выполни до GATE, commit, STATE, DONE/BLOCKER/NEXT."

------------------------------------------------------------
SESSION S2B — Skeleton + mirror layer + debug + замеры M1/M3/M4   (Parent: Phase 2 | Medium | cap 35)
------------------------------------------------------------
READ: STATE.md; MASTER §26, §15, §11 (только про skeleton), §51; src/vision/*.
TOUCH: src/components/SkeletonOverlay.tsx, src/vision/normalization.ts (пока только toRecognitionSpace), src/recognition/thresholds.ts (создать VISION_CONFIG по §51), debug overlay, tests/mirror.test.ts.
DELIVER:
- SkeletonOverlay: canvas, рисует только нужные сегменты (плечи, локти, кисти, торс); рисование по rAF вне React render;
- ЕДИНСТВЕННОЕ место конвенции координат: toRecognitionSpace(landmark) (§26); в STATE записать конвенцию (0°=UP, по часовой) и правило left/right; unit test;
- visibility validation helper (minVisibility из VISION_CONFIG);
- debug overlay только по ?debug=1: FPS, model status, delegate, visibility ключевых точек;
- Visibility recorder (debug): запись 10 с → % кадров, где каждая ключевая точка ≥ minVisibility.
USER ACTION: выполнить M1, M3, M4 (§53), записать в docs/MEASUREMENTS.md.
DO NOT: углы, сектора, ошибки, game logic; красивые стили.
GATE: скелет совпадает с телом; зеркало корректно (поднимаешь физически левую руку — известно, какой landmark и как подписано); debug виден ТОЛЬКО с ?debug=1; unit test transform ✓; M1/M3/M4 записаны; предварительная оценка Go/No-Go в STATE.
COMMIT: feat: add skeleton overlay and normalized coordinate pipeline
START PROMPT:
"SESSION S2B. Следуй core.md и STATE.md. Карточка S2B в MASTER PART II §54; читай MASTER §26, §15, §51, §53. Выполни до GATE (замеры M1/M3/M4 делает человек — дай инструменты и запиши результаты). Commit, STATE, DONE/BLOCKER/NEXT."

============================================================
55. КАРТОЧКИ СЕССИЙ — ДВИЖОК РАСПОЗНАВАНИЯ И ERROR MODE (S3A, S3B, S4A, S4B)
============================================================

------------------------------------------------------------
SESSION S3A — Pure geometry + normalization + features   (Parent: Phase 3 | HIGH | cap 30)
------------------------------------------------------------
READ: STATE.md; MASTER §6 (Нормализация), §7; src/recognition/thresholds.ts; src/vision/landmarkTypes.ts.
TOUCH: src/utils/math.ts, src/utils/geometry.ts, src/vision/normalization.ts, src/vision/features.ts, tests/geometry.test.ts.
DELIVER (чистые функции, без DOM и React):
- math.ts: deg/rad, wrapAngle, signedAngleDiff (кратчайшая знаковая разность), circularMedian, clamp;
- geometry.ts: векторные операции, elbowAngle(shoulder, elbow, wrist) → внутренний угол 0–180;
- normalization.ts: origin = середина плеч; scale = ширина плеч; компенсация roll по линии плеч; защита от нулевой ширины плеч (invalid frame);
- features.ts: на руку — armAngleDeg (направление плечо→кисть; 0°=UP, по часовой, в recognition space), elbowAngleDeg, wristDistNorm, visibility; на тело — shoulderLineAngleDeg, torsoTiltDeg, shoulderToTorsoRatio, shoulderWidthFrac, frameValid;
- тесты: угол, инвариантность нормализации к сдвигу / масштабу / малому roll, elbow angle, signed delta direction, wrap 359°→0°.
DO NOT: сектора, время, UI, состояния.
GATE: npm test ✓ (не менее ~15 содержательных тестов); инвариантность проходит; typecheck ✓; нет any.
COMMIT: feat: add normalized arm geometry engine
START PROMPT:
"SESSION S3A (HIGH effort). Следуй core.md и STATE.md. Карточка S3A в MASTER PART II §55; читай MASTER §6, §7, §52 п.6,8. Только чистая геометрия + тесты. До GATE, commit, STATE, DONE/BLOCKER/NEXT."

------------------------------------------------------------
SESSION S3B — Sectors + smoothing + hysteresis + hold + замер M2   (Parent: Phase 3 | HIGH | cap 35)
------------------------------------------------------------
READ: STATE.md; MASTER §6 (Sector engine, stability), §7, §18 (только hold); src/vision/features.ts; thresholds.ts.
TOUCH: src/recognition/sectorQuantizer.ts, src/utils/timing.ts, debug overlay, tests/sectorQuantizer.test.ts.
DELIVER:
- sectorQuantizer: sectorCount из конфига (8 по умолчанию); quantize(angle, prevSector, hysteresisDeg) → { sector, distanceToBoundaryDeg, ambiguous }; сектор не переключается, пока угол не пересёк границу + hysteresis;
- temporal smoothing: медиана по smoothingWindow с учётом цикличности углов (§52 п.8);
- hold tracker: кандидат держится holdMs по монотонным timestamps (performance.now), сброс при смене, progress 0..1; часы инжектируются (для тестов);
- debug overlay: угол и сектор каждой руки, ambiguity, hold progress;
- Jitter recorder (debug): 10 с неподвижной позы → min/max/range/std сырого и сглаженного угла каждой руки;
- тесты: границы секторов, антифликер (зашумлённая последовательность у границы даёт ≤ 1 переключения), wrap-around, hold с fake clock.
USER ACTION: замер M2 (§53) в 4 позах × 10 с → docs/MEASUREMENTS.md; принять решение Go/No-Go и записать уровень L0–L4 в STATE.
GATE: устойчивое отображение секторов на живой камере; M2 записан; уровень L записан; тесты ✓.
COMMIT (два): feat: add directional sector recognition ; feat: add temporal smoothing and hysteresis
START PROMPT:
"SESSION S3B (HIGH effort). Следуй core.md и STATE.md. Карточка S3B в MASTER PART II §55; читай MASTER §6, §7, §18, §52, §53. Замер M2 делает человек — дай Jitter recorder и запиши результат. До GATE, commit, STATE, DONE/BLOCKER/NEXT."

------------------------------------------------------------
SESSION S4A — Error Analyzer (чистая логика)   (Parent: Phase 4 | HIGH | cap 35)
------------------------------------------------------------
READ: STATE.md; MASTER §8, §19, §33, §52; src/vision/features.ts, src/recognition/sectorQuantizer.ts, thresholds.ts; docs/DECISIONS.md (ordered pairs).
TOUCH: src/recognition/errorAnalyzer.ts, src/recognition/errorTypes.ts, src/recognition/hintController.ts, src/i18n/strings.ts, tests/errorAnalyzer.test.ts.
DELIVER:
- ErrorObject: code, severity, message, correctiveAction, affectedSide?, measuredValue?, targetValue?, deltaDeg? (§8); ErrorCode на 9 классов (§8);
- валидаторы (чистые, композируемые): Visibility, Orientation, HandSide (только если алфавит упорядочен), Elbow, Angle, SectorAmbiguity, Stability, TorsoTilt, Rearm (§19);
- analyzeAttempt(features, target, context) → лучшая ошибка или null. Приоритет: visibility → orientation → hand side → elbow → angle → stability → re-arm; TorsoTilt ставь сразу после orientation, SectorAmbiguity — сразу после angle; зафиксировать в DECISIONS.md;
- HintController (§52 п.10): onset errorPersistMs, минимум hintMinVisibleMs, смена только на более приоритетную или после минимума, очистка при исправлении с короткой паузой;
- сообщения в strings.ts (ru по умолчанию для hint; en — если дёшево); числа берутся из измерения, дельта округляется до 5° и подаётся как "примерно"; направление выводится из знака дельты и стороны руки;
- тесты: сценарии TEST A–H (§33) на синтетических кадрах; приоритет (кисть вне кадра важнее угловой ошибки); отсутствие мигания подсказки.
DO NOT: UI, камера.
GATE: сценарии A–H проходят как unit tests; сообщения содержат измеренные значения; typecheck ✓; tests ✓.
COMMIT: feat: add error analyzer and corrective hints
START PROMPT:
"SESSION S4A (HIGH effort). Следуй core.md и STATE.md. Карточка S4A в MASTER PART II §55; читай MASTER §8, §19, §33, §52. Только чистая логика + тесты, без UI. До GATE, commit, STATE, DONE/BLOCKER/NEXT."

------------------------------------------------------------
SESSION S4B — Ghost overlay + hint UI + error sandbox   (Parent: Phase 4 | Medium | cap 30)
------------------------------------------------------------
READ: STATE.md; MASTER §20, §34, §11 (ErrorHint); API errorAnalyzer/hintController; src/components/SkeletonOverlay.tsx.
TOUCH: src/components/TargetPoseOverlay.tsx, src/components/ErrorHint.tsx, debug sandbox, интеграция в CameraStage.
DELIVER:
- TargetPoseOverlay: ghost-руки по секторам цели (от плечевых якорей), текущее направление руки, индикатор дельты, подсветка ПРОБЛЕМНОЙ руки, состояние "locked" при успехе (без покраски всего экрана);
- ErrorHint: одна карточка, иконка + текст (не только цвет);
- error sandbox только при ?debug=1&sandbox=1: выбор цели из списка (мышь допустима в debug) и живой вывод анализатора — чтобы проверять TEST A–G на камере;
- подключить analyzer + HintController к живым кадрам.
USER ACTION: намеренно сделать неправильные позы (TEST A–G), записать pass/fail и латентность подсказки в docs/QA_MATRIX.md.
GATE: каждая намеренная ошибка даёт конкретную верную подсказку (латентность записана); нет мигания; подсказка исчезает при исправлении; правильная поза показывает lock.
COMMIT: feat: add target ghost overlay and error hint ui
START PROMPT:
"SESSION S4B. Следуй core.md и STATE.md. Карточка S4B в MASTER PART II §55; читай MASTER §20, §34. Человек проверит TEST A–G на камере. До GATE, commit, STATE, DONE/BLOCKER/NEXT."

============================================================
56. КАРТОЧКИ СЕССИЙ — ИГРОВОЙ ЦИКЛ (S5A, S5B, S5C, S5D)
============================================================

------------------------------------------------------------
SESSION S5A — Решение по алфавиту + mission data   (Parent: Phase 5 | Medium | cap 20)
------------------------------------------------------------
READ: STATE.md; MASTER §2 (предупреждение о таблице), §5, §21, §52 п.1; docs/DECISIONS.md; docs/MEASUREMENTS.md.
TOUCH: src/recognition/letterMapper.ts, src/game/missionData.ts, tests/letterMapper.test.ts, docs/DECISIONS.md.
DELIVER:
- решение по алфавиту: при наличии web access — сверить с авторитетным открытым источником, записать URL, выбранные символы, упорядоченность пар и перспективу (наблюдателя / сигнальщика) в DECISIONS.md; если проверить нельзя — "Directional Demo Alphabet" (5–8 символов на устойчивых парах из замеренных секторов, без поз через корпус и без зависимости от рук над головой), помечен DEMO в UI и README, без исторических заявлений;
- letterMapper.ts: data-driven таблица { symbol, leftSector, rightSector, verified }, поиск по паре секторов; флаг ordered из конфига;
- missionData.ts: 3–5 миссий по 3–5 символов из надёжных символов (§21); порядок символов будет уточнён в S8B;
- тесты: поиск в таблице; все символы миссий есть в таблице; нет двух символов с одной парой.
DO NOT: 26 букв; выдумывать историческую таблицу.
GATE: источник или DEMO-оговорка записаны; ordered yes/no/unknown записано в STATE; тесты ✓; каждый символ миссий замаплен.
COMMIT: feat: add letter mapping and mission data
START PROMPT:
"SESSION S5A. Следуй core.md и STATE.md. Карточка S5A в MASTER PART II §56; читай MASTER §2, §5, §21, §52. Не выдумывай историческую таблицу: проверь источник или используй DEMO-алфавит. До GATE, commit, STATE, DONE/BLOCKER/NEXT."

------------------------------------------------------------
SESSION S5B — State machine + service gestures   (Parent: Phase 5 | HIGH | cap 35)
------------------------------------------------------------
READ: STATE.md; MASTER §5, §6 (state machine), §9, §18, §52 п.2–5,7; thresholds.ts; features.ts; sectorQuantizer.ts.
TOUCH: src/recognition/serviceGestures.ts, src/recognition/stateMachine.ts, tests/serviceGestures.test.ts, tests/stateMachine.test.ts.
DELIVER:
- serviceGestures.ts (чистые, часы инжектируются): rest detector; wave detector (≥ waveMinOscillations смен направления в waveWindowMs, амплитуда ≥ waveMinAmplitudeNorm, обе руки подняты); send-hold detector (обе подняты, скорость < sendStillnessMaxSpeedNorm непрерывно sendHoldMs; движение сбрасывает таймер). Взаимоисключение: wave не порождает SEND, SEND не стартует во время wave; cooldown на оба;
- stateMachine.ts: состояния §18 (IDLE, CALIBRATING, READY, CANDIDATE, VALIDATING, SUCCESS, ACTION, COOLDOWN, ERROR, PAUSED, COMPLETE); чистый редьюсер (state, event, now) → { state, effects }; события FRAME/TICK; эффекты ADD_SYMBOL, DELETE_SYMBOL, SEND, SHOW_ERROR, CLEAR_ERROR; правило re-arm для повторной буквы; низкая уверенность → PAUSED + инструкция кадрирования, без догадок;
- таблица переходов в компактном комментарии в начале stateMachine.ts;
- тесты: настоящая волна vs просто поднятые руки vs медленный дрейф; SEND-hold vs волна; re-arm повторной буквы; hold-таймер; fuzz: seeded random-шум N кадров подряд → НОЛЬ действий.
DO NOT: React, UI.
GATE: тесты ✓, включая fuzz; typecheck ✓.
COMMIT: feat: add service gestures and session state machine
START PROMPT:
"SESSION S5B (HIGH effort). Следуй core.md и STATE.md. Карточка S5B в MASTER PART II §56; читай MASTER §5, §9, §18, §52. Чистая логика + тесты + fuzz. До GATE, commit, STATE, DONE/BLOCKER/NEXT."

------------------------------------------------------------
SESSION S5C — Session engine + сквозной сырой цикл   (Parent: Phase 5 | Medium | cap 35)
------------------------------------------------------------
READ: STATE.md; MASTER §4, §17, §18 (letter flow), §21; stateMachine.ts, letterMapper.ts, missionData.ts, API errorAnalyzer.
TOUCH: src/game/sessionEngine.ts, src/hooks/useMission.ts, src/app/App.tsx, минимальные компоненты.
DELIVER:
- sessionEngine.ts: прогресс миссии, индекс цели, буфер сообщения, счётчики попыток/ошибок/коррекций, времена; применяет эффекты ADD/DELETE/SEND; COMPLETE;
- useMission.ts: usePoseTracking → features → gestures/quantizer → state machine → analyzer → session; публикация UI-state ≤ ~10 Гц или по изменению (§23);
- сырой UI (функциональный, без полировки): выбор миссии, target letter, message, status pill, ErrorHint, текст результата — весь путь Start → message sent → result;
- поток по §52 п.5: после ввода всех символов — просьба удерживать SEND.
USER ACTION: пройти одну миссию целиком на камере + намеренно вызвать 1 ошибку + 1 delete + 1 send.
GATE: сквозной цикл работает на живой камере дважды подряд без перезагрузки страницы; консоль без ошибок; git tag v0-slice.
COMMIT: feat: add mission flow and session engine
START PROMPT:
"SESSION S5C. Следуй core.md и STATE.md. Карточка S5C в MASTER PART II §56; читай MASTER §4, §17, §18, §21. UI сырой, важен рабочий цикл. До GATE, tag v0-slice, commit, STATE, DONE/BLOCKER/NEXT."

------------------------------------------------------------
SESSION S5D — Ранний деплой + smoke test   (Parent: Phase 5/9 | Low | cap 15 | CHAIN)
------------------------------------------------------------
Зачем: выявить проблемы, которые бывают только на production (HTTPS, wasm MIME, пути к модели), за много часов до дедлайна, а не за 2 часа.
READ: STATE.md; MASTER §28, §52 п.13.
TOUCH: конфиг хостинга (если нужен), vite base (если нужен).
DELIVER: выбрать хостинг (Vercel / Netlify / Cloudflare Pages — предпочтительнее GitHub Pages из-за base path); production build → deploy; открыть РЕАЛЬНЫЙ HTTPS URL: запрос камеры, модель и wasm отдаются 200, wasm с application/wasm, refresh страницы не ломает, миссия проходится; URL записать в STATE.
USER ACTION: вход в аккаунт хостинга; проверить URL в incognito, во втором браузере и по возможности на втором устройстве.
GATE: production URL проходит v0-slice от начала до конца.
COMMIT: chore: add early deployment
START PROMPT:
"SESSION S5D. Следуй core.md и STATE.md. Карточка S5D в MASTER PART II §56; читай MASTER §28, §52. Тест только на реальном production URL. Commit, STATE, DONE/BLOCKER/NEXT."

============================================================
57. КАРТОЧКИ СЕССИЙ — UX, ОЧКИ, БОНУСЫ (S6A, S6B, S6C, S7A, S7B, S7C)
============================================================

------------------------------------------------------------
SESSION S6A — Landing + calibration + tutorial   (Parent: Phase 6 | Low-Med | cap 30)
------------------------------------------------------------
READ: STATE.md; MASTER §10, §11 (Landing, Tutorial), §35; src/app/App.tsx, CameraStage.
TOUCH: landing, src/components/CalibrationPanel.tsx, tutorial, переключение view.
DELIVER:
- Landing: headline "Your body is the keyboard.", sub "Show a signal. We’ll read it.", CTA "Start Mission", мелкий текст "Camera only. Nothing to install." (§11); объяснение, зачем нужна камера;
- CalibrationPanel со статусами §10: Camera / Body visible / Both hands visible / Hands-up visible (§52 п.3) / Distance OK / Facing camera / Stable; при провале — КОНКРЕТНАЯ инструкция; авто-переход, когда всё ✓ примерно 1 с подряд; цель 5–10 с;
- Tutorial: максимум 3 шага, одна пример-поза, кнопка Skip; клик "Start Mission" разблокирует AudioContext (§52 п.12);
- переключение view через state, без router.
DO NOT: длинный онбординг; лишние экраны.
GATE (ручной): landing → allow camera → calibration; для каждого условия (закрыть кисть, подойти слишком близко, отойти, повернуться боком) показывается правильная инструкция; затем tutorial → mission.
COMMIT: feat: add landing calibration and tutorial
START PROMPT:
"SESSION S6A. Следуй core.md и STATE.md. Карточка S6A в MASTER PART II §57; читай MASTER §10, §11, §35. До GATE, commit, STATE, DONE/BLOCKER/NEXT."

------------------------------------------------------------
SESSION S6B — Mission HUD + layout   (Parent: Phase 6 | Low-Med | cap 30)
------------------------------------------------------------
READ: STATE.md; MASTER §11 (Layout, Visual hierarchy, НЕ делать), §34; существующие компоненты.
TOUCH: src/styles/theme.css, global.css, MissionHUD.tsx, ScoreHUD.tsx, ErrorHint.tsx (стили).
DELIVER: layout §11 (TOP / CENTER / SIDE-LOWER HUD / BOTTOM); токены темы (тёмный фон, один акцент, крупная типографика); крупная target letter; лента message; карточка ErrorHint; status pill (SEARCHING / HOLD / SUCCESS / CORRECT THIS / READY — текст + иконка, не только цвет); progress ring или hold bar; ScoreHUD показывает реальные счётчики sessionEngine (настоящий scoring — S7A).
DO NOT: больше одной карточки ошибки; лишние панели; декоративные 3D.
GATE: тест "10 секунд" — незнакомый человек понимает, что делать, за 10 секунд; корректно на 1366×768 и 1920×1080; контраст достаточный.
COMMIT: feat: add mission hud
START PROMPT:
"SESSION S6B. Следуй core.md и STATE.md. Карточка S6B в MASTER PART II §57; читай MASTER §11, §34. До GATE, commit, STATE, DONE/BLOCKER/NEXT."

------------------------------------------------------------
SESSION S6C — Result screen + theme + motion   (Parent: Phase 6 | Low | cap 30)
------------------------------------------------------------
READ: STATE.md; MASTER §11 (Result), §12 (Visual FX), §35; ResultPanel, стили.
TOUCH: src/components/ResultPanel.tsx, анимации, prefers-reduced-motion.
DELIVER: ResultPanel: message как "transmission", score / accuracy / corrections / best streak / time, кнопки New Mission (и Practice — только если S7C сделан); микроанимации (success sweep, node pulse, sector glow, count-up); prefers-reduced-motion; canvas-рисование дёшево; запись FPS до/после анимаций в MEASUREMENTS.md.
GATE: экран результата питается реальными данными сессии; падение FPS не более ~10% от базового (предлагаемый порог; запиши фактическое); reduced-motion соблюдается.
COMMIT: feat: add polished ui and motion feedback
START PROMPT:
"SESSION S6C. Следуй core.md и STATE.md. Карточка S6C в MASTER PART II §57; читай MASTER §11, §12, §35. До GATE, commit, STATE, DONE/BLOCKER/NEXT."

------------------------------------------------------------
SESSION S7A — Scoring + streak + localStorage   (Parent: Phase 7 | Medium | cap 25)
------------------------------------------------------------
READ: STATE.md; MASTER §13; src/game/sessionEngine.ts; ResultPanel.
TOUCH: src/game/scoring.ts, src/game/persistence.ts, tests/scoring.test.ts, tests/persistence.test.ts.
DELIVER: детерминированный scoring (компоненты §13; без переусложнения); persistence: bestScore, bestAccuracy, bestStreak, attempts, lastSession; try/catch, версия схемы, откат на in-memory при недоступном storage; индикатор "New best"; ResultPanel читает статистику.
DO NOT: online leaderboard; backend.
GATE: тесты ✓ (scoring; persistence на mock storage; повреждённый JSON не роняет приложение); после refresh рекорды сохраняются.
COMMIT: feat: add scoring and local progress
START PROMPT:
"SESSION S7A. Следуй core.md и STATE.md. Карточка S7A в MASTER PART II §57; читай MASTER §13. До GATE, commit, STATE, DONE/BLOCKER/NEXT."

------------------------------------------------------------
SESSION S7B — WebAudio + visual FX + mute   (Parent: Phase 7 | Low | cap 25)
------------------------------------------------------------
READ: STATE.md; MASTER §12; эффекты sessionEngine.
TOUCH: src/audio/soundEngine.ts, src/components/AudioToggle.tsx, точки вызова эффектов.
DELIVER: синтез через WebAudio без внешних файлов; события: camera ready, candidate, success, error, send, result (§12); AudioContext.resume по клику Start; AudioToggle (mute сохраняется в localStorage); низкая громкость, мягкий error cue; любые ошибки звука не роняют приложение (try/catch, без autoplay-предупреждений после клика).
GATE: звуки срабатывают на нужных событиях; mute работает и сохраняется; приложение полностью понятно при выключенном звуке.
COMMIT: feat: add audio and visual effects
START PROMPT:
"SESSION S7B. Следуй core.md и STATE.md. Карточка S7B в MASTER PART II §57; читай MASTER §12. До GATE, commit, STATE, DONE/BLOCKER/NEXT."

------------------------------------------------------------
SESSION S7C — OPTIONAL: Quick Practice; phone только если проверен   (Parent: Phase 7 | Low-Med | cap 30)
------------------------------------------------------------
УСЛОВИЕ ЗАПУСКА: все гейты S0–S7B пройдены, нет открытых P0-блокеров и до feature freeze (§60) осталось достаточно времени. Иначе пропусти.
READ: STATE.md; MASTER §22, §13 (Phone strategy), §14.
DELIVER: Quick Practice (45° / 90° / 135° и удержание направления) на ТОМ ЖЕ движке (§22): без нового CV-кода; доступ малой ссылкой с landing/result; Practice не считается одним из 3 distinct actions (§52 п.11). Телефон: только подсказка "Rotate to landscape", если нет реального теста на устройстве; в README заявлять ровно то, что проверено.
GATE: Practice использует тот же analyzer; основной цикл не пострадал (повторить проверку v0-slice).
COMMIT: feat: add quick practice mode
START PROMPT:
"SESSION S7C (OPTIONAL). Проверь условия запуска в MASTER PART II §57. Следуй core.md и STATE.md; читай MASTER §22, §13, §14. До GATE, commit, STATE, DONE/BLOCKER/NEXT."

============================================================
58. КАРТОЧКИ СЕССИЙ — QA (S8A, S8B, S8C)
============================================================

------------------------------------------------------------
SESSION S8A — Автоматический QA + недостающие тесты   (Parent: Phase 8 | Medium | cap 30)
------------------------------------------------------------
READ: STATE.md; MASTER §25 (минимальный список тестов), §38; список файлов tests/.
DELIVER: сверить покрытие с перечнем §25 (angle, normalized coords, 8-sector quantization, hysteresis, elbow, delta direction, error priority, hold timer, repeated-letter rearm, wave, send-hold, scoring, localStorage) → дописать недостающее; strict typecheck; убрать необоснованные any; прогнать весь набор; чинить реальные падения (BUG PROTOCOL §47).
GATE: каждый пункт §25 покрыт ≥ 1 тестом; typecheck / test / build зелёные.
COMMIT: test: add recognition and error-mode coverage
START PROMPT:
"SESSION S8A. Следуй core.md и STATE.md. Карточка S8A в MASTER PART II §58; читай MASTER §25, §38. До GATE, commit, STATE, DONE/BLOCKER/NEXT."

------------------------------------------------------------
SESSION S8B — Ручная матрица камеры + тюнинг порогов   (Parent: Phase 8 | Medium | cap 35)
------------------------------------------------------------
READ: STATE.md; MASTER §25 (матрица и critical tests), §40; docs/QA_MATRIX.md; thresholds.ts; MEASUREMENTS.md.
USER ACTION (основная часть): прогнать 15 пунктов матрицы §25 + critical tests; "тест незнакомца": человек, не видевший приложение, проходит миссию без объяснений — записать время до первого успеха и где он засомневался. Результаты — в docs/QA_MATRIX.md.
DELIVER (агент): по QA_MATRIX.md меняет ТОЛЬКО пороги в VISION_CONFIG или чинит P0-баги; каждое изменение — строка в DECISIONS.md (было → стало, причина, замер); перезапуск затронутых тестов; переупорядочить символы миссий по измеренной надёжности.
GATE: ≥ 13 из 15 пунктов матрицы pass или имеют задокументированную митигацию; каждый fail — либо фикс, либо запись в known limitations; тест незнакомца проведён.
(пороги "13 из 15" — моё предложение; скорректируй и запиши в DECISIONS.md.)
COMMIT: fix: tune thresholds from camera qa
START PROMPT:
"SESSION S8B. Следуй core.md и STATE.md. Карточка S8B в MASTER PART II §58; читай MASTER §25, §40 и docs/QA_MATRIX.md. Меняй только пороги/баги P0, логируй в DECISIONS.md. До GATE, commit, STATE, DONE/BLOCKER/NEXT."

------------------------------------------------------------
SESSION S8C — Red-team + jury audit fixes   (Parent: Phase 8 | Med-High | cap 35)
------------------------------------------------------------
READ: STATE.md; MASTER §39, §40, §32, §33; docs/QA_MATRIX.md.
DELIVER: пройти чек-лист §39 по РЕАЛЬНО работающему приложению (не по намерениям в коде); чинить только P0 (P1 — только если < 15 минут); повторно проверить Error Acceptance Tests A–H вживую; пройти список §40; каждый пункт — pass/fail с доказательством в QA_MATRIX.md; без числовой самооценки (§39).
GATE: разделы A, B, C чек-листа §39 отмечены или задокументированы; открытых P0 нет.
COMMIT: fix: harden edge cases
START PROMPT:
"SESSION S8C (HIGH effort). Следуй core.md и STATE.md. Карточка S8C в MASTER PART II §58; читай MASTER §39, §40, §32, §33. Проверяй работающее приложение, не намерения. До GATE, commit, STATE, DONE/BLOCKER/NEXT."

============================================================
59. КАРТОЧКИ СЕССИЙ — ДЕПЛОЙ И ФИНАЛ (S9A, S9B, S10)
============================================================

------------------------------------------------------------
SESSION S9A — Production deploy + smoke на реальном URL   (Parent: Phase 9 | Low | cap 20 | CHAIN с S9B)
------------------------------------------------------------
READ: STATE.md; MASTER §28, §24; конфиг деплоя.
DELIVER: финальный production build и deploy; полный проход на РЕАЛЬНОМ URL, включая отказ в камере, refresh, второй браузер; проверка сети (модель и wasm — 200, размеры, кэш); консоль без ошибок; нет localhost-допущений; URL записать в STATE.
USER ACTION: проверить с устройства, которое НЕ является машиной разработки.
GATE: миссия проходится на production URL с другого устройства.
COMMIT: chore: harden deployment
START PROMPT:
"SESSION S9A. Следуй core.md и STATE.md. Карточка S9A в MASTER PART II §59; читай MASTER §28, §24. Тест на реальном URL. Commit, STATE, затем (CHAIN) S9B."

------------------------------------------------------------
SESSION S9B — README   (Parent: Phase 9 | Low | cap 20 | CHAIN с S9A)
------------------------------------------------------------
READ: STATE.md; MASTER §27 (список README), §26 (абзац про mirror), §24, §13 (бонусы), §2 (алфавит), §17 (data flow); docs/DECISIONS.md, MEASUREMENTS.md, QA_MATRIX.md.
DELIVER: README со ВСЕМИ пунктами §27; схема data flow (ASCII или mermaid, §17); таблица "наше vs third-party" (third-party: React, Vite, MediaPipe Tasks Vision и pose-модель, шаблонный boilerplate); как работает распознавание с ЗАМЕРЕННЫМИ параметрами из MEASUREMENTS.md (не придуманными); tested browsers/devices — только реально проверенные; реально реализованные бонусы; честные limitations; источник алфавита или DEMO-оговорка; фраза из §41.
GATE: каждое утверждение README прослеживается до STATE / DECISIONS / MEASUREMENTS / QA; ничего непроверенного (телефон, точность) не заявлено.
COMMIT: docs: add readme
START PROMPT:
"SESSION S9B. Следуй core.md и STATE.md. Карточка S9B в MASTER PART II §59; читай MASTER §27, §26, §13, §2, §17 и docs/*. Пиши только проверяемое. Commit, STATE, DONE/BLOCKER/NEXT."

------------------------------------------------------------
SESSION S10 — Final lock + репетиция демо   (Parent: Phase 10 | Medium | cap 30)
------------------------------------------------------------
READ: STATE.md; MASTER §31, §32, §39, §42, §43, §29; README.
DELIVER:
- удалить мёртвый код и лишние console.log; debug overlay только по ?debug=1;
- проверить P0 (§31): ≥ 3 distinct actions вживую, Error Mode, result, production URL;
- Git honesty: git log --format='%h %ad %s' --date=iso — все коммиты после 28.09.2026 07:00 Astana, история не переписывалась;
- репетиция демо по §29 (60-секундное доказательство) дважды; написать docs/DEMO_SCRIPT.md (60-секундный и 3-минутный варианты, фраза §41; коротко);
- тег submission; в STATE записать финальный URL и hash коммита.
USER ACTION: заново прочитать официальные требования сдачи (репозиторий, URL, видео и т.д.) и заполнить форму; не полагаться на пересказ в этом файле.
GATE: чек-лист сдачи (§61) полностью ✓.
COMMIT: chore: final lock
START PROMPT:
"SESSION S10. Следуй core.md и STATE.md. Карточка S10 в MASTER PART II §59; читай MASTER §31, §32, §39, §42, §29. До GATE, tag submission, commit, STATE, DONE/BLOCKER/NEXT."

============================================================
60. ВРЕМЕННОЙ ПЛАН И СЖАТИЕ ПОД ДЕДЛАЙН
============================================================

T = 30.09.2026, 15:00 Astana (UTC+5). Точное оставшееся время знает только человек.

Инварианты (считаются от T):
- T−5 ч  FEATURE FREEZE: новых функций нет, только фиксы P0 и полировка.
- T−4 ч  production URL работает и проверен на втором устройстве.
- T−3 ч  README готов.
- T−1.5 ч  final lock, тег submission, форма сдачи заполнена.
- Последние 30 минут: код не трогать, кроме критического P0-фикса.

Режимы по оставшемуся времени к моменту старта S0 (пороги — оценка; пересчитай по своему темпу: засеки, за сколько ты прошёл S0–S2B, и оцени остаток):

FULL (много времени): все сессии, кроме S7C (по условию).
STANDARD (среднее): выкинуть S7C; объединить S6B+S6C и S9A+S9B; в S8B сократить матрицу до пунктов 1, 3, 4, 5, 10, 11, 12, 14 + тест незнакомца.
EMERGENCY (мало): только P0-путь:
   S0 → S1 → S2A → S2B → S3A → S3B → S4A → S4B (без sandbox) → S5A (DEMO-алфавит, 3–4 символа) → S5B → S5C → S5D → S6A (минимальная calibration) → S7A-lite (только рекорд) → S9A+S9B → S10.
   S7B (звук) — только если остаётся ≥ 2 ч запаса. S6B/S6C — только косметика минимально необходимого.
   В EMERGENCY не отрезать: камеру, распознавание, 3 distinct actions, Error Mode, result, деплой, README (§22, §31).

Правило: если сессия перерасходовала cap в 1.5 раза — остановиться, записать остаток в NEXT, перейти на следующий режим сжатия.

============================================================
61. USER-ACTION CHECKLIST (что агент не сделает за тебя)
============================================================

Агент не имеет ни твоей камеры, ни твоего аккаунта хостинга, ни второго устройства. Эти действия делает человек:

[ ] S2B: замеры M1 (видимость), M3 (FPS), M4 (зеркало / left-right) → MEASUREMENTS.md.
[ ] S3B: замер M2 (дрожание углов) → MEASUREMENTS.md; решение Go/No-Go (уровень L).
[ ] S4B: намеренные неправильные позы TEST A–G → QA_MATRIX.md.
[ ] S5C: один полный проход миссии на камере.
[ ] S5D: вход в аккаунт хостинга; проверка URL в incognito, втором браузере, по возможности на втором устройстве.
[ ] S8B: ручная матрица (15 пунктов §25) + тест незнакомца.
[ ] S9A: проверка production URL с устройства, не являющегося машиной разработки.
[ ] S10: перечитать официальные требования сдачи и заполнить форму сдачи.

ЧЕК-ЛИСТ СДАЧИ (проверь по официальным требованиям организаторов, не по этому пересказу):
[ ] публичный репозиторий доступен, история осмысленная и честная (§27);
[ ] production HTTPS URL открывается без установки;
[ ] README содержит все пункты §27 и не заявляет непроверенного;
[ ] ≥ 3 distinct actions работают вживую;
[ ] Error Mode вживую: неправильно → конкретная причина и коррекция → успех;
[ ] есть результат сессии;
[ ] дополнительные материалы (например, видео), если их требует регламент, готовы (§29);
[ ] сдача отправлена заранее, не в последние минуты.

============================================================
62. TOKEN SAVERS И SESSION HYGIENE
============================================================

TOKEN SAVERS:
- не вставляй мастер-промпт в чат; агент читает разделы по MASTER_INDEX;
- не проси "прочитай весь проект"; давай точный READ-list;
- логи: | tail -40; тесты: коротким репортером и только упавшие; git diff --stat вместо полного диффа;
- не читать package-lock, node_modules, dist, .task, .wasm;
- правь файлы точечно, не пересоздавай целиком;
- одно уточнение — один запрос; не накапливай в одной сессии несколько несвязанных задач;
- копируй в новую сессию только STATE.md-контекст (агент прочитает сам), а не пересказ предыдущего чата;
- High effort включай только в сессиях §50 HIGH; в остальных снижай.

ПРИЗНАКИ, ЧТО ПОРА ОТКРЫТЬ НОВУЮ СЕССИЮ:
- пройден GATE (главный признак);
- около 40 tool calls или заметно выросла задержка ответов;
- агент перечитывает одни и те же файлы или забывает решения из STATE.md;
- агент предлагает "переделать архитектуру" или добавить зависимость без выгоды;
- смена типа работы (логика → вёрстка → деплой).

КАК ПЕРЕЙТИ:
1) убедись, что STATE.md обновлён и коммит сделан;
2) открой новую сессию, вставь START PROMPT следующей карточки (из PART II);
3) не пересказывай прошлый диалог.

============================================================
63. GIT-ПЛАН ПО СЕССИЯМ
============================================================

- Один GATE = минимум один commit; сообщения — из карточек (совпадают с примерным списком §27 и уточняют его).
- Ничего не переписывать: без rebase / amend опубликованных коммитов и без правки дат (§27).
- Теги: v0-slice (после S5C), submission (после S10).
- Push после каждого GATE (резервная копия и, если подключён авто-деплой, живая проверка).
- Шаблонный код (Vite/React template) и любые заготовки не скрывать: записать в DECISIONS.md и перечислить в README.
- Перед S10 сверить git log с временем старта хакатона (28.09.2026 07:00 Astana).

============================================================
64. PART II — FINAL OPERATING INSTRUCTION (СЕССИОННЫЙ РЕЖИМ)
============================================================

1) Определи текущую карточку: из указания пользователя или из NEXT в docs/STATE.md.
2) Выполни START RITUAL (§47), затем ТОЛЬКО эту карточку, до её GATE.
3) "START NOW" из §43 относится к текущей карточке, а не ко всему проекту.
4) Не читай весь этот файл. Не начинай следующую карточку. Не расширяй scope карточки.
5) Заверши END RITUAL (§47): проверки → commit → STATE.md → DONE / BLOCKER / NEXT → "Открой новую сессию: карточка <ID>".
6) Главная метрика остаётся прежней (§43): реальный человек перед обычной веб-камерой → движется → приложение распознаёт → реагирует на ≥ 3 действия по-разному → неправильное движение объясняется конкретно → человек исправляет → сообщение завершено → результат → проект работает по публичному HTTPS.

END OF MASTER PROMPT
